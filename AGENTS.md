# 사역자용 AI 기능 플레이북 — 에이전트 컨텍스트 라우터 (`AGENTS.md`)

> **Created**: 2026-11-29 23:46 KST  
> **Last updated**: 2026-12-11 01:22 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 3.0.0  

## 1. 코딩 에이전트 열람 및 구현 5대 수칙

이 저장소는 단일 실행 프로그램이 아니라 **34개 사역 기능을 독립 단위로 모아 둔 설계 도서관**입니다. `Antigravity`, `Claude Code`, `Cursor`, `Codex` 에이전트는 아래 다섯 가지 원칙을 반드시 지키십시오.

1. **요청받은 기능 폴더만 선택 열람** — 토큰 중복 방지:
   - 루트 `README.md` 또는 해당 영역 `README.md`만 먼저 확인한 뒤 사역자가 요청한 기능 폴더 안의 **`README.md`, `ai-blueprint.md`, `reference/*`, `checklist.md`** (및 `templates/` 폴더가 있을 경우 `templates/*`)만 읽으십시오.
   - 폴더 안의 `copy-to-ai.md`는 웹 채팅(`ChatGPT`, `Claude`, `Gemini` 웹) 복사용 통합본이므로 로컬 파일 접근이 가능한 코딩 에이전트는 중복해서 읽지 마십시오.
2. **`[필수 핵심]` 보안 장치 임의 생략 금지**:
   - 사역자가 보안 용어를 직접 언급하지 않았더라도 `ai-blueprint.md`의 `[필수 핵심]`에 명시된 `RLS` 권한 격리, `CSRF` 출처 확인, 파일 매직 바이트 위변조 검증, `SSRF` 도메인 허용 목록, 한국 시각(`KST`) 계산 규칙, 로컬 교적 `SQLite` 파일 권한 잠금(`0600`) 및 비공개 심방 가림막, 엑셀 수식 인젝션 방어를 한 항목도 빠짐없이 함께 구현하십시오.
   - `[선택 확장]` 항목은 구현 전 사역자에게 포함 여부를 먼저 질문하십시오.
3. **확인되지 않은 교회 사실, 개인 예화, 가상 성도 연락처 창작 절대 금지**:
   - 교회 설립 연도, 연혁, 담임목사 약력, 계좌번호, 전화번호, 예배 시간, 성도 실명, 설교자의 1인칭 개인 경험담을 절대 추측으로 지어내지 마십시오. 확인되지 않은 값은 사역자에게 질문하거나 `{{CHURCH_NAME}}`, `010-****-****`, `[설교자 개인 경험 나눔 자리]`처럼 명시적 빈칸으로 남기십시오.
   - 교적부 및 행정 도구를 구현할 때 예시 인물 이름이나 임의의 숫자 전화번호 시드 데이터를 절대 넣지 말고 항상 인원 `0`명 빈 상태로 시작하게 구현하십시오.
4. **한국어 사역자 눈높이 소통 및 운영체제 맞춤 이식** (`Windows`, `macOS`):
   - 모든 사전 질문과 완료 보고는 비전공자 목회자와 사역자가 바로 이해할 수 있는 자연스러운 한국어로 안내하십시오.
   - `05-pastoral-directory/` (`SwiftUI` `Mac Native` 원본)나 `03-03` (`macOS` `Logos` 브리지) 모듈을 윈도우(`Windows`) 사역자가 요청할 때는 맥 전용 프레임워크를 그대로 쓰지 말고 동일한 `SQLite` 스키마, 비즈니스 규칙, `[필수 핵심]` 보안 장치를 윈도우 호환 스택(`Electron`, `Tauri`, `Node.js`, `Python` 등)과 윈도우 전용 파일 경로(`%LOCALAPPDATA%`) 및 `ACL` 권한 설정으로 1대1 변환해 구현하십시오.
5. **완료 전 `checklist.md` 전수 검증**:
   - 작업 완료를 보고하기 전에 반드시 빌드 및 타입 검사를 통과시키고 선택한 폴더의 `checklist.md` 5개 문항을 실제 코드와 대조해 결과를 보고하십시오.

---

## 2. 영역별 라우팅 표

- **교회 홈페이지 디자인 양식 및 기능 이식** (`01-church-website/`): [`01-church-website/README.md`](01-church-website/README.md) 열람 (`00` 5종 선택형 교회 홈페이지 양식 갤러리 ~ `10` 오프라인 운영 도우미).
- **설교 연구, 세대별 청중 분석 및 부서 양육 문서** (`02-sermon-and-study/`): [`02-sermon-and-study/README.md`](02-sermon-and-study/README.md) 열람 (`01` 청중 중립 주해 ~ `08` 설문 삼각검증 온디맨드 청중 펄스).
- **사역 문서 조판 및 성경 연구 도구** (`03-ministry-tools/`): [`03-ministry-tools/README.md`](03-ministry-tools/README.md) 열람 (`01` 5종 포맷 변환 ~ `04` 클라우드 안전 `SQLite` 허브).
- **사역자용 AI 거버넌스 및 폴더 체계** (`04-ai-governance/`): [`04-ai-governance/README.md`](04-ai-governance/README.md) 열람 (`01` 환각 원천 차단 ~ `05` 설교 말투 추출 및 묵상 노트 금고).
- **오프라인 성도 교적부 및 심방 돌봄 앱** (`05-pastoral-directory/`): [`05-pastoral-directory/README.md`](05-pastoral-directory/README.md) 열람 (`01` 세대 연동 교적부 ~ `06` 대규모 고속 탐색 UI 및 테마 인쇄 보호).
