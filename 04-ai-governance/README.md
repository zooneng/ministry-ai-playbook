# 영역 04 — 사역자용 AI 기본 거버넌스 및 파일 분류 체계 (`04-ai-governance`)

> **Created**: 2026-11-29 23:46 KST  
> **Last updated**: 2026-12-11 01:18 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.2.0  

평소 쓰는 `ChatGPT` 맞춤 지침(`Custom Instructions`), `Claude` 개인 설정, 혹은 코딩 도구의 전역 규칙 파일(`CLAUDE.md`, `GEMINI.md`)에 한 번만 복사해 넣어 두면 **가짜 출처 환각, 불필요한 되묻기, 작업 맥락 유실, 클라우드 폴더 뒤엉킴, 목회 개인정보 유출을 평생 막아 주는 5대 기본 원칙**입니다.

---

## 5개 사역 거버넌스 모듈 선택 안내

| 번호 | 기능 폴더 | 언제 이 폴더 하나만 골라 쓰는가 | 핵심 안전 장치 | 원클릭 복사 파일 |
|---|---|---|---|---|
| `01` | [`01-zero-hallucination-instinct/`](01-zero-hallucination-instinct/README.md) | AI가 존재하지 않는 성경 구절, 가짜 주석 인쇄 쪽수(`p. X`), 확인 안 된 교회 연혁을 그럴듯하게 지어낼 때 | 1차 사료 대조 의무화, 불확실 사실 명시 알림 및 외부 문서 내 숨은 명령어 차단 | [**복사 파일 열기**](01-zero-hallucination-instinct/copy-to-ai.md) |
| `02` | [`02-autonomous-decision-and-safety-stops/`](02-autonomous-decision-and-safety-stops/README.md) | 사소한 서식마다 매번 물어보는 피로감을 없애고 파일 삭제나 외부 공개 직전에만 멈추게 할 때 | 가역적 선택의 자율 진행 및 기록, 비가역적 위험 작업 직전 강제 정지 | [**복사 파일 열기**](02-autonomous-decision-and-safety-stops/copy-to-ai.md) |
| `03` | [`03-session-record-harness/`](03-session-record-harness/README.md) | 비전공자 사역자가 여러 날에 걸쳐 앱이나 사이트를 만들 때 새 채팅창에서도 이전 맥락을 이어 갈 때 | 프로젝트 내부 `plans/`, `walkthroughs/`, `memory/` 표준 기록 양식 | [**복사 파일 열기**](03-session-record-harness/copy-to-ai.md) |
| `04` | [`04-ministry-folder-taxonomy/`](04-ministry-folder-taxonomy/README.md) | 수십 년 치 설교문과 부서 행정 양식, 신학 논문 PDF를 클라우드 드라이브에 체계적으로 정리할 때 | 주제 중심 2자리 번호 폴더 체계(`00_~99_`), `기타` 폴더 금지, 한글 자모 파일명 길이 검증 | [**복사 파일 열기**](04-ministry-folder-taxonomy/copy-to-ai.md) |
| `05` | [`05-pulpit-voice-and-meditation-vault/`](05-pulpit-voice-and-meditation-vault/README.md) | 과거 자작 설교문에서 내 고유 말투를 추출하고 심방 비밀 유출 없이 개인 독서와 묵상 노트를 축적할 때 | 심방 및 성도 실명 오프라인 사전 탐지기(`scan-pastoral-pii.py`), 읽기 전용 `01_원본/` 보호, 참조 노트 출처 명시 | [**복사 파일 열기**](05-pulpit-voice-and-meditation-vault/copy-to-ai.md) |
