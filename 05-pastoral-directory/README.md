# 영역 05 — 오프라인 성도 교적부 및 심방 돌봄 앱 (`05-pastoral-directory`) — `Mac Native` 원본

> **Created**: 2026-12-02 00:18 KST  
> **Last updated**: 2026-12-11 01:18 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.3.0  

매달 구독료를 내는 외부 클라우드 교적 프로그램에 성도의 연락처, 집 주소, 민감한 가정 심방 내역을 올리지 않고 내 컴퓨터 로컬 저장소(`SQLite3 WAL`)만으로 수백 명 규모의 교적과 세대를 운용하는 **오프라인 성도 교적부 및 목양 관리 앱**의 **6개 핵심 기능 모듈**입니다.

---

## 운영체제 안내 — `Mac Native` 참조 원본 및 `Windows` 사용자 활용법

- **참조 코드 기준 환경** (`Mac Native`): 이 영역 `01~06`번 폴더 안의 `.swift` 참조 원본은 웹 브라우저나 외부 런타임 설치 없이 맥북과 아이맥에서 곧바로 동작하는 **순수 `macOS Native` 애플리케이션** (`SwiftUI`, `AppKit`, 내장 `SQLite3`, `zlib`) 기준으로 작성되어 있습니다.
- **윈도우 사역자 활용법** (`Windows 10`, `Windows 11`): 테이블 스키마(`SQLite`), 가정 심방 전파 쿼리, 비공개 가림막, 돌봄 우선순위 점수식, 소그룹 만남 키트 4파트 문항, 5시트 엑셀(`OpenXML`) 규격은 운영체제와 무관한 표준 설계입니다. 윈도우 PC를 쓰시는 분은 아래 **윈도우 사용자용 지시문**을 복사해 넣으면 AI가 동일한 기능을 윈도우용 데스크톱 앱(`Electron`, `Tauri`)이나 로컬 웹앱(`Node.js`, `Python`)으로 자동 변환해 만들어 줍니다.

---

## 통째 구축 vs 단일 기능 발췌 안내

- **맥 사역자** (`macOS`) — `Mac Native` 교적부 앱 통째 구축:

```text
AGENTS.md와 05-pastoral-directory/ 안의 01~06번 폴더를 순서대로 읽고 외부 서버 전송 없이 내 맥(macOS)에서만 동작하는 순수 SwiftUI 오프라인 성도 교적부 및 심방 관리 앱을 만들어 주세요. 가상 예시 성도나 임의 전화번호는 단 1건도 넣지 말고 성도 0명 빈 상태로 시작하게 해 주세요.
```

- **윈도우 사역자** (`Windows`) — 윈도우용 오프라인 교적부 앱으로 자동 변환 구축:

```text
나는 윈도우(Windows) PC를 사용합니다. AGENTS.md와 05-pastoral-directory/ 안의 01~06번 폴더를 순서대로 읽고 참조 코드(Mac Native Swift)에 정의된 SQLite 스키마, 세대 심방 전파, 비공개 가림막, 돌봄 우선순위, 만남 키트, 5시트 엑셀 추출 기능을 윈도우에서 바로 실행되는 오프라인 앱(Electron, Tauri 또는 로컬 웹앱)으로 변환해 만들어 주세요. 가상 예시 성도나 임의 전화번호는 단 1건도 넣지 말고 성도 0명 빈 상태로 시작하게 해 주세요.
```

- **기존 교적 프로그램이나 부서 관리 시트에 특정 기능 하나만 추가하고 싶을 때**: 아래 표에서 필요한 번호 폴더 오른쪽의 **`복사 파일 열기`** 하나만 눌러 복사해 붙여넣고 본인 운영체제(`맥` 또는 `윈도우`)만 함께 알려 주십시오.

---

## 6개 목양 및 교적 관리 모듈 선택 안내

| 번호 | 기능 폴더 | 언제 이 폴더 하나만 골라 쓰는가 | 핵심 기술 및 안전 장치 | 원클릭 복사 파일 |
|---|---|---|---|---|
| `01` | [`01-household-and-department-registry/`](01-household-and-department-registry/README.md) | 자유 입력 오타 없이 부서와 교구 선택지를 직접 관리하고 기존 성도 세대 편입 및 가족 호칭을 정규화할 때 | `SQLite3 WAL` 외래키 강제, 부서 삭제 시 인원 재배정, 세대 역검색 및 분리 시 호칭 복원, 로컬 권한 잠금 | [**복사 파일 열기**](01-household-and-department-registry/copy-to-ai.md) |
| `02` | [`02-household-visitation-and-confidential-shield/`](02-household-visitation-and-confidential-shield/README.md) | 가정 심방 1건 기록으로 세대원 전체 심방일을 갱신하고 봉사자 동석 시 비공개 상담 메모를 즉시 가릴 때 | 세대 단위 심방 전파 쿼리, 연월 및 유형별 마스터-디테일 분할 열람, 화면 및 인쇄와 추출 통합 가림막 | [**복사 파일 열기**](02-household-visitation-and-confidential-shield/copy-to-ai.md) |
| `03` | [`03-care-priority-queue-and-birthday-radar/`](03-care-priority-queue-and-birthday-radar/README.md) | 6개월 이상 심방이 누락된 출석 성도나 후속 심방 예정자, 새가족, 이달의 생일자를 놓치지 않고 챙길 때 | 가중치 기반 돌봄 우선순위 점수 엔진, 이명 성도 자동 제외, 양력 월별 생일 정렬 레이더 | [**복사 파일 열기**](03-care-priority-queue-and-birthday-radar/copy-to-ai.md) |
| `04` | [`04-youth-small-group-meeting-kit/`](04-youth-small-group-meeting-kit/README.md) | 중고등부와 청년부의 학기 초 자기소개, 나 사용법, 간단 `MBTI`, 밸런스 게임을 교적 카드에 통합할 때 | 부서별 활성화 스위치, 하위 호환 `JSON` 코덱, 기본 교적 연락처 동기화 및 기도수첩 자동 연동 | [**복사 파일 열기**](04-youth-small-group-meeting-kit/copy-to-ai.md) |
| `05` | [`05-zero-dependency-xlsx-and-json-backup/`](05-zero-dependency-xlsx-and-json-backup/README.md) | 외부 라이브러리 설치 없이 한글 열 너비가 맞춰진 5시트 엑셀(`.xlsx`) 추출과 전체 `JSON` 백업을 구현할 때 | `PKZIP` 및 `OpenXML` 생성기, 엑셀 수식 실행(`Formula Injection`) 방어, 원자적 복원 트랜잭션 | [**복사 파일 열기**](05-zero-dependency-xlsx-and-json-backup/copy-to-ai.md) |
| `06` | [`06-large-congregation-ux-and-theme-print/`](06-large-congregation-ux-and-theme-print/README.md) | 수백 명 규모 교적을 분할 및 표 보기로 빠르게 탐색하고 검색형 선택기와 다크 모드 인쇄 보호를 적용할 때 | `O(1)` 해시 색인, 미심방 최우선 7종 정렬, 검색형 팝오버 선택기, 테마 전환 및 흰 종이 인쇄 격리 | [**복사 파일 열기**](06-large-congregation-ux-and-theme-print/copy-to-ai.md) |
