# AI 구현 명세서 — macOS `Logos` 성경 소프트웨어 읽기 전용 `MCP` 브리지

> **Created**: 2026-12-01 15:18 KST  
> **Last updated**: 2026-12-01 15:18 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 사전 확인 질문 (구현 전 사역자에게 먼저 질문할 것)

1. **운영체제 및 `Logos` 버전**: 현재 사용 중인 맥에 `Logos.app` (`v55` 이상 권장)이 설치되어 있고 로그인된 상태인가요?
2. **연결 대상 AI 도구**: `Antigravity`, `Claude Desktop`, `Claude Code`, `Cursor` 가운데 어느 도구의 `MCP` 설정 파일에 등록할까요?

---

## 2. `[필수 핵심]` 안전한 공식 인터페이스 및 읽기 전용 연결 규칙

1. **모든 `SQLite` 색인 연결 시 `mode=ro` 강제**:
   - 실행 중인 `Logos.app`의 `WAL` 데이터베이스 잠금을 절대 건드리거나 수정하지 않도록 모든 `sqlite3.connect` 호출에 반드시 `URI` 읽기 전용 모드(`file:<경로>?mode=ro`, `uri=True`)를 지정합니다.
   - 암호화된 유료 도서 본문 파일(`.logos4`)을 해독하려 시도하지 말고 비암호화 공식 카탈로그(`LibraryCatalog/catalog.db`), 원어 표제어 색인(`GlobalMilestoneIndex/milestones.db`), 개인 노트(`NotesToolManager/notestool.db`)만 조회합니다.
2. **`Logos` 고유 성경 권 번호 매핑 주의** (`40~60`번 결번 처리):
   - `Logos` 내부 데이터베이스는 구약을 `1~39`(창세기~말라기)로 매기지만 `40~60`번을 외경 영역으로 비워 두고 **마태복음을 `61`번부터 요한계시록 `87`번까지** 배정합니다. 단순 `1~66` 배열 인덱스로 계산하면 신약 권명이 전부 어긋나므로 반드시 `reference/logos-readonly-bridge.py`의 `LOGOS_BIBLE_BOOKS` 사전을 사용하십시오.
3. **시스템 클립보드 스냅샷 복원 및 공식 `URI` 열기**:
   - macOS `Replace with Passage (Logos)` 서비스 호출 시 기존 `generalPasteboard` 항목을 먼저 백업했다가 호출 직후 복원하여 사역자가 복사해 둔 텍스트가 날아가지 않게 보호합니다.
   - 특정 주석이나 원어 사전 본문 열람이 필요할 때는 `subprocess.run(["open", "logosres:..."])` 또는 `logos4:PassageGuide;ref=...` 공식 `URI`로 데스크톱 앱 해당 페이지를 직접 열어 줍니다.
