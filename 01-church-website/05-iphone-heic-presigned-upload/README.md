# 05 — 아이폰 `.heic` 브라우저 자동 변환 및 `50 MB` 직접 업로드

> **Created**: 2026-11-29 23:50 KST  
> **Last updated**: 2026-12-01 15:07 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

## 1. 해결하려는 교회 현장 문제

주일 예배나 수련회 현장에서 교역자와 봉사자들이 스마트폰으로 찍어 바로 올릴 때 가장 흔히 겪는 장애는 두 가지입니다. 아이폰 기본 카메라인 `.heic` 파일이 윈도우 PC에서 열리지 않거나, 고화질 사진과 짧은 행사 영상이 서버 함수 전송 한도(`4.5 MB`)에 막혀 아이폰 사파리에서 알 수 없는 영문 오류(`The string did not match the expected pattern.`)를 띄우며 멈추는 현상입니다.

이 모듈은 유료 변환 서버 없이 브라우저와 클라우드 직전송만으로 두 문제를 해결합니다.

1. **업로드 전 브라우저 자동 변환 및 데이터 절약 압축**: 아이폰 `.heic` 사진을 기기 브라우저 안에서 표준 `.jpg`로 자동 변환하고 `3.2 MB`가 넘는 고해상도 사진은 화질 저하 없이 적정 크기(`2560px`)로 줄여 통신이 느린 수련회장에서도 빠르게 올라가게 합니다.
2. **최대 `50 MB` 서명 주소 직전송 및 파일 위변조 검증**: 대용량 동영상은 웹 서버를 거치지 않고 `Supabase` 저장소 서명 주소(`Signed PUT URL`)로 직접 전송하며 업로드 직후 파일 첫 `64`바이트의 실제 헤더(`Magic Bytes`)를 검사해 확장자만 바꾼 악성 파일을 즉시 삭제합니다.

---

## 2. 내 AI에 바로 학습시키는 방법

- **웹 채팅 AI** (`ChatGPT`, `Claude`): 같은 폴더의 [**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md) 파일 하나만 복사해 붙여넣으십시오.
- **코딩 에이전트** (`Antigravity`, `Claude Code`, `Cursor`): `ai-blueprint.md`, `reference/client-heic-transcode.ts`, `reference/presign-verify-pattern.ts`, `checklist.md`를 읽고 업로드 파이프라인에 적용하게 지시하십시오.
