# 영역 05 — 오프라인 성도 교적부 및 심방 돌봄 앱 (`05-pastoral-directory`)

> **Created**: 2026-12-02 00:18 KST  
> **Last updated**: 2026-12-02 00:48 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.1.0  

매달 구독료를 내는 외부 클라우드 교적 프로그램에 성도의 연락처, 집 주소, 민감한 가정 심방 내역을 올리지 않고도 내 컴퓨터 로컬 저장소(`SQLite3 WAL`)만으로 수백 명 규모의 교적과 세대를 쾌적하게 운용하는 **오프라인 성도 교적부 및 목양 관리 앱**(`SwiftUI` 네이티브 macOS 기준, 웹이나 데스크톱 앱에도 동일 이식 가능)의 **6개 핵심 기능 모듈**입니다.

---

## 통째 구축 vs 단일 기능 발췌 안내

- **교적부 앱 전체를 처음부터 통째로 만들고 싶을 때**: 코딩 에이전트(`Antigravity`, `Claude Code`, `Cursor`, `Codex`)에 아래 지시문을 넣어 `01`번부터 `06`번 모듈까지 순서대로 결합시키십시오.

```text
AGENTS.md와 05-pastoral-directory/ 안의 01~06번 폴더를 순서대로 읽고 외부 서버 전송 없이 내 컴퓨터에서만 동작하는 오프라인 성도 교적부 및 심방 관리 앱을 만들어 주세요. 가상 예시 성도나 임의 전화번호는 단 1건도 넣지 말고 성도 0명 빈 상태로 시작하게 해 주세요.
```

- **기존 교적 프로그램이나 부서 관리 시트에 특정 기능 하나만 추가하고 싶을 때**: 아래 표에서 필요한 번호 폴더의 **`copy-to-ai.md`** 하나만 골라 복사해 쓰십시오.

---

## 6개 목양 및 교적 관리 모듈 선택 안내

| 번호 | 기능 폴더 | 언제 이 폴더 하나만 골라 쓰는가 | 핵심 기술 및 안전 장치 |
|---|---|---|---|
| `01` | [`01-household-and-department-registry/`](01-household-and-department-registry/README.md) | 자유 입력 오타 없이 부서와 교구 선택지를 직접 관리하고 기존 성도 세대 편입 및 가족 호칭을 정규화할 때 | `SQLite3 WAL` 외래키 강제, 부서 삭제 시 인원 재배정, 세대 역검색 및 분리 시 호칭 복원, `0600` 권한 잠금 |
| `02` | [`02-household-visitation-and-confidential-shield/`](02-household-visitation-and-confidential-shield/README.md) | 가정 심방 1건 기록으로 세대원 전체 심방일을 갱신하고 봉사자 동석 시 비공개 상담 메모를 즉시 가릴 때 | 세대 단위 심방 전파 쿼리, 연월 및 유형별 마스터-디테일 분할 열람, 화면 및 인쇄와 추출 통합 가림막 |
| `03` | [`03-care-priority-queue-and-birthday-radar/`](03-care-priority-queue-and-birthday-radar/README.md) | 6개월 이상 심방이 누락된 출석 성도나 후속 심방 예정자, 새가족, 이달의 생일자를 놓치지 않고 챙길 때 | 가중치 기반 돌봄 우선순위 점수 엔진, 이명 성도 자동 제외, 양력 월별 생일 정렬 레이더 |
| `04` | [`04-youth-small-group-meeting-kit/`](04-youth-small-group-meeting-kit/README.md) | 중고등부와 청년부의 학기 초 자기소개, 나 사용법, 간단 `MBTI`, 밸런스 게임을 교적 카드에 통합할 때 | 부서별 활성화 스위치, 하위 호환 `JSON` 코덱, 기본 교적 연락처 동기화 및 기도수첩 자동 연동 |
| `05` | [`05-zero-dependency-xlsx-and-json-backup/`](05-zero-dependency-xlsx-and-json-backup/README.md) | 외부 라이브러리 설치 없이 한글 열 너비가 맞춰진 5시트 엑셀(`.xlsx`) 추출과 전체 `JSON` 백업을 구현할 때 | 내장 `zlib` 기반 `PKZIP` 및 `OpenXML` 생성기, 엑셀 수식 실행(`Formula Injection`) 방어, 원자적 복원 |
| `06` | [`06-large-congregation-ux-and-theme-print/`](06-large-congregation-ux-and-theme-print/README.md) | 수백 명 규모 교적을 분할 및 표 보기로 빠르게 탐색하고 검색형 선택기와 다크 모드 인쇄 보호를 적용할 때 | `O(1)` 해시 색인, 미심방 최우선 7종 정렬, 검색형 팝오버 선택기, `Cmd+Shift+T` 테마 및 `Aqua` 인쇄 격리 |
