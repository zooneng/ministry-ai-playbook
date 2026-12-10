# 02 — 전체 관리자와 사진 업로드 봉사자 2단계 권한 분리

> **Created**: 2026-11-29 23:48 KST  
> **Last updated**: 2026-12-01 15:05 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

## 1. 해결하려는 교회 현장 문제

교회 홈페이지를 운영하다 보면 주보와 공지사항은 교역자나 행정 간사가 관리(`/admin`)하고 주일 행사나 수련회 사진은 미디어부 봉사자, 부서 교사들이 스마트폰으로 올리는 경우(`/admin/photos`)가 많습니다. 관리자 비밀번호 하나를 여러 봉사자와 공유하면 실수로 교회 연혁이나 공지가 지워질 위험이 있고 반대로 복잡한 이메일 회원가입 체계를 만들면 봉사자들이 로그인 단계에서 막히기 쉽습니다.

이 모듈은 데이터베이스 세션 테이블 없이 환경변수 두 개(`ADMIN_PASSWORD`, `PHOTO_ADMIN_PASSWORD`)만으로 **안전한 2단계 역할 격리**를 구현합니다.

1. **경로 및 업로드 파일 형식 이중 차단**: `사진 업로드 전용` 비밀번호로 로그인한 봉사자는 오직 `/admin/photos` 화면과 갤러리 사진 및 영상 업로드(`JPG`, `PNG`, `WEBP`, `MP4`, `MOV`)만 허용되며 다른 관리 메뉴 접근이나 일반 게시판 수정 API 호출은 프록시와 서버 양쪽에서 즉시 차단됩니다.
2. **독립 비밀번호 교체**: 학기 말에 봉사자 비밀번호(`PHOTO_ADMIN_PASSWORD`)만 바꾸면 기존 봉사자 기기의 로그인 쿠키만 즉시 만료되고 교역자의 전체 관리자 세션은 그대로 유지됩니다.

---

## 2. 내 AI에 바로 학습시키는 방법

- **웹 채팅 AI** (`ChatGPT`, `Claude`): 같은 폴더의 [**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md) 파일 하나만 복사해 붙여넣으십시오.
- **코딩 에이전트** (`Antigravity`, `Claude Code`, `Cursor`): `ai-blueprint.md`, `reference/admin-auth-pattern.ts`, `reference/proxy-pattern.ts`, `checklist.md`를 읽고 적용하게 지시하십시오 (시니어 친화 화면 기능은 `03-senior-friendly-admin-ux/`와 함께 쓰면 더욱 좋습니다).
