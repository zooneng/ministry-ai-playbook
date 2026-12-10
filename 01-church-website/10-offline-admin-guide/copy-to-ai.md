# 원클릭 AI 학습 통합본 — 유료 API 없는 오프라인 관리자 안내 도우미 및 인수인계 매뉴얼

> **Created**: 2026-12-01 15:24 KST  
> **Last updated**: 2026-12-11 01:20 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

## 10초 복사 안내 (홈페이지, 교적부, 사역 도구 설계도)

1. 바로 아래 회색 상자 **오른쪽 위의 네모 두 개 모양 복사 아이콘**을 한 번 누르십시오 (스마트폰과 PC 모두 상자 오른쪽 위에 복사 버튼이 나타납니다).
2. **무료 AI 제작 도구 사용자** (`Cursor`, `Antigravity`, `Claude Code`): 채팅창에 그대로 붙여넣으면 내 컴퓨터(맥 또는 윈도우)에 실제 작동하는 앱이나 홈페이지 파일로 만들어 줍니다.
3. **일반 웹 채팅 사용자** (`ChatGPT`, `Claude`, `Gemini` 웹사이트): 그냥 붙여넣으면 코드 글자만 출력될 수 있으니 붙여넣은 맨 끝에 **"코드만 보여 주지 말고 화면 미리보기로 바로 띄워 줘"** (`Canvas` 또는 `Artifacts`)라고 한 줄을 덧붙여 주십시오.

~~~~~text
[AI 전달용 시작 지시문]
아래에 포함된 [구현 명세서], [참조 원본 코드 및 규칙], [완료 점검표]를 모두 숙지한 뒤 우리 교회와 사역 환경에 맞게 적용해 주십시오.
1. 코드를 작성하거나 원고를 생성하기 전에 먼저 '사전 확인 질문' 항목을 저에게 한국어로 쉽게 물어봐 주십시오. 참조 코드가 macOS Native(Swift 등)인데 제가 윈도우(Windows) PC를 쓴다고 답하면 동일한 데이터베이스 설계와 보안 규칙을 윈도우 호환 기술(Electron, Tauri, 로컬 웹앱 등)로 자동 변환해 구현해 주십시오.
2. 제가 직접 알려 드리지 않은 교회 연혁, 연락처, 계좌번호, 성도 실명, 설교자 1인칭 개인 경험담은 절대 추측으로 지어내지 말고 빈칸 표시로 남겨 주십시오. 교적부나 홈페이지 예시를 만들 때도 가상의 인물 실명이나 실제로 전화를 걸 수 있는 임의 숫자 전화번호(010-XXXX-XXXX 등)는 단 1건도 넣지 말고 성도 0명 빈 상태 또는 010-****-**** 입력란으로 두십시오.
3. [필수 핵심] 보안 및 검증 장치는 임의로 생략하지 말고 모두 반영하며 작업이 끝나면 마지막 '완료 점검표' 5문항을 스스로 대조해 결과를 보고해 주십시오.

====================================================================
[구현 명세서]
====================================================================

## 1. 사전 확인 질문 (코드 작성 전 사역자에게 먼저 질문할 것)

1. **관리자 화면 탭 구성**: 현재 프로젝트의 `/admin`에 어떤 메뉴 탭들이 있는지 확인해 도우미의 바로가기 버튼이 실제 탭 키와 정확히 연결되게 맞추십시오.
2. **주간 필수 루틴 확인**: 매주 토요일이나 주일에 담당자가 반복하는 핵심 업무 2~3가지(예: 주보 파일 등록, 설교 영상 동기화, 온라인 새가족 문의 확인)를 확인하십시오.

---

## 2. `[필수 핵심]` 무과금 한국어 검색 도우미 설계 규칙

1. **외부 유료 LLM API 의존성 배제**:
   - 운영 안내 도우미에 `OPENAI_API_KEY` 같은 유료 외부 키를 쓰지 마십시오. 정형화된 `AdminGuideEntry` 배열과 한국어 키워드 가중치 점수 계산기(`searchOfflineAdminGuide`)로 구성해 영구 무료로 `0ms` 만에 응답하게 만듭니다.
2. **빈 검색창 추천 질문 칩 및 즉시 이동 버튼**:
   - 검색어를 입력하기 전에도 가장 자주 묻는 4~6개 질문 칩(`매주 꼭 할 일`, `한글 주보 올리기`, `유튜브 설교 연동`, `예약 팝업`, `백업 받기`)을 바로 클릭할 수 있게 보여 줍니다.
   - 모든 답변 카드 하단에 해당 관리 화면으로 즉시 전환하는 바로가기 버튼(`targetTab`)과 실제 성도 공개 화면 미리보기 링크(`publicHref`)를 배치합니다.
3. **소스 코드 내 실제 비밀번호 기재 절대 금지**:
   - 안내 문구에는 비밀번호를 어디서 변경하는지 경로(`Vercel 환경변수 설정창`)와 교회 공용 계정 원칙만 적고 실제 비밀번호나 개인 연락처는 절대 코드에 적지 마십시오.

---

## 3. `[선택 확장]` 후임자용 인쇄 매뉴얼 (`docs/HANDOVER.md`)

- ① 주간 5분 운영 순서, ② 도메인, `GitHub`, `Supabase`, `Vercel` 공용 계정 소유 표(비밀번호는 종이에 수기로 적도록 공란 처리), ③ 분기별 백업 안내를 담은 2쪽 분량 `docs/HANDOVER.md` 양식을 함께 생성합니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/offline-admin-assistant.ts`

```ts
export interface AdminGuideEntry {
  readonly id: string;
  readonly question: string;
  readonly keywords: readonly string[];
  readonly summary: string;
  readonly steps: readonly string[];
  readonly targetTab: string;
  readonly targetLabel: string;
  readonly publicHref?: string;
}

export const STARTER_ADMIN_KNOWLEDGE_BASE: readonly AdminGuideEntry[] = [
  {
    id: "kb-weekly-routine",
    question: "매주 주일마다 관리자가 꼭 해야 하는 일은 무엇인가요?",
    keywords: ["매주", "주일", "루틴", "인수인계", "후임", "처음", "할일", "순서"],
    summary:
      "매주 토요일이나 주일 오후에 아래 3가지만 처리하시면 홈페이지가 항상 최신 상태로 유지됩니다.",
    steps: [
      "1단계 [주보 안내]: 한글(.hwp, .hwpx) 주보 파일을 올려 예배 순서와 교회 소식을 등록합니다.",
      "2단계 [설교 영상]: 유튜브 채널 최신 설교 불러오기를 눌러 주일 설교 영상을 반영합니다.",
      "3단계 [새가족 및 문의함]: 온라인 문의 접수 건을 확인하고 처리 상태를 표시합니다.",
    ],
    targetTab: "bulletin",
    targetLabel: "1단계 주보 관리 열기",
  },
  {
    id: "kb-bulletin",
    question: "주보 한글(.hwp, .hwpx) 파일은 어디서 올리고 오탈자는 어떻게 확인하나요?",
    keywords: ["주보", "오탈자", "오타", "미리보기", "hwp", "hwpx", "한글", "예배순서"],
    summary:
      "[주보 안내] 탭에서 한글 파일을 선택하면 게시 전에 권호 중복과 오탈자를 먼저 점검할 수 있습니다.",
    steps: [
      "[주보 안내] 화면 상단의 파일 선택 버튼으로 이번 주 주보 파일을 고릅니다.",
      "추출된 예배 순서, 교회 소식, 교회 일정을 미리보기로 확인합니다.",
      "[홈페이지에 주보 게시하기]를 누르면 모바일 카드 형태로 즉시 반영됩니다.",
    ],
    targetTab: "bulletin",
    targetLabel: "주보 안내 관리 열기",
    publicHref: "/news/bulletin",
  },
  {
    id: "kb-popups",
    question: "부흥회나 절기 안내 포스터 팝업은 어떻게 예약하나요?",
    keywords: ["팝업", "포스터", "부흥회", "특새", "공지창", "예약", "종료일"],
    summary:
      "[팝업 공지] 탭에서 포스터 사진과 종료일을 지정하면 행사가 끝난 다음 날 한국 시각 기준으로 자동 종료됩니다.",
    steps: [
      "[팝업 공지] 탭에서 새 팝업을 추가하고 포스터 이미지나 안내 문구를 입력합니다.",
      "[이번 주일까지] 버튼을 누르거나 원하는 종료 날짜를 선택한 뒤 저장합니다.",
    ],
    targetTab: "popups",
    targetLabel: "팝업 공지 관리 열기",
    publicHref: "/",
  },
  {
    id: "kb-backup",
    question: "실수에 대비해 홈페이지 전체 데이터를 백업할 수 있나요?",
    keywords: ["백업", "복원", "저장", "json", "초기화", "안전"],
    summary:
      "[데이터 백업 및 복원] 탭에서 전체 게시글과 설정을 JSON 파일 하나로 내려받아 보관할 수 있습니다.",
    steps: [
      "[데이터 백업 및 복원] 탭에서 백업 파일 내려받기 버튼을 눌러 행정 PC에 보관합니다.",
      "복구가 필요할 때 보관해 둔 JSON 파일을 선택하면 이전 상태로 복원됩니다.",
    ],
    targetTab: "backup",
    targetLabel: "데이터 백업 열기",
  },
];

export function searchOfflineAdminGuide(
  query: string,
  entries: readonly AdminGuideEntry[] = STARTER_ADMIN_KNOWLEDGE_BASE
): readonly AdminGuideEntry[] {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return entries.slice(0, 4);

  const tokens = cleaned.split(/\s+/).filter((t) => t.length > 0);
  const scored = entries
    .map((entry) => {
      let score = 0;
      const lowerQuestion = entry.question.toLowerCase();
      const lowerSummary = entry.summary.toLowerCase();
      const compactKeywords = entry.keywords.map((k) => k.toLowerCase());

      for (const token of tokens) {
        for (const kw of compactKeywords) {
          if (kw === token) score += 5;
          else if (kw.includes(token) || token.includes(kw)) score += 3;
        }
        if (lowerQuestion.includes(token)) score += 2;
        if (lowerSummary.includes(token)) score += 1;
      }
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((item) => item.entry);
}
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
오프라인 운영 도우미 및 인수인계 문서를 아래 5가지 기준으로 점검해 주세요.
1) 외부 유료 AI API 키(OPENAI_API_KEY 등)가 전혀 없는 상태에서도 관리자 안내 검색과 추천 질문 칩이 즉시 응답하는가?
2) 검색 결과 카드에 표시되는 '관리 탭 열기' 버튼을 누르면 실제로 존재하는 관리자 탭으로 정확히 이동하는가?
3) 안내 문구와 인수인계 문서(docs/HANDOVER.md) 안에 실제 비밀번호, 개인 이메일, 민감한 계정 정보가 평문으로 노출되지 않았는가?
4) 성도용 예배 시간 및 오시는 길 안내봇을 함께 켠 경우 하드코딩된 시간표가 아니라 관리자 설정의 최신 예배 시간표를 동적으로 읽어 오는가?
5) 비전공자 후임 교역자가 코드 수정 없이 주간 3대 업무(주보, 설교, 문의함)를 따라 할 수 있도록 안내 순서가 실제 화면 버튼 이름과 일치하는가?
```
~~~~~
