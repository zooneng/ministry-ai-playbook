# 사역자용 AI 기능 플레이북 — Ministry AI Playbook

> **Created**: 2026-11-29 23:46 KST  
> **Last updated**: 2026-12-02 11:12 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.5.0  

목회자, 신학생, 교육 부서 사역자, 교회 미디어 봉사자가 각자 사용하는 AI (`ChatGPT`, `Claude`, `Gemini`, `Antigravity`, `Claude Code`, `Cursor`, `Codex`)에 **필요한 사역 기능 하나만 골라 학습시키고 우리 교회와 부서 환경에 맞게 바로 적용할 수 있도록** 정리한 독립형 공개 설계 도서관입니다.

모든 폴더는 **`사역 목적 1건 = 필수 보안과 예외 처리가 완결된 독립 패키지 1개`** 기준으로 구성했습니다. 설교 본문연구, 가짜 1인칭 예화 차단, 주보 칼럼 번역투 교정처럼 코딩 없이 오늘 당장 채팅창에 붙여 쓸 수 있는 목회 모듈(`02`, `04`번 영역)부터, 교회 홈페이지, 오프라인 교적부, 사역 도구에 필요한 기능만 핀셋처럼 이식하는 개발 모듈(`01`, `03`, `05`번 영역)까지 외부 의존성 없는 **5대 영역 32개 모듈**을 수록했습니다.

---

## 1. 비개발자도 10초 만에 따라 하는 AI 학습 방법

### 방법 A — 웹 채팅 AI 사용자 (`ChatGPT`, `Claude`, `Gemini` 웹사이트)

파일 여러 개를 일일이 내려받을 필요가 없습니다.

1. 아래 표에서 원하는 기능 폴더로 들어갑니다.
2. 폴더 안의 **`copy-to-ai.md`** 파일 하나만 클릭해 엽니다.
3. `GitHub` 화면 오른쪽 위의 **복사 아이콘** (`Copy raw file`)을 한 번 누른 뒤 내 AI 채팅창이나 프로젝트 지침창에 그대로 붙여넣고 엔터를 누릅니다. `copy-to-ai.md` 파일 하나 안에 사전 질문, 설계 규칙, 참조 코드, 보안 점검표가 모두 합쳐져 있습니다.

### 방법 B — AI 코딩 도구 사용자 (`Antigravity`, `Claude Code`, `Cursor`, `Codex`)

이 저장소를 내 컴퓨터에 복제한 뒤 상황에 맞게 필요한 기능 폴더 경로만 지정해 지시하십시오.

- **운영 중인 프로젝트에 특정 기능 하나만 골라 이식할 때**:

```text
AGENTS.md와 01-church-website/04-korean-hwp-bulletin-parser/ 폴더를 읽고 현재 내 프로젝트에 한글(.hwp, .hwpx) 주보 자동 추출 기능을 이식해 주세요.
```

- **아무것도 없는 빈 상태에서 교회 홈페이지를 처음 세울 때**:

```text
빈 Next.js 프로젝트를 새로 만든 뒤 AGENTS.md와 01-church-website/01-dual-mode-cloud-store/ 폴더를 읽고 로컬 JSON과 Supabase가 연동되는 기본 홈페이지 뼈대부터 세워 주세요.
```

- **외부 서버 전송 없는 오프라인 성도 교적부 앱을 통째로 만들 때** (`Mac Native` 및 `Windows` 맞춤 지시):
  - **맥 사용자** (`macOS`) — 참조 코드(`SwiftUI` `Mac Native`) 그대로 네이티브 맥 앱 생성:

```text
AGENTS.md와 05-pastoral-directory/ 안의 01~06번 폴더를 순서대로 읽고 내 맥(macOS) 로컬 SQLite에서만 안전하게 동작하는 네이티브 SwiftUI 성도 교적부 및 심방 관리 앱을 만들어 주세요. 가상 예시 성도나 임의 전화번호는 단 1건도 넣지 말고 성도 0명 빈 상태로 시작하게 해 주세요.
```

  - **윈도우 사용자** (`Windows`) — 동일한 DB 설계와 보안 규칙을 윈도우용 앱으로 AI 자동 변환:

```text
나는 윈도우(Windows) PC를 사용합니다. AGENTS.md와 05-pastoral-directory/ 안의 01~06번 폴더를 순서대로 읽고 참조 코드(macOS Swift)에 담긴 SQLite 테이블 설계, 비공개 가림막, 돌봄 우선순위, 5시트 엑셀 추출 규칙을 윈도우 환경에서 바로 실행되는 데스크톱 앱(Electron 또는 Tauri, 로컬 웹앱)으로 변환해 만들어 주세요. 가상 예시 성도나 임의 전화번호는 단 1건도 넣지 말고 성도 0명 빈 상태로 시작하게 해 주세요.
```

### 운영체제 (`Windows`, `macOS`) 호환 한눈에 보기

- **`Windows`와 `macOS` 모두 즉시 호환**: **영역 01** (교회 홈페이지 `10`개), **영역 02** (설교 및 양육 프롬프트 `7`개), **영역 04** (AI 거버넌스 `5`개), **영역 03**의 유인물 편집기 및 `SQLite` 스터디 허브(`01`, `02`, `04`번 — 단 `03-01` 중 애플 `Pages` 내보내기만 맥 전용).
- **`Mac Native` 참조 원본 수록** (`Windows` 사용 시 AI에게 변환 지시): **영역 05** (오프라인 교적부 앱 `6`개 모듈 전체가 `SwiftUI` 및 `AppKit` 기반 맥 네이티브 코드로 작성됨) 및 **영역 03-03** (`macOS`용 `Logos` 성경 앱 브리지). 데이터베이스 구조와 업무 규칙은 운영체제와 무관하므로 윈도우 사용자는 AI에게 *"윈도우용으로 변환해 줘"* 한 문장만 덧붙이면 동일하게 구현됩니다.

---

## 2. 전체 카탈로그 (`5대 기능 영역`, `32`개 완결 모듈)

### 영역 02 — 설교 연구 및 부서별 양육 문서 파이프라인 ([`02-sermon-and-study/`](02-sermon-and-study/README.md))
*코딩 지식이 전혀 없어도 모든 목회자가 매주 `ChatGPT`, `Claude`에 바로 붙여 쓰는 말씀 사역 모듈입니다.*

| 번호 | 기능 폴더 | 언제 이 폴더 하나를 골라 쓰는가 |
|---|---|---|
| `01` | [`01-audience-neutral-exegesis/`](02-sermon-and-study/01-audience-neutral-exegesis/README.md) | 설교 대지를 성급히 짜기 전에 원문 직역과 문맥 사역, 학파별 해석 비교, 개인 묵상 질문이 담긴 깊이 있는 **본문연구노트**를 뽑고 싶을 때 |
| `02` | [`02-two-pass-pastoral-integrity/`](02-sermon-and-study/02-two-pass-pastoral-integrity/README.md) | AI가 목회자의 **가짜 1인칭 경험담**을 지어내지 못하게 막고 1차 연구 초안 위에 내 실제 묵상을 입히는 2단계 설교 준비를 할 때 |
| `03` | [`03-two-horizon-genre-calibration/`](02-sermon-and-study/03-two-horizon-genre-calibration/README.md) | 매주 *"이번 주 ~합시다"*라는 똑같은 도덕적 숙제 결론에서 벗어나 본문 장르와 회중 상태에 맞는 복음적 결론(`R1~R4`)을 맺고 싶을 때 |
| `04` | [`04-youth-narrative-sermon-pack/`](02-sermon-and-study/04-youth-narrative-sermon-pack/README.md) | 중고등부 및 교회학교 15분 원포인트 내러티브 **설교안, 교사용 코칭이 포함된 4쪽 공과, 12장 설교슬라이드**를 한 흐름으로 만들 때 |
| `05` | [`05-young-adult-sharing-pack/`](02-sermon-and-study/05-young-adult-sharing-pack/README.md) | 대학생과 직장인 청년부를 위한 **15~20분 현장나눔지, 스터디 바이블형 심화 나눔지, 리더 강의안 및 조장 카톡 가이드**를 구성할 때 |
| `06` | [`06-korean-ministry-prose-linter/`](02-sermon-and-study/06-korean-ministry-prose-linter/README.md) | 설교문, 주보 목회 칼럼, 교회 공지문에서 **AI 특유의 번역투 조사, 이중 피동, 상투적 요약어**를 깔끔한 자연 한국어로 다듬고 싶을 때 |
| `07` | [`07-pre-pulpit-adversarial-critic/`](02-sermon-and-study/07-pre-pulpit-adversarial-critic/README.md) | 토요일 밤 다 쓴 설교문이나 나눔지를 **새 채팅창**에 넣고 원고 개작 없이 장절 오기, 허구 예화, 논리 비약, 초신자 용어 장벽만 점검받을 때 |

### 영역 04 — 사역자용 AI 기본 거버넌스 및 파일 분류 체계 ([`04-ai-governance/`](04-ai-governance/README.md))
*내 AI의 기본 지침창(`Custom Instructions`, `CLAUDE.md`, `GEMINI.md`)에 넣어 두면 평생 환각과 작업 유실을 막아 주는 기초 규칙입니다.*

| 번호 | 기능 폴더 | 언제 이 폴더 하나를 골라 쓰는가 |
|---|---|---|
| `01` | [`01-zero-hallucination-instinct/`](04-ai-governance/01-zero-hallucination-instinct/README.md) | AI가 존재하지 않는 주석 쪽수(`p. X`), 가짜 학자 인용문, 확인 안 된 교회 연혁을 그럴듯하게 지어내는 환각을 원천 차단할 때 |
| `02` | [`02-autonomous-decision-and-safety-stops/`](04-ai-governance/02-autonomous-decision-and-safety-stops/README.md) | 사소한 선택마다 되묻는 피로감은 없애고 파일 삭제나 외부 공개 같은 위험한 작업 직전에만 정확히 멈추게 할 때 |
| `03` | [`03-session-record-harness/`](04-ai-governance/03-session-record-harness/README.md) | 비개발자 사역자가 며칠에 걸쳐 긴 프로젝트를 만들 때 새 채팅창을 열어도 이전 계획과 결정 사항을 잃어버리지 않게 할 때 |
| `04` | [`04-ministry-folder-taxonomy/`](04-ai-governance/04-ministry-folder-taxonomy/README.md) | 수년 치 설교문과 교회 행정 양식, 신학 도서 PDF, 디자인 에셋을 `iCloud Drive`나 구글 드라이브에 2자리 번호 체계로 깔끔히 정리할 때 |
| `05` | [`05-pulpit-voice-and-meditation-vault/`](04-ai-governance/05-pulpit-voice-and-meditation-vault/README.md) | 과거 자작 설교문에서 **내 고유 말투**를 추출하고 심방 및 성도 실명 유출을 막으며 개인 독서와 묵상 노트를 축적할 때 |

### 영역 01 — 월 고정비 `0원` 교회 홈페이지 기능 모듈 ([`01-church-website/`](01-church-website/README.md))
*유료 웹빌더 구독료 없이 운영하는 교회 홈페이지(`Next.js 16`, `Supabase`, `Vercel` 기준)의 10대 핵심 기능을 개별 이식 단위로 담았습니다.*

| 번호 | 기능 폴더 | 언제 이 폴더 하나를 골라 쓰는가 |
|---|---|---|
| `01` | [`01-dual-mode-cloud-store/`](01-church-website/01-dual-mode-cloud-store/README.md) | 클라우드 가입 전 내 컴퓨터 `JSON` 파일로 1분 만에 사이트를 띄우고 배포 후 `Supabase` 무료 용량 한도를 실시간 감시할 때 |
| `02` | [`02-two-tier-admin-permissions/`](01-church-website/02-two-tier-admin-permissions/README.md) | 전체 관리자와 사진 업로드 봉사자 비밀번호를 분리해 공지 삭제 사고 없이 앨범 등록 권한만 안전하게 나눌 때 |
| `03` | [`03-senior-friendly-admin-ux/`](01-church-website/03-senior-friendly-admin-ux/README.md) | 50~60대 목회자와 봉사자를 위해 클릭 버튼 옆 저장 확인 풍선, 한글 자판 안내와 큰 글씨 모드, 무이모지 화면을 적용할 때 |
| `04` | [`04-korean-hwp-bulletin-parser/`](01-church-website/04-korean-hwp-bulletin-parser/README.md) | 매주 작성하는 한글(`.hwp`, `.hwpx`) 주보 파일을 그대로 올려 예배 순서, 소식, 일정을 자동 추출하고 팝업까지 연동할 때 |
| `05` | [`05-iphone-heic-presigned-upload/`](01-church-website/05-iphone-heic-presigned-upload/README.md) | 아이폰 `.heic` 사진을 브라우저에서 자동 변환하고 최대 `50 MB` 동영상을 서버 제한 없이 업로드하며 위변조 파일을 차단할 때 |
| `06` | [`06-keyless-youtube-sermon-sync/`](01-church-website/06-keyless-youtube-sermon-sync/README.md) | 복잡한 구글 API 키 발급 없이 교회 유튜브 `@채널주소`만으로 찬양대를 제외한 설교 영상만 자동 분류해 가져올 때 |
| `07` | [`07-scheduled-popups/`](01-church-website/07-scheduled-popups/README.md) | 부흥회나 절기 포스터를 한국 시각 자정 기준으로 자동 만료시키고 모바일 화면을 가리지 않는 단일 카드 팝업으로 띄울 때 |
| `08` | [`08-hero-and-kakao-opengraph/`](01-church-website/08-hero-and-kakao-opengraph/README.md) | 본당 배경 사진과 카카오톡 링크 공유 대표 이미지를 마우스로 교체하고 언제든 기본 사진으로 1클릭 복원할 때 |
| `09` | [`09-dynamic-custom-boards/`](01-church-website/09-dynamic-custom-boards/README.md) | 코딩 없이 선교부나 학사관 같은 새 게시판을 열고 잘못 올린 글을 첨부파일째 다른 게시판으로 옮기며 `JSON` 백업을 받을 때 |
| `10` | [`10-offline-admin-guide/`](01-church-website/10-offline-admin-guide/README.md) | 유료 챗봇 API 비용 없이 관리자 화면 안에 한국어 업무 검색 도우미와 인수인계 매뉴얼을 내장할 때 |

### 영역 05 — 오프라인 성도 교적부 및 심방 돌봄 앱 ([`05-pastoral-directory/`](05-pastoral-directory/README.md)) — `Mac Native` 원본 (`Windows` 변환 지원)
*참조 코드는 **macOS Native** (`SwiftUI`, `AppKit`, 내장 `SQLite3`) 전용으로 작성되어 맥에서 즉시 빌드되며 **윈도우 사역자** (`Windows`)도 AI에 변환 지시를 내려 동일한 로컬 교적부 앱으로 구축할 수 있는 6대 핵심 모듈입니다.*

| 번호 | 기능 폴더 | 언제 이 폴더 하나를 골라 쓰는가 |
|---|---|---|
| `01` | [`01-household-and-department-registry/`](05-pastoral-directory/01-household-and-department-registry/README.md) | 자유 입력 오타 없이 부서와 교구 선택지를 직접 관리하고 부서 개편 재배정, 기존 성도 세대 편입, 세대 주소 상속을 적용할 때 |
| `02` | [`02-household-visitation-and-confidential-shield/`](05-pastoral-directory/02-household-visitation-and-confidential-shield/README.md) | 가정 심방 1건 기록으로 세대원 전체 심방일을 갱신하고 마스터-디테일 열람 및 비공개 상담 가림막을 적용할 때 |
| `03` | [`03-care-priority-queue-and-birthday-radar/`](05-pastoral-directory/03-care-priority-queue-and-birthday-radar/README.md) | 6개월 이상 심방이 누락된 출석 성도, 후속 심방 예정자, 새가족 우선순위 명단과 이달의 생일자를 현황판에 자동 산출할 때 |
| `04` | [`04-youth-small-group-meeting-kit/`](05-pastoral-directory/04-youth-small-group-meeting-kit/README.md) | 중고등부와 청년부의 학기 초 자기소개, 나 사용법, 간단 `MBTI`, 밸런스 게임을 교적 카드와 중보기도 수첩에 연동할 때 |
| `05` | [`05-zero-dependency-xlsx-and-json-backup/`](05-pastoral-directory/05-zero-dependency-xlsx-and-json-backup/README.md) | 외부 라이브러리 없이 한글 열 너비가 맞춰진 5시트 엑셀(`.xlsx`) 추출과 수식 인젝션 방어, 전체 `JSON` 백업 복원을 구현할 때 |
| `06` | [`06-large-congregation-ux-and-theme-print/`](05-pastoral-directory/06-large-congregation-ux-and-theme-print/README.md) | 수백 명 규모 교적의 분할 및 전체 표 보기 전환, 검색형 선택기, 라이트 및 다크 모드 전환(`Cmd+Shift+T`)과 인쇄 보호를 적용할 때 |

### 영역 03 — 사역 문서 조판 및 로컬 성경 연구 도구 연동 ([`03-ministry-tools/`](03-ministry-tools/README.md))
*반복적인 유인물 편집 노동을 줄이고 데스크톱 성경 연구 프로그램을 AI와 안전하게 연결하는 도구 설계도입니다.*

| 번호 | 기능 폴더 | 언제 이 폴더 하나를 골라 쓰는가 |
|---|---|---|
| `01` | [`01-five-format-handout-editor/`](03-ministry-tools/01-five-format-handout-editor/README.md) | 사역 유인물 하나를 작성해 `PDF`, 한글 `HWPX`, 워드 `DOCX`, 애플 `Pages`, `Markdown` 5종 포맷으로 동시 변환할 때 |
| `02` | [`02-sunday-morning-editable-html/`](03-ministry-tools/02-sunday-morning-editable-html/README.md) | 주일 아침 인쇄 직전 오타를 발견했을 때 AI를 다시 돌리지 않고 브라우저에서 10초 만에 글자를 클릭해 고치고 인쇄할 때 |
| `03` | [`03-logos-bible-mcp-bridge/`](03-ministry-tools/03-logos-bible-mcp-bridge/README.md) | macOS용 `Logos` 성경 소프트웨어를 읽기 전용 `MCP`로 연결해 클립보드 훼손 없이 원문과 주석 범위, 원어 사전을 조회할 때 |
| `04` | [`04-cloud-safe-sqlite-study-hub/`](03-ministry-tools/04-cloud-safe-sqlite-study-hub/README.md) | 대용량 성경이나 예화 `SQLite` 색인을 `iCloud Drive` 동기화 잠금 충돌 없이 쓰면서 개인 메모를 `.jsonl`로 안전 백업할 때 |

---

## 3. 각 기능 폴더 안의 5종 구성 파일 안내

- **`copy-to-ai.md`** (**웹 채팅 AI 전용 원클릭 통합본**): `ChatGPT`, `Claude` 웹 사용자가 이 파일 하나만 복사해 붙여넣으면 명세서, 참조 코드, 점검표가 한 번에 전달됩니다.
- **`README.md`**: 사역 현장에서 겪는 문제와 해결 원리를 사람 눈높이로 설명한 안내서입니다.
- **`ai-blueprint.md`**: 코딩 에이전트가 읽는 상세 설계서로 사전 확인 질문, `[필수 핵심]`, `[선택 확장]`, 현장 시행착오 주의사항을 담습니다.
- **`reference/`**: 단일 교회 고유 이름을 모두 걷어낸 완결형 `SQL`, `TypeScript`, `Python`, `Swift`, 프롬프트 참조 원본입니다.
- **`checklist.md`**: 적용을 마친 뒤 비개발자 사역자가 AI에게 최종 검증을 지시할 때 쓰는 5문항 점검표입니다.
