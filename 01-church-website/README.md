# 영역 01 — 월 고정비 0원 교회 홈페이지 기능 설계 모음 (`01-church-website`)

> **Created**: 2026-11-29 23:46 KST  
> **Last updated**: 2026-12-01 15:03 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

유료 웹빌더 구독료나 외주 유지보수비 없이 도메인 연장비만으로 운영하는 한국 교회 홈페이지(`Next.js 16`, `Supabase` 무료 요금제, `Vercel` 무료 호스팅 기준)에서 실제 주간 행정 시간을 줄여 준 **10개 순수 기능 모듈**입니다.

> **안내**: 아직 교회 홈페이지가 전혀 없어 처음부터 전체 사이트를 통째로 만들고자 하시는 분은 루트 `README.md`의 **완성형 스타터 저장소**를 복제해 시작하시는 편이 훨씬 빠릅니다. 아래 10개 폴더는 **기존 사이트에 필요한 기능만 골라 추가하거나 다른 프레임워크로 특정 기능을 안전하게 이식할 때** 필요한 폴더 하나만 골라 쓰십시오 (`ChatGPT`, `Claude` 웹 사용자는 각 폴더 안의 **`copy-to-ai.md`**만 복사해 붙여넣으시면 됩니다).

---

## 10개 순수 기능 카탈로그 및 선택 기준

| 번호 | 기능 폴더 | 언제 이 폴더 하나만 골라 쓰는가 | 함께 묶인 필수 보안 및 호환 장치 |
|---|---|---|---|
| `01` | [`01-dual-mode-cloud-store/`](01-dual-mode-cloud-store/README.md) | 클라우드 설정 없이 내 컴퓨터 `JSON`으로 먼저 개발하고 배포 후 무료 용량 한도를 실시간 확인하고 싶을 때 | `app_kv_store` `RLS` 정책, `42501` 권한 차단 RPC, 환경변수 따옴표 정제 |
| `02` | [`02-two-tier-admin-permissions/`](02-two-tier-admin-permissions/README.md) | 미디어 봉사자에게 공지 삭제 위험 없이 사진 앨범 등록 비밀번호만 따로 내어주고 싶을 때 | `HMAC-SHA256` 무상태 쿠키, `CSRF` 출처 검증, 로그인 횟수 제한, `Next.js 16` `proxy.ts` 격리 |
| `03` | [`03-senior-friendly-admin-ux/`](03-senior-friendly-admin-ux/README.md) | 50~60대 목회자와 행정 봉사자가 쓰기 편한 관리자 화면으로 개선하고 싶을 때 | 클릭 버튼 바로 밑 저장 확인 풍선, 한글 자판 및 `Caps Lock` 안내와 `큰 글씨` 유지, 무이모지 아이콘 |
| `04` | [`04-korean-hwp-bulletin-parser/`](04-korean-hwp-bulletin-parser/README.md) | 매주 작성하는 한글(`.hwp`, `.hwpx`) 주보에서 예배 순서와 소식, 일정을 자동 추출하고 싶을 때 | `OLE2` 섹터 체인 및 `HWPX` 바이너리 완결 파서, 깨짐 기호 제거, 양방향 표 매칭, 권호 중복 점검 |
| `05` | [`05-iphone-heic-presigned-upload/`](05-iphone-heic-presigned-upload/README.md) | 아이폰 `.heic` 사진 깨짐과 스마트폰 대용량 영상 업로드 멈춤 현상을 해결하고 싶을 때 | 브라우저 `.jpg` 자동 변환, 사파리 안전 응답 파서, `50 MB` 서명 업로드, `64`바이트 매직 헤더 검증 |
| `06` | [`06-keyless-youtube-sermon-sync/`](06-keyless-youtube-sermon-sync/README.md) | 구글 클라우드 API 키 발급 없이 교회 유튜브 `@채널주소`에서 설교 영상만 자동으로 불러오고 싶을 때 | `youtube.com` `SSRF` 허용 목록, 찬양대 및 특송 자동 제외, 성경 66권 약어 및 예배 구분 파서 |
| `07` | [`07-scheduled-popups/`](07-scheduled-popups/README.md) | 부흥회나 절기 포스터를 행사 종료 다음 날 자동으로 내리고 모바일 화면 겹침을 막고 싶을 때 | 한국 시각(`KST`) 자정 판정, `이번 주일까지` 1클릭 버튼, `XSS` 링크 검증, 단일 카드 넘김 모달 |
| `08` | [`08-hero-and-kakao-opengraph/`](08-hero-and-kakao-opengraph/README.md) | 본당 메인 사진과 카카오톡 링크 공유 대표 이미지를 직접 바꾸고 언제든 초기 사진으로 복원하고 싶을 때 | `metadataBase` 절대 주소 변환, `?v=` 카톡 캐시 갱신, 슬롯별 원본 기본 이미지 보존 |
| `09` | [`09-dynamic-custom-boards/`](09-dynamic-custom-boards/README.md) | 코딩 없이 새 사역 게시판을 만들고 잘못 올린 글을 첨부파일째 이동하거나 전체 백업을 받고 싶을 때 | 시스템 예약어 충돌 차단, 게시판 간 원자적 글 이동, 백업 `JSON` 스키마 무결성 검증 |
| `10` | [`10-offline-admin-guide/`](10-offline-admin-guide/README.md) | 유료 API 과금 없이 영구 작동하는 관리자 사용법 검색창과 후임자 인수인계서를 갖추고 싶을 때 | 무과금 한국어 키워드 가중치 검색기, 관리 탭 즉시 이동 버튼, 비밀번호 미포함 안전 인수인계 양식 |
