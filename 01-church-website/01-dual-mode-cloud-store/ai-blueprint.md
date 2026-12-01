# AI 구현 명세서 — 무설정 이중 저장소 및 무료 용량 표시기

> **Created**: 2026-11-29 23:48 KST  
> **Last updated**: 2026-12-01 15:05 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

## 1. 사전 확인 질문 (코드 작성 전 사역자에게 먼저 질문할 것)

1. **저장할 데이터 범위**: 홈페이지에서 관리할 최상위 항목이 기본 구성(`site-content`, `custom-boards`, `inquiries`, `gallery`)으로 충분한가요?
2. **교회 공용 계정 여부**: 담당 교역자가 바뀌어도 소유권이 묶이지 않도록 교회 공식 공용 이메일(`<church-account>@gmail.com`)이 준비되어 있나요?
3. **`[선택 확장]` 용량 막대그래프 포함 여부**: 관리자 화면 상단에 `Supabase` 무료 한도(`DB 500MB`, `파일 1GB`) 실시간 사용량 표시줄을 함께 넣을까요?

---

## 2. `[필수 핵심]` 이중 저장소 및 보안 설계 규칙

1. **단일 JSONB 문서 테이블 구조** (`public.app_kv_store`):
   - 중소형 교회 게시글과 주보는 수천 건 이내이므로 `public.app_kv_store (key text primary key, value jsonb not null, updated_at timestamptz)` 단일 테이블에 도메인 키별로 저장하면 향후 부서나 메뉴가 늘어나도 복잡한 테이블 마이그레이션이 필요 없습니다.
2. **서버 전용 쓰기 경로 및 `RLS` 강제 적용**:
   - `public.app_kv_store`에 즉시 `RLS` 및 `FORCE RLS`를 활성화하고 `revoke all ... from public, anon`으로 익명 방문자(`anon`)의 직접 접근을 이중 차단합니다.
   - `church-uploads` 공개 버킷은 직접 링크 열람만 허용하고 익명 방문자가 전체 파일 목록(`.list()`)을 긁어가지 못하도록 `storage.objects`의 `SELECT` 정책에는 절대 `anon`을 포함하지 않습니다(`is_church_server` 클레임 서버 계정만 허용).
   - 쓰기 요청은 오직 서버 환경변수 `SUPABASE_SERVICE_ROLE_KEY`(절대 `NEXT_PUBLIC_`으로 노출 금지) 또는 `raw_app_meta_data: {"is_church_server": true}` 클레임이 부여된 서버 전용 계정을 거쳐서만 수행합니다.
3. **무설정 로컬 자동 폴백**:
   - `SUPABASE_URL`이 비어 있을 때 `isCloudStoreEnabled()`는 오류 없이 `false`를 반환하고 로컬 디스크 `data/<key>.json` 읽기 및 쓰기로 자동 전환해야 합니다.
   - 로컬에서 실제 교인 명단으로 시험할 경우 공개 저장소에 올라가지 않도록 `.gitignore`에 `*.local.json`을 등록합니다.

---

## 3. `[선택 확장]` 실시간 무료 용량 조회 함수 (`public.church_usage_stats()`)

- `reference/schema.sql`에 수록된 `church_usage_stats()` 함수를 생성하되 반드시 `set search_path = ''`, 미인가 호출 차단(`errcode = '42501'`), `revoke all ... from public, anon`을 함께 적용합니다.
- 로컬 `JSON` 모드에서는 클라우드 용량 표시줄을 숨겨 불필요한 연결 오류가 뜨지 않게 처리합니다.

---

## 4. 실제 교회 운영에서 발견된 주의사항

- **환경변수 앞뒤 따옴표 및 슬래시 혼입**: 비전공자 담당자가 `Vercel` 설정창에 값을 붙여넣을 때 `"https://xyz.supabase.co/"`처럼 따옴표나 끝 슬래시(`/`)가 함께 들어가는 일이 잦으므로 환경변수 파싱 시 양끝 따옴표와 슬래시를 자동 제거하십시오.
- **가짜 초기 샘플 데이터 생성 금지**: 초기 `JSON` 파일에 임의로 지어낸 교회 연혁 연도, 실제처럼 보이는 가짜 계좌번호, 가상 공지사항을 넣지 말고 `000000-00-000000` 자리표시자나 빈 배열로 두십시오.
