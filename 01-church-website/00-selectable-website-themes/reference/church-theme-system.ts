/**
 * church-theme-system.ts
 * 목회자가 교회 성격과 회중 연령대에 맞춰 번호(1~5번) 하나로 선택해 적용하는
 * 5대 한국 교회 홈페이지 디자인 토큰 및 레이아웃 아키텍처 프리셋
 */

export type ChurchThemeId =
  | "01-warm-heritage"
  | "02-minimal-onepage"
  | "03-urban-worship"
  | "04-scripture-classic"
  | "05-community-bento";

export type HeroLayoutVariant =
  | "split-welcome-card"
  | "centered-minimal-invitation"
  | "dark-stage-sermon-cinema"
  | "editorial-serif-verse-lead"
  | "asymmetric-bento-portal";

export interface ChurchThemePreset {
  readonly id: ChurchThemeId;
  readonly numberLabel: string;
  readonly koreanTitle: string;
  readonly recommendedFor: string;
  readonly heroLayout: HeroLayoutVariant;
  readonly baseFontSizePx: number;
  readonly cssVariables: Readonly<Record<string, string>>;
  readonly sectionOrder: readonly string[];
}

export const CHURCH_THEME_PRESETS: Readonly<Record<ChurchThemeId, ChurchThemePreset>> = {
  "01-warm-heritage": {
    id: "01-warm-heritage",
    numberLabel: "양식 1번",
    koreanTitle: "따뜻한 전통과 온 세대 가족형",
    recommendedFor: "어르신부터 젊은 부부까지 온 세대가 함께 모이는 일반 지역 교회 표준",
    heroLayout: "split-welcome-card",
    baseFontSizePx: 17,
    cssVariables: {
      "--church-bg": "#FAF8F4",
      "--church-surface": "#FFFFFF",
      "--church-surface-muted": "#F2EFE9",
      "--church-text": "#1C2421",
      "--church-text-muted": "#52605A",
      "--church-primary": "#234E3E",
      "--church-primary-contrast": "#FFFFFF",
      "--church-accent": "#B45309",
      "--church-border": "#E4DFD5",
      "--church-radius-lg": "16px",
      "--church-font-heading": "'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
      "--church-font-body": "'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
    },
    sectionOrder: [
      "sticky-clear-header",
      "split-hero-with-sunday-schedule",
      "newcomer-three-promise-banner",
      "latest-sermon-and-hwp-bulletin-pair",
      "generation-departments-cards",
      "directions-and-parking-footer",
    ],
  },

  "02-minimal-onepage": {
    id: "02-minimal-onepage",
    numberLabel: "양식 2번",
    koreanTitle: "담백한 개척교회 및 소공동체 원페이지형",
    recommendedFor: "게시판 글이나 행사 사진이 아직 많지 않아도 빈 공간 없이 단정하고 진솔하게 채워지는 개척교회와 상가교회",
    heroLayout: "centered-minimal-invitation",
    baseFontSizePx: 16,
    cssVariables: {
      "--church-bg": "#F6F5F2",
      "--church-surface": "#FFFFFF",
      "--church-surface-muted": "#ECEAE4",
      "--church-text": "#1C1917",
      "--church-text-muted": "#57534E",
      "--church-primary": "#292524",
      "--church-primary-contrast": "#FAFAF9",
      "--church-accent": "#0F766E",
      "--church-border": "#E7E5E4",
      "--church-radius-lg": "12px",
      "--church-font-heading": "'Pretendard', 'Noto Sans KR', sans-serif",
      "--church-font-body": "'Pretendard', 'Noto Sans KR', sans-serif",
    },
    sectionOrder: [
      "minimal-anchor-nav",
      "centered-story-hero",
      "first-visit-reassurance-3steps",
      "single-featured-sermon-row",
      "compact-weekly-news-and-bulletin",
      "transit-and-building-floor-guide",
    ],
  },

  "03-urban-worship": {
    id: "03-urban-worship",
    numberLabel: "양식 3번",
    koreanTitle: "도시 감성 청년 및 워십 미디어형",
    recommendedFor: "설교 시리즈 영상, 찬양 집회, 청년 소그룹 사역이 활발한 젊은 도시 공동체",
    heroLayout: "dark-stage-sermon-cinema",
    baseFontSizePx: 16,
    cssVariables: {
      "--church-bg": "#F8FAFC",
      "--church-hero-dark": "#0B1120",
      "--church-surface": "#FFFFFF",
      "--church-surface-muted": "#EFF6FF",
      "--church-text": "#0F172A",
      "--church-text-muted": "#475569",
      "--church-primary": "#0F172A",
      "--church-primary-contrast": "#FFFFFF",
      "--church-accent": "#EA580C",
      "--church-border": "#E2E8F0",
      "--church-radius-lg": "18px",
      "--church-font-heading": "'Pretendard', 'Apple SD Gothic Neo', sans-serif",
      "--church-font-body": "'Pretendard', 'Apple SD Gothic Neo', sans-serif",
    },
    sectionOrder: [
      "dark-glass-header-with-live-pill",
      "cinema-sermon-series-hero",
      "topic-tag-sermon-archive-strip",
      "young-adult-small-group-tracks",
      "newcomer-lounge-cta",
      "clean-dark-footer",
    ],
  },

  "04-scripture-classic": {
    id: "04-scripture-classic",
    numberLabel: "양식 4번",
    koreanTitle: "경건한 강해설교 및 고전 말씀 묵상형",
    recommendedFor: "성경 66권 강해설교, 신앙고백서 교육, 목회 서신과 주해 칼럼 아카이브를 중시하는 말씀 중심 교회",
    heroLayout: "editorial-serif-verse-lead",
    baseFontSizePx: 17,
    cssVariables: {
      "--church-bg": "#FBF9F5",
      "--church-surface": "#FFFFFF",
      "--church-surface-muted": "#F3EFE6",
      "--church-text": "#1E293B",
      "--church-text-muted": "#475569",
      "--church-primary": "#172554",
      "--church-primary-contrast": "#FFFFFF",
      "--church-accent": "#9A3412",
      "--church-border": "#DDD6C8",
      "--church-radius-lg": "6px",
      "--church-font-heading": "'Noto Serif KR', 'Nanum Myeongjo', 'AppleMyungjo', Georgia, serif",
      "--church-font-body": "'Pretendard', 'Apple SD Gothic Neo', sans-serif",
    },
    sectionOrder: [
      "classic-double-rule-masthead",
      "scripture-epigraph-and-pastoral-letter-hero",
      "expository-series-and-catechism-index",
      "lord-s-day-liturgy-and-bulletin-box",
      "location-and-confession-footer",
    ],
  },

  "05-community-bento": {
    id: "05-community-bento",
    numberLabel: "양식 5번",
    koreanTitle: "다음세대 및 마을 사랑방 벤토 매거진형",
    recommendedFor: "주일학교 교육 부서, 부모 안내, 주중 열린 북카페나 지역 소통이 활발한 다음세대 친화 교회",
    heroLayout: "asymmetric-bento-portal",
    baseFontSizePx: 16,
    cssVariables: {
      "--church-bg": "#F1F5F9",
      "--church-surface": "#FFFFFF",
      "--church-surface-muted": "#E0F2FE",
      "--church-text": "#0F172A",
      "--church-text-muted": "#475569",
      "--church-primary": "#0284C7",
      "--church-primary-contrast": "#FFFFFF",
      "--church-accent": "#0D9488",
      "--church-border": "#E2E8F0",
      "--church-radius-lg": "22px",
      "--church-font-heading": "'Pretendard', 'Apple SD Gothic Neo', sans-serif",
      "--church-font-body": "'Pretendard', 'Apple SD Gothic Neo', sans-serif",
    },
    sectionOrder: [
      "pill-floating-navbar",
      "six-card-bento-dashboard-hero",
      "parents-and-kids-sunday-guide",
      "album-and-bulletin-highlights",
      "friendly-map-footer",
    ],
  },
};

/**
 * 선택한 양식(1~5번)의 CSS 변수를 루트 스타일 문자열로 변환
 */
export function buildThemeRootStyle(themeId: ChurchThemeId): string {
  const preset = CHURCH_THEME_PRESETS[themeId];
  const vars = Object.entries(preset.cssVariables)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
  return `:root {\n  font-size: ${preset.baseFontSizePx}px;\n${vars}\n}`;
}
