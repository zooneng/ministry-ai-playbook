# AI 구현 명세서 — 5종 오피스 포맷 동시 내보내기 블록 스키마

> **Created**: 2026-12-01 15:17 KST  
> **Last updated**: 2026-12-01 15:17 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 사전 확인 질문 (구현 전 사역자에게 먼저 질문할 것)

1. **주력 내보내기 포맷**: 5종 포맷(`PDF`, `HWPX`, `DOCX`, `Pages`, `Markdown`)을 모두 지원할까요, 아니면 교회에서 주로 쓰는 `PDF`와 한글(`HWPX`) 두 가지를 우선 구현할까요?
2. **실행 형태**: 데스크톱 편집기 앱(`Electron` 및 `React`)으로 만들지, 마크다운 원고를 넣으면 유인물 파일들을 한 번에 뽑아 주는 터미널 변환 도구(`CLI`)로 만들지 확인하십시오.

---

## 2. `[필수 핵심]` 단일 원본 블록 스키마 및 포맷 매핑 규칙

1. **자유 HTML 대신 불변 블록 유니온 사용** (`MinistryDocumentBlock`):
   - 무작위 중첩 `<div>`를 그대로 파싱해 한글(`HWPX`)이나 워드(`DOCX`)로 바꾸려 하면 표와 여백이 깨집니다. 반드시 `reference/handout-document-schema.ts`의 6대 핵심 블록(`heading`, `paragraph`, `list`, `callout`, `table`, `box-row`)으로 정규화한 뒤 각 포맷 렌더러로 분기합니다.
2. **한글 `HWPX` 및 워드 `DOCX` 표 매핑** (`OWPML XML`, `OpenXML`):
   - `TableBlock`의 머리글 행(`showHeader`), 줄무늬 배경(`alternatingRows`), 셀 정렬(`cellAlign`) 속성을 `HWPX`의 `<hp:tbl>`과 `DOCX`의 `<w:tbl>` 양쪽에 1대1로 매핑합니다.
   - `CalloutBlock` (성경 본문 상자나 핵심 요약 상자)은 한글과 워드에서 배경색과 좌측 강조 테두리가 지정된 1칸 표로 변환하면 모든 오피스 프로그램에서 인쇄 모양이 동일하게 유지됩니다.
3. **인쇄 규격 토큰 통일** (`A4` 밀리미터 단위):
   - 글자 크기(`pt`)와 네 방향 여백(`marginTopMm`, `marginBottomMm`, `marginLeftMm`, `marginRightMm`)을 픽셀이 아닌 물리 단위(`mm`, `pt`)로 저장해 화면 미리보기와 실제 종이 인쇄 줄바꿈이 어긋나지 않게 고정합니다.
4. **인라인 HTML 정제 및 데스크톱 렌더러 격리** (`XSS` 및 `Electron` 보안):
   - 블록 내부의 `html` 필드를 화면에 렌더링하기 전에 반드시 허용된 서식 태그(`b`, `strong`, `i`, `em`, `u`, `s`, `br`, `span`) 외의 `<script>`, `<iframe>`, `on*=` 이벤트 속성, `javascript:` 주소를 모두 제거(`sanitizeAllowedInlineHtml`)합니다.
   - `Electron` 데스크톱 앱으로 구성할 때는 `BrowserWindow`의 `webPreferences`에 반드시 `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`를 강제해 외부 문서 열람 시 시스템 명령 실행을 원천 차단합니다.
