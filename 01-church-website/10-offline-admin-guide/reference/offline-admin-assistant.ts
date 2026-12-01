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
