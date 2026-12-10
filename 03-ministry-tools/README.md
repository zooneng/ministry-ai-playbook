# 영역 03 — 사역 문서 조판 및 로컬 성경 연구 도구 연동 (`03-ministry-tools`)

> **Created**: 2026-11-29 23:46 KST  
> **Last updated**: 2026-12-11 01:18 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.1.0  

매주 토요일 밤마다 반복되는 한글(`HWPX`), 워드(`DOCX`), `PDF` 유인물 서식 편집 노동을 줄이고 데스크톱에 설치된 `Logos` 성경 소프트웨어나 개인 설교예화 데이터베이스를 클라우드 충돌 없이 안전하게 연결하는 **4개 사역 도구 설계 모듈**입니다.

---

## 4개 사역 도구 모듈 선택 안내

| 번호 | 기능 폴더 | 언제 이 폴더 하나만 골라 쓰는가 | 핵심 기술 및 안전 장치 | 원클릭 복사 파일 |
|---|---|---|---|---|
| `01` | [`01-five-format-handout-editor/`](01-five-format-handout-editor/README.md) | 유인물 하나를 작성해 `PDF`, 한글 `HWPX`, 워드 `DOCX`, 애플 `Pages`, `Markdown` 5종 포맷으로 동시 내보내는 도구를 만들 때 | 블록 기반 문서 스키마(`paragraph`, `table`, `callout`, `checklist`) 및 A4 여백 토큰 | [**복사 파일 열기**](01-five-format-handout-editor/copy-to-ai.md) |
| `02` | [`02-sunday-morning-editable-html/`](02-sunday-morning-editable-html/README.md) | AI가 뽑아 준 `PDF` 유인물에서 주일 아침 오타를 발견했을 때 10초 만에 브라우저에서 직접 고쳐 다시 인쇄하고 싶을 때 | 인쇄 시 자동 숨겨지는 상단 편집 툴바(`contentEditable`) 및 히브리어 역방향(`BiDi`) 격리 CSS | [**복사 파일 열기**](02-sunday-morning-editable-html/copy-to-ai.md) |
| `03` | [`03-logos-bible-mcp-bridge/`](03-logos-bible-mcp-bridge/README.md) | macOS용 `Logos` 성경 소프트웨어를 로컬 `MCP`로 연결해 원문 구절, 주석 범위, 원어 사전을 환각 없이 조회할 때 | 공식 `NSServices` 격리 클립보드 호출, `mode=ro` 읽기 전용 색인 조회, `Logos` 권 번호 해독 | [**복사 파일 열기**](03-logos-bible-mcp-bridge/copy-to-ai.md) |
| `04` | [`04-cloud-safe-sqlite-study-hub/`](04-cloud-safe-sqlite-study-hub/README.md) | 대용량 성경이나 예화 `SQLite` 파일과 개인 묵상 노트를 `iCloud Drive`나 드롭박스 잠금 깨짐 없이 동기화할 때 | 원본 색인 `mode=ro` 분리 연결 및 사용자 추가 데이터의 원자적(`.tmp` -> `replace`) `.jsonl` 백업 | [**복사 파일 열기**](04-cloud-safe-sqlite-study-hub/copy-to-ai.md) |
