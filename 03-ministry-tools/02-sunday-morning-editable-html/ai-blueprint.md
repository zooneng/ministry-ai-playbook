# AI 구현 명세서 — 주일 아침 10초 직접 수정 HTML 및 원어 BiDi 격리

> **Created**: 2026-12-01 15:17 KST  
> **Last updated**: 2026-12-01 15:17 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 사전 확인 질문 (구현 전 사역자에게 먼저 질문할 것)

1. **용지 규격**: 인쇄 기본 규격을 `A4 세로` (설교안, 나눔지, 연구노트)와 `16:9 가로` (슬라이드) 중 어디에 적용할까요?
2. **원어 표기 포함 여부**: 문서 안에 히브리어(`עברית`)나 헬라어(`Ελληνικά`) 원어 단어가 함께 들어가는 문서인가요?

---

## 2. `[필수 핵심]` 상단 편집 바 및 인쇄 자동 숨김 설계 규칙

1. **무의존성 상단 고정 편집 툴바** (`INSTANT_EDIT_TOOLBAR_HTML`):
   - `<body>` 바로 첫머리에 `.no-print-edit-bar` 상단 안내줄을 삽입합니다.
   - `글자 직접 수정 켜기` 버튼을 누르면 툴바를 제외한 본문 영역에 `contentEditable = "true"`가 켜져 브라우저 안에서 오타나 문구를 즉시 고칠 수 있고 `바로 인쇄 또는 PDF 저장` 버튼을 누르면 `window.print()`가 호출됩니다.
   - `@media print { .no-print-edit-bar { display: none !important; } }` 규칙을 반드시 넣어 종이 인쇄물이나 새 `PDF`에는 상단 파란 안내줄이 절대 찍히지 않게 합니다.
2. **한국어 단어 단위 줄바꿈 및 카드 중간 잘림 방지**:
   - 본문 전체에 `word-break: keep-all`과 `-webkit-print-color-adjust: exact`를 지정해 한국어 어절이 어색하게 두 줄로 쪼개지거나 배경 음영이 인쇄에서 날아가지 않게 합니다.
   - 요약 상자와 표 행에는 `break-inside: avoid`를 걸어 페이지 경계에서 상자가 반토막 나지 않게 보호합니다.
3. **히브리어 역방향 문자 순서 뒤집힘 방지** (`RTL`) (`BiDi` 격리):
   - 히브리어 문자열을 그냥 적으면 옆에 붙은 대괄호나 한글 조사 순서가 뒤집힙니다. 반드시 `<bdi class="hb" lang="he" dir="rtl">...</bdi>` 태그와 `unicode-bidi: isolate` 스타일로 감싸고 헬라어 본문에 섞인 비평 기호(`⸀`, `⸂` 등)는 사전 제거(`clean_sblgnt`)합니다.
