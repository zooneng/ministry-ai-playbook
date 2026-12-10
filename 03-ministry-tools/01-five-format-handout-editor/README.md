# 01 — 사역 유인물 5종 포맷(`PDF`, `HWPX`, `DOCX`, `Pages`, `MD`) 동시 변환 스키마

> **Created**: 2026-12-01 15:17 KST  
> **Last updated**: 2026-12-01 15:17 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 해결하려는 사역 행정 문제

교회 현장에서는 같은 유인물이라도 담임목사님 보고용은 한글(`HWPX`), 부서 교사 공유용은 워드(`DOCX`)나 `Pages`, 단톡방 배포용은 `PDF`, 개인 보관용은 `Markdown`으로 각각 다시 편집해야 하는 일이 잦습니다. 글자만 옮겨 붙이면 표 테두리와 체크박스, 강조 상자가 매번 깨져 토요일 밤마다 서식 맞추기에 시간을 빼앗깁니다.

이 모듈은 문서를 처음부터 **정형화된 편집 블록 배열**(`DocumentBlock[]`)로 정의하여 한 번 작성한 원고를 5가지 포맷으로 깨짐 없이 동시에 내보내는 설계 규격입니다.

---

## 2. 운영체제 호환 및 내 AI에 학습시키는 방법

- **운영체제 안내**: `PDF`, 한글 `HWPX`, 워드 `DOCX`, `Markdown` 4종 변환은 **`Windows`와 `macOS` 모두 동일하게 동작**하며 5종 가운데 애플 **`Pages` 변환만 `macOS` 전용**입니다. 윈도우 사용자는 `Pages`를 제외한 4종 포맷으로 생성하도록 지시하십시오.
- **웹 채팅 AI** (`ChatGPT`, `Claude`): 같은 폴더의 [**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md) 내용을 복사해 유인물 생성기나 문서 변환 스크립트 제작을 지시하십시오.
- **코딩 에이전트** (`Antigravity`, `Claude Code`, `Cursor`): `ai-blueprint.md`, `reference/handout-document-schema.ts`, `checklist.md`를 읽고 변환 파이프라인을 구현하게 지시하십시오.
