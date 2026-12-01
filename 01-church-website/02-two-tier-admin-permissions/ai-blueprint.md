# AI 구현 명세서 — 전체 관리자와 사진 봉사자 2단계 권한 분리

> **Created**: 2026-11-29 23:48 KST  
> **Last updated**: 2026-12-01 15:05 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

## 1. 사전 확인 질문 (코드 작성 전 사역자에게 먼저 질문할 것)

1. **권한 단계 구성**: 전체 관리자(`site_admin`)와 사진 앨범 전용 봉사자(`photo_admin`) 2단계 구분으로 충분한가요?
2. **로그인 유지 시간**: 주일 오전부터 오후 사역까지 재로그인 없이 유지되면서도 공용 PC에 일주일 내내 남지 않도록 `12시간` 만료 기준으로 설정할까요?
3. **프레임워크 버전 확인**: `Next.js 16` 이상을 쓰는 경우 구형 `middleware.ts` 대신 `src/proxy.ts` (`export function proxy`) 규격을 사용하는지 확인합니다.

---

## 2. `[필수 핵심]` 인증 및 방어 심층 설계 규칙

1. **무상태 서명 쿠키 및 운영 비밀키 필수 강제** (`scrypt` 및 `HMAC-SHA256`):
   - 별도 DB 세션 테이블 없이 `v2.<role>.<iat>.<exp>.<nonce>.<hmac>` 토큰을 `buildAdminSessionCookieOptions()` (`httpOnly: true`, `sameSite: "strict"`, 운영 `secure: true`) 옵션으로 발급합니다.
   - 운영 환경(`NODE_ENV === "production"`)에서는 `32자` 이상의 무작위 `ADMIN_SESSION_SECRET` 환경변수가 없으면 기본 문자열로 대체하지 않고 즉시 발급을 차단(`Fail-Closed`)하며 메모리 비용이 높은 `scryptSync`로 역할별 서명 키를 파생해 무차별 대입 공격을 무력화합니다.
2. **상수 시간 비밀번호 비교 및 로그인 횟수 제한**:
   - 입력값과 설정값을 각각 `HMAC-SHA256` 해시한 뒤 `timingSafeEqual`로 비교하여 비밀번호 길이 유출을 막습니다.
   - 로그인 엔드포인트에 IP 기준 슬라이딩 윈도우 횟수 제한(예: 10분간 최대 10회 시도 초과 시 `429` 응답)을 적용합니다.
3. **동일 출처 `CSRF` 검증 및 외부 리다이렉트 차단**:
   - 모든 상태 변경 요청(`POST`, `PUT`, `PATCH`, `DELETE`)에서 `Origin` 또는 `Referer` 호스트가 현재 서버 호스트와 일치하는지 검사합니다.
   - `/login?next=...` 이동 경로는 반드시 단일 슬래시(`/`)로 시작하고 `//`로 시작하지 않는 내부 경로만 허용합니다(`sanitizeRedirectNext`).
4. **프록시와 API 이중 검증**:
   - 화면 버튼 숨김이나 `src/proxy.ts` 리다이렉트에만 의존하지 말고 모든 관리 API 첫머리에 `requireSiteAdminRequest`를 호출하며 업로드 API에서는 `photo_admin`일 때 `bucket === "gallery"`와 미디어 확장자만 허용합니다.

---

## 3. 실제 교회 운영에서 발견된 주의사항

- **검색엔진 관리자 경로 수집 차단**: `/login`, `/admin`, `/admin/photos` 응답 헤더에 반드시 `X-Robots-Tag: noindex, nofollow, noarchive`와 `Cache-Control: no-store`를 설정하십시오.
- **로컬 개발 즉시 체험 버튼**: 비밀번호 환경변수가 아직 없는 로컬 개발 환경(`NODE_ENV !== "production"`)에서는 `/login` 화면에 `사이트 관리자 바로 열기`와 `사진 업로드 전용 바로 열기` 원클릭 버튼을 두어 사역자가 배포 전에 두 권한 차이를 직접 시험해 볼 수 있게 구성하십시오.
