# 03 — 심방 사각지대 우선순위 큐 및 이달의 생일 레이더

> **Created**: 2026-12-02 00:19 KST  
> **Last updated**: 2026-12-02 00:19 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 해결하려는 목양 현장 문제

재적 성도가 수십 명에서 수백 명으로 늘어나면 당장 급한 환우나 새가족은 눈에 띄지만 매주 조용히 예배만 드리다가 반년 넘게 한 번도 안부 연락을 받지 못한 출석 성도나 후속 심방 예정일을 넘긴 가정을 놓치기 쉽습니다.

이 모듈은 교적 상태, 후속 심방 예정일, 마지막 심방 경과일(`180일` 기준)을 조합해 **이번 주 먼저 연락드려야 할 돌봄 우선순위 명단**과 **이달의 생일 성도 목록**을 현황판 첫 화면에 자동으로 띄우는 설계 규격입니다.

---

## 2. 운영체제 안내 (`Mac Native`) 및 AI 학습 방법

- **운영체제 안내**: 참조 원본(`CarePriorityQueueEngine.swift`)은 **`macOS Native`** (`Swift`) 기준입니다. **윈도우** (`Windows`) 사용자는 동일한 우선순위 점수 산식과 달력 계산식을 윈도우용 프로그램(`TypeScript`, `Python`, `C#`)으로 변환해 달라고 지시하십시오.
- **웹 채팅 AI** (`ChatGPT`, `Claude`, `Gemini`): 같은 폴더의 [**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md) 파일 전체를 복사해 붙여넣고 우리 교회 심방 주기에 맞는 돌봄 현황판 규칙을 만들어 달라고 요청하십시오.
- **코딩 에이전트** (`Antigravity`, `Claude Code`, `Cursor`, `Codex`): `ai-blueprint.md`, `reference/CarePriorityQueueEngine.swift`, `checklist.md`를 읽고 목양 현황판 우선순위 엔진을 구현하게 지시하십시오.
