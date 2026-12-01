# 배포 전 최종 점검표 — 전체 관리자와 사진 업로드 봉사자 2단계 권한 분리

> **Created**: 2026-11-29 23:50 KST  
> **Last updated**: 2026-12-01 15:24 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
사진 봉사자 비밀번호를 공유하기 전에 아래 5가지 보안 항목을 실제 코드에서 검증해 주세요.
1) 사진 업로드 전용(photo_admin)으로 로그인한 상태에서 주소창에 /admin을 입력하면 즉시 /admin/photos로 리다이렉트되는가?
2) photo_admin 쿠키로 공지사항, 주보, 교회 설정 수정 API나 갤러리가 아닌 일반 첨부파일 업로드를 호출했을 때 서버가 403 Forbidden으로 차단하는가?
3) PHOTO_ADMIN_PASSWORD 환경변수를 새 값으로 바꾸면 기존에 발급된 봉사자 쿠키만 즉시 만료되고 사이트 관리자(site_admin) 세션은 유지되는가?
4) 로그인 API에 IP 기준 연속 실패 제한(Rate Limit 429)이 걸려 있고 /login?next=//external.com 같은 외부 리다이렉트가 차단되는가?
5) 로그인 쿠키에 HttpOnly, SameSite=Strict가 적용되어 있고 관리자 모든 경로에 X-Robots-Tag: noindex가 설정되어 있는가?
```
