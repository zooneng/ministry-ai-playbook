# 03 — macOS `Logos` 성경 소프트웨어 로컬 읽기 전용 `MCP` 연동 브리지

> **Created**: 2026-12-01 15:18 KST  
> **Last updated**: 2026-12-01 15:18 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 해결하려는 신학 연구 문제

목회자와 신학생 다수가 유료 주석과 원어 사전을 **`Logos Bible Software`** 안에 수백 권씩 소장하고 있으면서도 AI와 함께 연구할 때는 이를 연결하지 못해 일일이 수동 복사하거나, AI가 내 서재에 없는 책 쪽수를 추측으로 지어내는 문제를 겪습니다.

이 모듈은 저작권 보호(`DRM`) 우회나 외부 서버 전송 없이 macOS가 공식 제공하는 서비스(`NSServices`, `logosref:`, `logos4:`)와 로컬 비암호화 서지 색인(`catalog.db`, `milestones.db`, `notestool.db`)을 **읽기 전용** (`mode=ro`)으로 연결하는 `MCP` 브리지 설계도입니다.

1. **클립보드 보존형 성경 본문 원문 추출**: 시스템 클립보드를 건드리지 않도록 격리 페이스트보드를 사용해 복사해 둔 내용을 훼손하지 않고 정확한 구절 원문을 가져옵니다.
2. **합본 주석 누락 없는 구절 범위 검색**: 제목에 권명이 빠진 합본 주석(`Joel-Micah` 등)까지 서지 범위 포함 계산으로 빠짐없이 찾아냅니다.
3. **개인 하이라이트 및 연구 노트 연동**: `Logos` 내부 성경 권 번호(`1~39` 구약, `61~87` 신약)를 한글 권명으로 해독해 내가 과거에 적어 둔 묵상 메모를 AI가 즉시 참고하게 합니다.

---

## 2. 운영체제 호환 및 내 AI에 학습시키는 방법

- **운영체제 안내** (`Mac Native` 기준): 참조 코드의 클립보드 격리 서비스(`NSServices`)와 서재 경로는 **`macOS`용 `Logos` 데스크톱 앱** 전용입니다. **윈도우** (`Windows`)에서 `Logos`를 쓰시는 분은 AI에게 *"윈도우용 Logos 경로(`%LOCALAPPDATA%\Logos`)와 윈도우 COM API 기준으로 변환해 줘"*라고 함께 지시하십시오.
- **웹 채팅 AI** (`ChatGPT`, `Claude`): 같은 폴더의 [**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md) 내용을 복사해 로컬 `Logos` 연동 스크립트나 `MCP` 도구 구성을 지시하십시오.
- **코딩 에이전트** (`Antigravity`, `Claude Code`, `Cursor`): `ai-blueprint.md`, `reference/logos-readonly-bridge.py`, `checklist.md`를 읽고 로컬 `stdio` `MCP` 서버를 구성하게 지시하십시오.
