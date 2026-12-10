# 원클릭 AI 학습 통합본 — 5종 선택형 교회 홈페이지 디자인 양식 갤러리 (`00-selectable-website-themes`)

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

## 1. 목적 및 해결 과제

목회자가 교회 홈페이지를 처음 구축하거나 개편할 때 색상과 폰트만 살짝 바꾼 천편일률적 템플릿이 아니라, **교회 규모, 회중 연령대, 사역 중심에 따라 상단 헤더, 첫 화면 히어로 구조, 정보 배치 우선순위가 완전히 다른 5가지 검증된 한국 교회 홈페이지 아키텍처** 가운데 번호(`1번`~`5번`) 하나로 선택해 즉시 적용하거나 전환할 수 있게 합니다.

## 2. 구현 전 사역자 사전 확인 질문

코드를 생성하기 전에 사역자에게 아래 네 가지를 먼저 질문하십시오.

1. **희망 양식 번호 선택**: 5가지 양식(`1번 따뜻한 전통과 온 세대 가족형`, `2번 담백한 개척교회 및 소공동체 원페이지형`, `3번 도시 감성 청년 및 워십 미디어형`, `4번 경건한 강해설교 및 고전 말씀 묵상형`, `5번 다음세대 및 마을 사랑방 벤토 매거진형`) 중 몇 번 양식으로 시작하시겠습니까?
2. **구현 형태 선택**: 먼저 웹 채팅창(`Artifacts`, `Canvas`)이나 단일 `.html` 파일로 즉시 열리는 시안부터 확인하시겠습니까, 아니면 `Next.js` 기반 실제 운영 사이트(`Supabase`, 관리자 화면 연동) 프로젝트에 적용하시겠습니까?
3. **교회 기본 사실 정보**: 화면에 표시할 실제 교회 이름, 주일 및 주중 예배 시간, 예배당 주소(층수 및 주차 안내)를 알려 주시겠습니까? (아직 정해지지 않은 항목은 임의 창작 없이 입력란 표시로 비워 둡니다.)
4. **테마 실시간 전환 기능 포함 여부**: 처음 고른 양식 1개만 깔끔하게 고정할까요, 아니면 관리자 설정 화면에서 언제든 `1번`~`5번` 양식을 라디오 버튼 하나로 바꿔 볼 수 있는 테마 전환기를 함께 넣을까요?

## 3. 기능 구성 명세

### `[필수 핵심]` (보안, 개인정보, 한국어 가독성 안전장치 — 임의 생략 금지)

- **단순 색상 변경이 아닌 5종 독립 레이아웃 아키텍처 보장**:
  - `reference/church-theme-system.ts`와 `templates/01~05-*.html`의 설계 구조를 따라 각 양식 고유의 헤더 형태, 히어로 분할 방식(`split-welcome-card`, `centered-minimal-invitation`, `dark-stage-sermon-cinema`, `editorial-serif-verse-lead`, `asymmetric-bento-portal`), 섹션 순서를 정확히 구현합니다.
- **확인되지 않은 교회 연혁, 인물 실명, 전화번호 창작 원천 차단**:
  - 사역자가 직접 알려 주지 않은 담임목사 실명, 부교역자 이름, 실제 휴대전화나 일반전화 번호(`010-XXXX-XXXX` 같은 임의 숫자 조합 포함), 헌금 계좌번호, 설립 연혁을 절대 추측하거나 예시 숫자로 채우지 마십시오. 미입력 연락처는 반드시 `010-****-****` 또는 `(대표번호 입력란)`, 성함은 `(담임목사 성함 입력란)`으로 표기해 오발신 사고를 막습니다.
- **한국어 단어 중간 줄바꿈 방지 및 시니어 명도 대비 준수**:
  - 모든 한국어 제목과 본문 카드에 `word-break: keep-all; overflow-wrap: break-word;`를 적용해 어절 중간이 어색하게 끊기지 않게 하고 본문 최소 글자 크기를 `16px` 이상(`양식 1번`, `양식 4번`은 `17px`)으로 유지하며 배경과 글자 명도 대비를 `WCAG AA` (`4.5:1` 이상)로 확보합니다.
- **모바일 첫 화면 반응형 1열 전환**:
  - 스마트폰(`920px` 이하, 특히 카카오톡 링크로 주보를 여는 성도 환경)에서 가로 스크롤이 절대 생기지 않도록 다단 그리드와 벤토 카드를 자연스러운 1열 카드로 전환합니다.

### `[선택 확장]` (사역자 요청 시 추가)

- **관리자 1클릭 양식 전환기**: 관리자 설정에서 `ChurchThemeId` 값만 변경하면 게시글과 주보 데이터 손실 없이 사이트 전체 디자인과 첫 화면 레이아웃이 선택한 양식으로 즉시 전환되는 기능.
- **`01-church-website` 하위 기능 결합**: `04-korean-hwp-bulletin-parser` (한글 주보 자동 추출), `06-keyless-youtube-sermon-sync` (유튜브 설교 무키 동기화), `07-scheduled-popups` (한국 시각 자동 만료 팝업) 슬롯을 선택한 양식의 카드 영역에 실시간 데이터로 연결.

## 4. 현장 시행착오 및 주의사항

- **개척교회에 대형교회 다중 메뉴 강제 금지**: 성도 규모가 작은 교회가 `양식 2번`을 골랐을 때는 빈 게시판 목록을 여러 개 노출하지 말고 원페이지 안의 첫 방문 안심 약속과 금주 말씀 1편 중심으로 밀도를 유지하십시오.
- **다크 모드 양식의 본문 피로도 방지** (`양식 3번`): 화면 전체를 끝까지 검은 배경으로 칠하면 주보 소식과 소그룹 안내를 읽을 때 눈이 쉽게 피로해집니다. `templates/03-urban-worship.html`처럼 상단 설교 시리즈 무대만 다크 시네마로 연출하고 하단 공동체 안내는 밝은 배경(`#F8FAFC`)으로 대비시켜 가독성을 확보하십시오.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/church-theme-system.ts`

```ts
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
```

### 참조 원본: `templates/01-warm-heritage.html`

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>양식 1번 — 따뜻한 전통과 온 세대 가족형 교회 홈페이지</title>
  <style>
    :root {
      --bg: #FAF8F4;
      --surface: #FFFFFF;
      --surface-warm: #F2EFE8;
      --ink: #1C2421;
      --muted: #52605A;
      --primary: #234E3E;
      --primary-deep: #18382C;
      --accent: #B45309;
      --accent-soft: #FEF3C7;
      --line: #E3DEC9;
      --radius: 16px;
    }
    html { scroll-behavior: smooth; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { display: none; }
    body {
      background: var(--bg);
      color: var(--ink);
      font-family: "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
      font-size: 17px;
      line-height: 1.6;
      word-break: keep-all;
      -webkit-font-smoothing: antialiased;
    }
    .topbar {
      background: var(--primary-deep);
      color: #ECFDF5;
      font-size: 14px;
      padding: 8px 36px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .topbar-right { display: flex; gap: 20px; opacity: 0.92; }
    header {
      background: rgba(250, 248, 244, 0.96);
      border-bottom: 1px solid var(--line);
      padding: 16px 36px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand-mark {
      width: 38px; height: 38px; border-radius: 10px;
      background: var(--primary); color: #FFFFFF;
      display: grid; place-items: center; font-weight: 700; font-size: 20px;
    }
    .brand-name { font-size: 21px; font-weight: 800; letter-spacing: -0.02em; }
    .brand-sub { font-size: 12px; color: var(--muted); display: block; margin-top: -2px; }
    nav { display: flex; align-items: center; gap: 28px; font-weight: 600; font-size: 16px; }
    nav a { color: var(--ink); text-decoration: none; }
    .btn-visit {
      background: var(--primary); color: #FFFFFF;
      padding: 10px 20px; border-radius: 999px; font-weight: 700; font-size: 15px;
      text-decoration: none;
    }
    main { max-width: 1240px; margin: 0 auto; padding: 30px 28px 36px; }
    .hero-grid {
      display: grid;
      grid-template-columns: 1.35fr 0.95fr;
      gap: 26px;
      align-items: stretch;
    }
    .hero-welcome {
      background: linear-gradient(145deg, #FFFFFF 0%, #F5F1E7 100%);
      border: 1px solid var(--line);
      border-radius: 22px;
      padding: 36px 38px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .eyebrow {
      display: inline-flex; align-items: center; gap: 8px;
      background: var(--accent-soft); color: #92400E;
      font-size: 14px; font-weight: 700; padding: 6px 14px; border-radius: 999px;
      width: fit-content; margin-bottom: 16px;
    }
    h1 {
      font-size: 38px; line-height: 1.28; letter-spacing: -0.03em;
      font-weight: 800; color: var(--ink); margin-bottom: 14px;
    }
    .hero-lead {
      font-size: 17px; color: var(--muted); max-width: 560px; margin-bottom: 24px;
    }
    .cta-row { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 26px; }
    .btn-primary {
      background: var(--primary); color: #FFFFFF; padding: 13px 24px;
      border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 16px;
    }
    .btn-outline {
      background: #FFFFFF; color: var(--primary); border: 1.5px solid var(--primary);
      padding: 13px 22px; border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 16px;
    }
    .trust-strip {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
      border-top: 1px solid var(--line); padding-top: 18px;
    }
    .trust-item {
      background: rgba(255,255,255,0.75); border: 1px solid #EAE5D7;
      border-radius: 10px; padding: 10px 12px; font-size: 14px; font-weight: 600; color: var(--primary-deep);
    }
    .trust-item span { display: block; font-size: 12px; color: var(--muted); font-weight: 500; margin-top: 2px; }
    .schedule-card {
      background: var(--primary);
      color: #FFFFFF;
      border-radius: 22px;
      padding: 30px 30px 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: 0 14px 32px rgba(35, 78, 62, 0.14);
    }
    .sched-head {
      display: flex; justify-content: space-between; align-items: baseline;
      border-bottom: 1px solid rgba(255,255,255,0.18); padding-bottom: 14px; margin-bottom: 14px;
    }
    .sched-head h2 { font-size: 21px; font-weight: 800; }
    .sched-head span { font-size: 13px; color: #A7F3D0; font-weight: 600; }
    .sched-list { list-style: none; display: grid; gap: 11px; }
    .sched-row {
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 12px; padding: 11px 15px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .sched-title { font-weight: 700; font-size: 16px; }
    .sched-place { font-size: 13px; color: #D1FAE5; }
    .sched-time { font-weight: 800; font-size: 16px; color: #FDE68A; }
    .bulletin-bar {
      margin-top: 16px; background: #FFFFFF; color: var(--primary-deep);
      border-radius: 12px; padding: 12px 16px;
      display: flex; justify-content: space-between; align-items: center;
      font-weight: 700; font-size: 15px;
    }
    .bulletin-badge {
      background: var(--accent); color: #FFFFFF; font-size: 12px;
      padding: 4px 10px; border-radius: 999px;
    }
    .lower-grid {
      margin-top: 24px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 22px 24px;
    }
    .card-tag {
      font-size: 12px; font-weight: 800; color: var(--accent);
      letter-spacing: 0.03em; margin-bottom: 8px; display: block;
    }
    .card h3 { font-size: 19px; font-weight: 800; margin-bottom: 10px; }
    .sermon-box {
      background: var(--surface-warm); border-radius: 12px; padding: 14px 16px; margin-top: 10px;
    }
    .sermon-ref { font-size: 14px; font-weight: 700; color: var(--primary); }
    .sermon-meta { font-size: 13px; color: var(--muted); margin-top: 4px; }
    .news-list { list-style: none; display: grid; gap: 9px; margin-top: 8px; font-size: 15px; }
    .news-list li {
      display: flex; justify-content: space-between; border-bottom: 1px dashed var(--line); padding-bottom: 7px;
    }
    .dept-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .dept-pill {
      background: var(--surface-warm); border: 1px solid var(--line);
      padding: 7px 13px; border-radius: 10px; font-size: 14px; font-weight: 700; color: var(--ink);
    }
    @media (max-width: 920px) {
      .topbar { padding: 8px 16px; flex-direction: column; align-items: flex-start; gap: 4px; font-size: 12.5px; }
      .topbar-right { flex-wrap: wrap; gap: 10px; }
      header { padding: 14px 16px; flex-wrap: wrap; gap: 10px; }
      nav { display: none; }
      main { padding: 20px 16px 28px; }
      .hero-welcome, .schedule-card { padding: 22px 20px; }
      h1 { font-size: 28px; }
      .hero-grid, .lower-grid, .trust-strip { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="topbar">
    <div>양식 1번 미리보기 — 어르신부터 다음세대까지 읽기 편한 17px 큰 글씨 표준형</div>
    <div class="topbar-right">
      <span>교회 대표번호: 010-****-**** (입력란)</span>
      <span>담임목사: 성함 입력란</span>
    </div>
  </div>
  <header>
    <div class="brand">
      <div class="brand-mark">+</div>
      <div>
        <span class="brand-name">은혜의숲교회</span>
        <span class="brand-sub">양식 1번 예시 교회명 — 온 세대 가족 공동체</span>
      </div>
    </div>
    <nav>
      <a href="#about">교회소개</a>
      <a href="#sermon">예배와 말씀</a>
      <a href="#bulletin">온라인 주보</a>
      <a href="#nextgen">교육부서</a>
      <a href="#directions">오시는 길</a>
    </nav>
    <a class="btn-visit" href="#welcome">처음 오셨나요?</a>
  </header>

  <main>
    <section class="hero-grid" id="about">
      <div class="hero-welcome" id="welcome">
        <div>
          <div class="eyebrow">온 세대가 말씀 안에 한 가족 되는 지역 교회</div>
          <h1>처음 오신 분도 어색하지 않은<br />따뜻한 주일 예배에 초대합니다</h1>
          <p class="hero-lead">
            복잡한 메뉴를 찾지 않아도 예배 시간, 이번 주 설교, 한글 주보, 주차 안내를 첫 화면에서 바로 확인하실 수 있도록 정돈했습니다.
          </p>
          <div class="cta-row">
            <a class="btn-primary" href="#visit">처음 오시는 길과 주차 안내</a>
            <a class="btn-outline" href="#sermon">이번 주 주일 설교 보기</a>
          </div>
        </div>
        <div class="trust-strip" id="visit">
          <div class="trust-item">1층 새가족 안내 데스크<span>예배 15분 전 친절히 동행 안내</span></div>
          <div class="trust-item">유아실 및 자모실 운영<span>본당 2층 실시간 영상 및 수유 공간</span></div>
          <div class="trust-item">본관 및 공영주차장 무료<span>주일 오전 8시 30분부터 개방</span></div>
        </div>
      </div>

      <aside class="schedule-card">
        <div>
          <div class="sched-head">
            <h2>주일 및 주중 예배 안내</h2>
            <span>본당 2층 및 온라인 동시</span>
          </div>
          <ul class="sched-list">
            <li class="sched-row">
              <div>
                <div class="sched-title">주일 1부 경건예배</div>
                <div class="sched-place">본당 2층 대예배실</div>
              </div>
              <div class="sched-time">오전 09:00</div>
            </li>
            <li class="sched-row">
              <div>
                <div class="sched-title">주일 2부 온세대 통합예배</div>
                <div class="sched-place">본당 2층 및 유튜브 생중계</div>
              </div>
              <div class="sched-time">오전 11:00</div>
            </li>
            <li class="sched-row">
              <div>
                <div class="sched-title">주일학교 및 청년부 예배</div>
                <div class="sched-place">교육관 1층~3층 각 부서실</div>
              </div>
              <div class="sched-time">오후 01:30</div>
            </li>
            <li class="sched-row">
              <div>
                <div class="sched-title">수요 말씀과 중보기도회</div>
                <div class="sched-place">본관 1층 소예배실</div>
              </div>
              <div class="sched-time">수요일 오후 07:30</div>
            </li>
          </ul>
        </div>
        <div class="bulletin-bar" id="bulletin">
          <span>이번 주 한글 주보 (.hwp, PDF) 열람</span>
          <span class="bulletin-badge">자동 추출 연동</span>
        </div>
      </aside>
    </section>

    <section class="lower-grid">
      <article class="card" id="sermon">
        <span class="card-tag">유튜브 설교 자동 연동</span>
        <h3>부족함이 없는 목자의 식탁</h3>
        <div class="sermon-box">
          <div class="sermon-ref">시편 23편 1절~6절</div>
          <div class="sermon-meta">주일 2부 예배 설교 | 유튜브 채널 무키 자동 동기화</div>
        </div>
      </article>

      <article class="card" id="directions">
        <span class="card-tag">이번 주 교회 소식</span>
        <h3>한글 주보 핵심 알림</h3>
        <ul class="news-list">
          <li><span>예배 후 1층 새가족 환영 다과 모임</span><strong>주일 12:20</strong></li>
          <li><span>구역장 및 소그룹 리더 월례 모임</span><strong>오후 02:30</strong></li>
          <li><span>다음 주 월삭 새벽기도회 안내</span><strong>오전 05:30</strong></li>
        </ul>
      </article>

      <article class="card" id="nextgen">
        <span class="card-tag">다음세대와 가정</span>
        <h3>연령별 교육 및 소그룹</h3>
        <p style="font-size: 14px; color: var(--muted);">영유아부터 장년까지 세대별 눈높이에 맞춘 말씀 양육 공동체를 운영합니다.</p>
        <div class="dept-pills">
          <span class="dept-pill">영유아 및 유치부</span>
          <span class="dept-pill">초등 및 청소년부</span>
          <span class="dept-pill">청년 공동체</span>
          <span class="dept-pill">장년 구역 모임</span>
        </div>
      </article>
    </section>
  </main>
</body>
</html>
```

### 참조 원본: `templates/02-minimal-onepage.html`

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>양식 2번 — 담백한 개척교회 및 소공동체 원페이지형</title>
  <style>
    :root {
      --bg: #F6F5F2;
      --surface: #FFFFFF;
      --stone: #ECEAE3;
      --ink: #1C1917;
      --muted: #57534E;
      --teal: #0F766E;
      --teal-soft: #CCFBF1;
      --line: #E2DFD7;
    }
    html { scroll-behavior: smooth; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { display: none; }
    body {
      background: var(--bg);
      color: var(--ink);
      font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
      font-size: 16px;
      line-height: 1.65;
      word-break: keep-all;
      -webkit-font-smoothing: antialiased;
    }
    header {
      max-width: 1120px; margin: 0 auto;
      padding: 22px 28px 18px;
      border-bottom: 1px solid var(--line);
      display: flex; justify-content: space-between; align-items: center;
    }
    .logo { font-weight: 800; font-size: 19px; letter-spacing: -0.02em; display: flex; align-items: center; gap: 10px; }
    .logo-dot { width: 10px; height: 10px; border-radius: 999px; background: var(--teal); }
    .logo-tag { font-size: 12px; font-weight: 600; color: var(--muted); background: var(--stone); padding: 3px 9px; border-radius: 999px; }
    nav { display: flex; gap: 26px; font-size: 15px; font-weight: 600; color: var(--muted); }
    nav a { color: var(--muted); text-decoration: none; }
    main { max-width: 1120px; margin: 0 auto; padding: 38px 28px 34px; }
    .hero-center {
      text-align: center;
      max-width: 780px;
      margin: 0 auto 34px;
    }
    .kicker {
      display: inline-block;
      font-size: 13px; font-weight: 700; color: var(--teal);
      background: #E6F7F5; border: 1px solid #B6EBE5;
      padding: 5px 14px; border-radius: 999px; margin-bottom: 16px;
    }
    h1 {
      font-size: 40px; line-height: 1.28; letter-spacing: -0.035em;
      font-weight: 800; margin-bottom: 14px; color: var(--ink);
    }
    .hero-desc {
      font-size: 17px; color: var(--muted); max-width: 640px; margin: 0 auto 22px;
    }
    .hero-meta-pills {
      display: inline-flex; flex-wrap: wrap; gap: 10px; justify-content: center;
    }
    .meta-pill {
      background: var(--surface); border: 1px solid var(--line);
      padding: 9px 18px; border-radius: 999px; font-size: 14px; font-weight: 700;
    }
    .meta-pill strong { color: var(--teal); margin-right: 6px; }
    .promise-section {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 26px 30px;
      margin-bottom: 22px;
    }
    .section-head {
      display: flex; justify-content: space-between; align-items: baseline;
      margin-bottom: 18px;
    }
    .section-head h2 { font-size: 19px; font-weight: 800; }
    .section-head span { font-size: 13px; color: var(--muted); }
    .steps {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px;
    }
    .step-box {
      background: var(--bg);
      border-radius: 14px;
      padding: 18px 20px;
      border: 1px solid #EAE7DF;
    }
    .step-num {
      font-size: 12px; font-weight: 800; color: var(--teal);
      letter-spacing: 0.05em; margin-bottom: 6px;
    }
    .step-box h3 { font-size: 17px; font-weight: 800; margin-bottom: 6px; }
    .step-box p { font-size: 14px; color: var(--muted); line-height: 1.55; }
    .bottom-pair {
      display: grid; grid-template-columns: 1.2fr 1fr; gap: 20px;
    }
    .panel {
      background: var(--surface); border: 1px solid var(--line);
      border-radius: 18px; padding: 24px 28px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .panel-label { font-size: 12px; font-weight: 800; color: var(--teal); margin-bottom: 8px; }
    .panel h3 { font-size: 21px; font-weight: 800; margin-bottom: 8px; letter-spacing: -0.02em; }
    .panel p { font-size: 14.5px; color: var(--muted); margin-bottom: 16px; }
    .panel-actions { display: flex; gap: 10px; }
    .btn-dark {
      background: var(--ink); color: #FFFFFF; text-decoration: none;
      padding: 10px 18px; border-radius: 10px; font-size: 14px; font-weight: 700;
    }
    .btn-soft {
      background: var(--stone); color: var(--ink); text-decoration: none;
      padding: 10px 16px; border-radius: 10px; font-size: 14px; font-weight: 700;
    }
    .guide-rows { display: grid; gap: 10px; font-size: 14.5px; }
    .guide-row {
      display: flex; justify-content: space-between;
      padding-bottom: 9px; border-bottom: 1px solid var(--bg);
    }
    .guide-row span { color: var(--muted); }
    .guide-row strong { color: var(--ink); }
    @media (max-width: 900px) {
      header { padding: 16px 18px; flex-wrap: wrap; gap: 8px; }
      .logo { flex-wrap: wrap; font-size: 17px; }
      nav { display: none; }
      main { padding: 24px 18px 28px; }
      h1 { font-size: 28px; }
      .promise-section, .panel { padding: 20px 18px; }
      .panel-actions, .guide-row { flex-wrap: wrap; gap: 6px; }
      .steps, .bottom-pair { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <header>
    <div class="logo">
      <span class="logo-dot"></span>
      <span>동행공동체교회</span>
      <span class="logo-tag">양식 2번 — 개척 및 소공동체 원페이지형</span>
    </div>
    <nav>
      <a href="#story">공동체 소개</a>
      <a href="#promise">첫 방문 안심 약속</a>
      <a href="#word">이번 주 말씀</a>
      <a href="#floor">층별 및 교통 안내</a>
    </nav>
  </header>

  <main>
    <section class="hero-center" id="story">
      <span class="kicker">게시글이 많지 않아도 빈칸 없이 단정하게 채워지는 원페이지 구조</span>
      <h1>화려한 프로그램보다<br />한 사람의 삶과 기도를 귀히 여깁니다</h1>
      <p class="hero-desc">
        매주 수십 개의 게시판을 채워야 하는 부담 없이, 처음 교회를 찾는 이웃이 가장 궁금해하는 예배 분위기와 말씀, 찾아오는 길을 진솔하게 담았습니다.
      </p>
      <div class="hero-meta-pills">
        <div class="meta-pill"><strong>주일 예배</strong>매주 일요일 오전 11:00</div>
        <div class="meta-pill"><strong>수요 모임</strong>수요일 저녁 07:30 성경 읽기</div>
        <div class="meta-pill"><strong>예배 장소</strong>도보 4분 상가 3층 예배실 (주소 입력란)</div>
      </div>
    </section>

    <section class="promise-section" id="promise">
      <div class="section-head">
        <h2>처음 방문하시는 분께 드리는 세 가지 약속</h2>
        <span>낯선 공간에서도 마음 편히 예배에 집중하실 수 있습니다</span>
      </div>
      <div class="steps">
        <div class="step-box">
          <div class="step-num">PROMISE 01</div>
          <h3>자리에서 일어서는 소개가 없습니다</h3>
          <p>예배 중 방문자를 일으켜 세우거나 공개 인사를 요청하지 않습니다. 조용히 예배만 드리고 돌아가셔도 괜찮습니다.</p>
        </div>
        <div class="step-box">
          <div class="step-num">PROMISE 02</div>
          <h3>65분 담백한 예배와 말씀</h3>
          <p>찬양 15분, 성경 봉독과 설교 35분, 공동기도 15분으로 구성되며 성경책이 없어도 화면 자막으로 함께 보실 수 있습니다.</p>
        </div>
        <div class="step-box">
          <div class="step-num">PROMISE 03</div>
          <h3>자율적인 다과와 열린 식탁</h3>
          <p>예배 후 따뜻한 차와 간단한 점심 식탁이 열려 있습니다. 원하시는 분만 편하게 머물며 대화를 나누시면 됩니다.</p>
        </div>
      </div>
    </section>

    <section class="bottom-pair">
      <article class="panel" id="word">
        <div>
          <div class="panel-label">이번 주 함께 나눈 말씀</div>
          <h3 id="listen">수고하고 무거운 짐 진 자들의 쉼터</h3>
          <p id="bulletin">마태복음 11장 28절~30절 | 한 주간 치열한 일상을 살아낸 성도들이 그리스도의 멍에 안에서 누리는 참된 안식을 나눕니다.</p>
        </div>
        <div class="panel-actions">
          <a class="btn-dark" href="#listen">설교 영상 및 음성 듣기</a>
          <a class="btn-soft" href="#bulletin">이번 주 한 장 주보 열기</a>
        </div>
      </article>

      <aside class="panel" id="floor">
        <div>
          <div class="panel-label">오시는 층별 안내 및 문의</div>
          <div class="guide-rows">
            <div class="guide-row"><span>건물 위치</span><strong>지하철역 2번 출구 도보 4분 3층</strong></div>
            <div class="guide-row"><span>주차 안내</span><strong>건물 지하 주차장 및 인근 공영주차장</strong></div>
            <div class="guide-row"><span>담임교역자</span><strong>성함 입력란</strong></div>
            <div class="guide-row"><span>문의 연락처</span><strong>010-****-**** (문자 문의 환영)</strong></div>
          </div>
        </div>
      </aside>
    </section>
  </main>
</body>
</html>
```

### 참조 원본: `templates/03-urban-worship.html`

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>양식 3번 — 도시 감성 청년 및 워십 미디어형</title>
  <style>
    :root {
      --stage: #0B1120;
      --stage-card: #131C31;
      --stage-line: rgba(255, 255, 255, 0.12);
      --coral: #EA580C;
      --coral-bright: #FB923C;
      --light-bg: #F8FAFC;
      --ink: #0F172A;
      --muted: #475569;
    }
    html { scroll-behavior: smooth; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { display: none; }
    body {
      background: var(--light-bg);
      color: var(--ink);
      font-family: "Pretendard", "Apple SD Gothic Neo", sans-serif;
      font-size: 16px;
      line-height: 1.55;
      word-break: keep-all;
      -webkit-font-smoothing: antialiased;
    }
    .dark-zone {
      background:
        radial-gradient(circle at 78% 22%, rgba(234, 88, 12, 0.22), transparent 42%),
        radial-gradient(circle at 18% 10%, rgba(56, 189, 248, 0.14), transparent 38%),
        var(--stage);
      color: #F8FAFC;
      padding-bottom: 36px;
    }
    header {
      max-width: 1240px; margin: 0 auto;
      padding: 20px 32px;
      display: flex; justify-content: space-between; align-items: center;
      border-bottom: 1px solid var(--stage-line);
    }
    .brand { display: flex; align-items: center; gap: 12px; font-weight: 800; font-size: 20px; letter-spacing: -0.02em; }
    .brand-pill { font-size: 11px; background: rgba(255,255,255,0.1); padding: 4px 10px; border-radius: 999px; color: #CBD5E1; font-weight: 600; }
    nav { display: flex; gap: 28px; font-size: 15px; font-weight: 600; }
    nav a { color: #CBD5E1; text-decoration: none; }
    .live-btn {
      background: var(--coral); color: #FFFFFF; font-size: 13px; font-weight: 800;
      padding: 8px 16px; border-radius: 999px; text-decoration: none;
      display: inline-flex; align-items: center; gap: 7px;
    }
    .live-dot { width: 8px; height: 8px; border-radius: 999px; background: #FFF; }
    .hero-wrap {
      max-width: 1240px; margin: 0 auto; padding: 34px 32px 10px;
      display: grid; grid-template-columns: 1.15fr 1fr; gap: 30px; align-items: center;
    }
    .series-badge {
      display: inline-block; color: var(--coral-bright);
      background: rgba(234, 88, 12, 0.16); border: 1px solid rgba(251, 146, 60, 0.35);
      padding: 5px 13px; border-radius: 999px; font-size: 13px; font-weight: 700; margin-bottom: 16px;
    }
    h1 {
      font-size: 42px; line-height: 1.22; letter-spacing: -0.035em;
      font-weight: 800; margin-bottom: 14px;
    }
    .hero-sub { color: #94A3B8; font-size: 16.5px; margin-bottom: 24px; max-width: 520px; }
    .hero-btns { display: flex; gap: 12px; margin-bottom: 24px; }
    .btn-coral {
      background: var(--coral); color: #FFFFFF; padding: 13px 24px;
      border-radius: 12px; font-weight: 800; text-decoration: none; font-size: 15px;
    }
    .btn-glass {
      background: rgba(255,255,255,0.08); color: #F8FAFC;
      border: 1px solid var(--stage-line); padding: 13px 22px;
      border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 15px;
    }
    .tag-row { display: flex; flex-wrap: wrap; gap: 8px; }
    .topic-chip {
      font-size: 13px; color: #CBD5E1; background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.1); padding: 6px 12px; border-radius: 999px;
    }
    .player-card {
      background: linear-gradient(160deg, #1E293B 0%, #0F172A 100%);
      border: 1px solid rgba(255,255,255,0.16);
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 22px 44px rgba(0, 0, 0, 0.35);
    }
    .screen-mock {
      height: 196px;
      border-radius: 14px;
      background:
        linear-gradient(135deg, rgba(234, 88, 12, 0.34), rgba(30, 58, 138, 0.65)),
        #090D16;
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 18px 20px; margin-bottom: 16px;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .ep-top { display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; color: #FDBA74; }
    .play-circle {
      width: 52px; height: 52px; border-radius: 999px;
      background: rgba(255,255,255,0.95); color: var(--stage);
      display: grid; place-items: center; font-weight: 900; font-size: 18px;
      margin: auto;
    }
    .ep-bottom { font-size: 13px; color: #E2E8F0; font-weight: 600; }
    .player-title { font-size: 20px; font-weight: 800; margin-bottom: 4px; }
    .player-meta { font-size: 13.5px; color: #94A3B8; }
    .light-zone {
      max-width: 1240px; margin: 0 auto; padding: 28px 32px 34px;
    }
    .zone-bar {
      display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 16px;
    }
    .zone-bar h2 { font-size: 21px; font-weight: 800; }
    .zone-bar span { font-size: 14px; color: var(--muted); }
    .track-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
    .track-card {
      background: #FFFFFF; border: 1px solid #E2E8F0;
      border-radius: 18px; padding: 22px 24px;
    }
    .track-kicker { font-size: 12px; font-weight: 800; color: var(--coral); margin-bottom: 6px; }
    .track-card h3 { font-size: 18px; font-weight: 800; margin-bottom: 8px; }
    .track-card p { font-size: 14px; color: var(--muted); margin-bottom: 12px; }
    .track-foot { font-size: 13px; font-weight: 700; color: var(--ink); background: #F1F5F9; padding: 7px 12px; border-radius: 8px; display: inline-block; }
    @media (max-width: 920px) {
      header { padding: 16px 18px; flex-wrap: wrap; gap: 10px; }
      .brand { flex-wrap: wrap; font-size: 18px; }
      nav { display: none; }
      .hero-wrap { grid-template-columns: 1fr; padding: 24px 18px 10px; }
      h1 { font-size: 30px; }
      .hero-btns { flex-wrap: wrap; }
      .light-zone { padding: 24px 18px 28px; }
      .zone-bar { flex-direction: column; gap: 4px; }
      .track-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="dark-zone">
    <header>
      <div class="brand">
        <span>도시빛교회 CITYLIGHT</span>
        <span class="brand-pill">양식 3번 — 청년 및 워십 미디어형</span>
      </div>
      <nav>
        <a href="#series">설교 시리즈</a>
        <a href="#worship">워십 아카이브</a>
        <a href="#groups">청년 소그룹</a>
        <a href="#lounge">새가족 라운지</a>
      </nav>
      <a class="live-btn" href="#live"><span class="live-dot"></span>주일 11:00, 14:00 LIVE</a>
    </header>

    <section class="hero-wrap" id="series">
      <div>
        <span class="series-badge">8주 연속 강해 시리즈 | 로마서 8장</span>
        <h1>복음, 지친 도시의 일상<br />한복판에 다시 서다</h1>
        <p class="hero-sub">
          주일 오전 11시 통합예배와 오후 2시 청년 워십이 열리는 도시 공동체입니다. 설교 시리즈별 영상과 소그룹 나눔 질문을 한곳에서 이어 보실 수 있습니다.
        </p>
        <div class="hero-btns">
          <a class="btn-coral" href="#watch">이번 주 설교 바로 재생</a>
          <a class="btn-glass" href="#notes">소그룹 나눔 질문지 열기</a>
        </div>
        <div class="tag-row" id="notes">
          <span class="topic-chip">#복음과일터</span>
          <span class="topic-chip">#진로와소명</span>
          <span class="topic-chip">#로마서강해</span>
          <span class="topic-chip">#청년소그룹</span>
        </div>
      </div>

      <div class="player-card" id="live">
        <div class="screen-mock" id="watch">
          <div class="ep-top"><span>SERIES EP.04</span><span>34:15 HD</span></div>
          <div class="play-circle">▶</div>
          <div class="ep-bottom">유튜브 채널 무키 자동 분류 연동</div>
        </div>
        <div class="player-title">탄식조차 기도가 되게 하시는 성령</div>
        <div class="player-meta">로마서 8장 26절~30절 | 주일 2시 청년 워십 설교 | 대표문의 010-****-****</div>
      </div>
    </section>
  </div>

  <section class="light-zone">
    <div class="zone-bar">
      <h2>주중 커뮤니티 트랙 및 새가족 안내</h2>
      <span>강단 위 미디어 아카이브와 따뜻한 오프라인 소그룹을 한 화면에 연결합니다</span>
    </div>
    <div class="track-grid">
      <article class="track-card" id="groups">
        <div class="track-kicker">SMALL GROUPS</div>
        <h3>직장인 및 대학생 소그룹</h3>
        <p>주일 오후와 수요일 저녁, 삶의 고민과 한 주간 말씀을 솔직하게 나누는 연령별 소그룹 모임입니다.</p>
        <span class="track-foot">주일 오후 03:40 및 수요 저녁</span>
      </article>
      <article class="track-card" id="lounge">
        <div class="track-kicker">NEWCOMER LOUNGE</div>
        <h3>3주 새가족 웰컴 라운지</h3>
        <p>교회가 처음이거나 오랜만에 예배당을 찾은 분들을 위해 부담 없는 다과와 열린 질의응답 시간을 준비했습니다.</p>
        <span class="track-foot">본관 2층 라운지 상시 운영</span>
      </article>
      <article class="track-card" id="worship">
        <div class="track-kicker">FRIDAY WORSHIP</div>
        <h3>금요 찬양과 중보의 밤</h3>
        <p>한 주의 끝자락에서 깊이 있는 찬양과 합심기도로 영적 호흡을 회복하는 열린 저녁 집회입니다.</p>
        <span class="track-foot">매주 금요일 오후 08:00</span>
      </article>
    </div>
  </section>
</body>
</html>
```

### 참조 원본: `templates/04-scripture-classic.html`

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>양식 4번 — 경건한 강해설교 및 고전 말씀 묵상형</title>
  <style>
    :root {
      --paper: #FBF9F5;
      --surface: #FFFFFF;
      --cream: #F3EFE6;
      --ink: #1E293B;
      --muted: #475569;
      --navy: #172554;
      --burgundy: #9A3412;
      --rule: #D6CFC2;
    }
    html { scroll-behavior: smooth; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { display: none; }
    body {
      background: var(--paper);
      color: var(--ink);
      font-family: "Pretendard", "Apple SD Gothic Neo", sans-serif;
      font-size: 16.5px;
      line-height: 1.65;
      word-break: keep-all;
      -webkit-font-smoothing: antialiased;
    }
    .serif {
      font-family: "AppleMyungjo", "Noto Serif KR", "Nanum Myeongjo", Georgia, serif;
    }
    .masthead {
      max-width: 1180px; margin: 0 auto;
      padding: 22px 30px 0;
    }
    .mast-top {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 13px; color: var(--muted); padding-bottom: 12px;
      border-bottom: 1px solid var(--rule);
    }
    .mast-title-block {
      text-align: center; padding: 20px 0 18px;
    }
    .mast-title {
      font-size: 34px; font-weight: 700; color: var(--navy); letter-spacing: 0.02em;
    }
    .mast-sub {
      font-size: 14px; color: var(--muted); margin-top: 4px;
    }
    .double-nav {
      border-top: 3px double var(--navy);
      border-bottom: 1px solid var(--navy);
      padding: 11px 0;
      display: flex; justify-content: center; gap: 38px;
      font-size: 15px; font-weight: 700; color: var(--navy);
    }
    .double-nav a { color: var(--navy); text-decoration: none; }
    main { max-width: 1180px; margin: 0 auto; padding: 24px 30px 34px; }
    .epigraph {
      background: var(--cream);
      border-left: 4px solid var(--burgundy);
      padding: 16px 24px;
      margin-bottom: 24px;
      display: flex; justify-content: space-between; align-items: center; gap: 20px;
    }
    .epigraph-text { font-size: 17px; color: var(--navy); font-weight: 600; }
    .epigraph-ref { font-size: 13.5px; font-weight: 700; color: var(--burgundy); white-space: nowrap; }
    .editorial-grid {
      display: grid; grid-template-columns: 1.45fr 0.95fr; gap: 26px; margin-bottom: 24px;
    }
    .lead-article {
      background: var(--surface);
      border: 1px solid var(--rule);
      padding: 28px 32px;
    }
    .kicker {
      font-size: 12.5px; font-weight: 800; color: var(--burgundy);
      letter-spacing: 0.06em; margin-bottom: 8px;
    }
    .lead-article h1 {
      font-size: 29px; line-height: 1.34; color: var(--navy);
      margin-bottom: 12px; font-weight: 700;
    }
    .lead-article p {
      font-size: 15.5px; color: var(--muted); margin-bottom: 18px; line-height: 1.72;
    }
    .doc-links { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn-navy {
      background: var(--navy); color: #FFFFFF; text-decoration: none;
      padding: 10px 18px; font-size: 14px; font-weight: 700; border-radius: 4px;
    }
    .btn-paper {
      background: var(--paper); color: var(--navy); border: 1px solid var(--navy);
      text-decoration: none; padding: 10px 18px; font-size: 14px; font-weight: 700; border-radius: 4px;
    }
    .liturgy-box {
      background: var(--surface);
      border: 1px solid var(--rule);
      padding: 24px 26px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .liturgy-box h2 {
      font-size: 19px; color: var(--navy); padding-bottom: 10px;
      border-bottom: 1px solid var(--rule); margin-bottom: 12px;
    }
    .liturgy-list { list-style: none; display: grid; gap: 8px; font-size: 14.5px; }
    .liturgy-list li { display: flex; justify-content: space-between; border-bottom: 1px dotted var(--rule); padding-bottom: 6px; }
    .liturgy-list span { color: var(--muted); }
    .archive-box {
      background: var(--surface); border: 1px solid var(--rule); padding: 20px 26px;
    }
    .archive-head {
      display: flex; justify-content: space-between; align-items: baseline;
      padding-bottom: 10px; border-bottom: 2px solid var(--navy); margin-bottom: 12px;
    }
    .archive-head h2 { font-size: 18px; color: var(--navy); }
    .archive-head span { font-size: 13px; color: var(--muted); }
    table { width: 100%; border-collapse: collapse; font-size: 14.5px; }
    td { padding: 9px 6px; border-bottom: 1px solid #ECE7DC; }
    .book-tag {
      background: var(--cream); color: var(--navy); font-weight: 700;
      font-size: 12.5px; padding: 3px 9px; border-radius: 3px;
    }
    .doc-pill {
      font-size: 12px; color: var(--burgundy); border: 1px solid #E4C6B8;
      padding: 2px 8px; border-radius: 3px; font-weight: 700;
    }
    @media (max-width: 920px) {
      .masthead { padding: 16px 16px 0; }
      .mast-top { flex-direction: column; align-items: flex-start; gap: 4px; font-size: 12px; }
      .mast-title { font-size: 26px; }
      .double-nav { flex-wrap: wrap; gap: 12px 18px; font-size: 14px; padding: 10px 8px; }
      main { padding: 18px 16px 28px; }
      .epigraph { flex-direction: column; align-items: flex-start; gap: 8px; padding: 14px 16px; }
      .epigraph-ref { white-space: normal; }
      .editorial-grid { grid-template-columns: 1fr; }
      .lead-article, .liturgy-box, .archive-box { padding: 20px 18px; }
      .lead-article h1 { font-size: 24px; }
      .archive-head { flex-direction: column; gap: 4px; }
      table, tbody, tr, td { display: block; width: 100% !important; text-align: left !important; }
      td { border-bottom: none; padding: 4px 0; }
      tr { border-bottom: 1px solid #ECE7DC; padding: 8px 0; }
    }
  </style>
</head>
<body>
  <header class="masthead">
    <div class="mast-top">
      <span>양식 4번 — 성경 66권 강해설교 및 고전 말씀 묵상 아카이브형</span>
      <span>주일 공예배 오전 10:30 | 오후 교리강설 오후 02:00 | 문의 010-****-****</span>
    </div>
    <div class="mast-title-block">
      <div class="mast-title serif">말 씀 과 언 약 교 회</div>
      <div class="mast-sub">양식 4번 예시 교회명 — 성경의 권위와 역사적 신앙고백 위에 서는 강해설교 공동체</div>
    </div>
    <nav class="double-nav">
      <a href="#confession">교회와 신앙고백</a>
      <a href="#expository">성경 66권 강해설교</a>
      <a href="#catechism">교리문답 강설</a>
      <a href="#letters">주간 목회 서신</a>
      <a href="#visit">예배 및 오시는 길</a>
    </nav>
  </header>

  <main>
    <section class="epigraph" id="confession">
      <div class="epigraph-text serif">
        “너희는 사도들과 선지자들의 터 위에 세우심을 입은 자라 그리스도 예수께서 친히 모퉁잇돌이 되셨느니라”
      </div>
      <div class="epigraph-ref">에베소서 2장 20절 (개역개정)</div>
    </section>

    <section class="editorial-grid">
      <article class="lead-article" id="letters">
        <div class="kicker">이번 주일 강단 강해 및 목회 서신 | 에베소서 연속 강해 14강</div>
        <h1 class="serif" id="video">모퉁잇돌이신 그리스도 안에서<br />함께 지어져 가는 성전</h1>
        <p id="pdf">
          교회는 개인의 취향으로 모였다 흩어지는 사교 모임이 아니라, 그리스도의 피로 화평을 이룬 성도들이 성령 안에서 하나님이 거하실 처소로 함께 지어져 가는 언약 공동체입니다. 본문 문맥과 원어 주해, 한 주간 가정 경건회 묵상 질문을 함께 수록했습니다.
        </p>
        <div class="doc-links">
          <a class="btn-navy" href="#video">주일 강해설교 영상 열람</a>
          <a class="btn-paper" href="#pdf">설교 원고 및 본문연구 PDF</a>
          <a class="btn-paper" href="#hwp">주간 한글 주보 열기</a>
        </div>
      </article>

      <aside class="liturgy-box" id="visit">
        <div>
          <h2 class="serif">주일 공예배 순서 요약</h2>
          <ul class="liturgy-list" id="hwp">
            <li><strong>예배로의 부름과 기원</strong><span>시편 95:1-7 교독</span></li>
            <li><strong>참회의 기도와 사죄 선언</strong><span>로마서 8:1-2</span></li>
            <li><strong>신앙고백과 찬송</strong><span>사도신경</span></li>
            <li><strong>성경 봉독 및 강해설교</strong><span>에베소서 2:19-22</span></li>
            <li><strong>봉헌과 축도 및 파송</strong><span>담임목사 (성함 입력란)</span></li>
          </ul>
        </div>
        <div style="font-size: 13px; color: var(--muted); background: var(--paper); padding: 10px 12px; border: 1px solid var(--rule); margin-top: 12px;">
          처음 방문하시는 분들을 위해 본당 입구에 예배 순서지와 성경책을 비치해 두었습니다.
        </div>
      </aside>
    </section>

    <section class="archive-box" id="expository">
      <div class="archive-head">
        <h2 class="serif">최근 성경 강해 및 교리문답 자료실</h2>
        <span>성경 권별, 주제별 검색 및 연구노트 원문 열람 지원</span>
      </div>
      <table>
        <tbody>
          <tr>
            <td style="width: 170px;"><span class="book-tag">에베소서 강해 13강</span></td>
            <td><strong>막힌 담을 허무신 그리스도의 화평</strong> (에베소서 2:14-18)</td>
            <td style="text-align: right;"><span class="doc-pill">영상 및 원고 PDF</span></td>
          </tr>
          <tr id="catechism">
            <td><span class="book-tag">소요리문답 강설 18문</span></td>
            <td><strong>타락한 인류의 비참함과 구속자의 필요성</strong> (로마서 5:12-19)</td>
            <td style="text-align: right;"><span class="doc-pill">교리 강의안 열람</span></td>
          </tr>
          <tr>
            <td><span class="book-tag">시편 수요 강해 23강</span></td>
            <td><strong>사망의 음침한 골짜기를 지날 때의 위로</strong> (시편 23:4-6)</td>
            <td style="text-align: right;"><span class="doc-pill">묵상 질문지 포함</span></td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</body>
</html>
```

### 참조 원본: `templates/05-community-bento.html`

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>양식 5번 — 다음세대 및 마을 사랑방 벤토 매거진형</title>
  <style>
    :root {
      --canvas: #EEF4F8;
      --card: #FFFFFF;
      --sky: #0284C7;
      --sky-soft: #E0F2FE;
      --mint: #0D9488;
      --mint-soft: #CCFBF1;
      --amber-soft: #FEF3C7;
      --ink: #0F172A;
      --muted: #475569;
      --line: #DCE6F0;
      --radius: 22px;
    }
    html { scroll-behavior: smooth; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { display: none; }
    body {
      background: var(--canvas);
      color: var(--ink);
      font-family: "Pretendard", "Apple SD Gothic Neo", sans-serif;
      font-size: 16px;
      line-height: 1.58;
      word-break: keep-all;
      -webkit-font-smoothing: antialiased;
      padding: 18px 26px 32px;
    }
    .shell { max-width: 1240px; margin: 0 auto; }
    .pill-nav {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 12px 22px;
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 20px;
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 19px; }
    .brand-badge {
      background: var(--sky-soft); color: var(--sky);
      font-size: 12px; font-weight: 800; padding: 4px 11px; border-radius: 999px;
    }
    nav { display: flex; gap: 24px; font-size: 15px; font-weight: 700; color: var(--muted); }
    nav a { color: var(--muted); text-decoration: none; }
    .cta-pill {
      background: var(--sky); color: #FFFFFF; text-decoration: none;
      padding: 9px 18px; border-radius: 999px; font-size: 14px; font-weight: 800;
    }
    .bento-top {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 18px;
      margin-bottom: 18px;
    }
    .bento-hero {
      background: linear-gradient(135deg, #FFFFFF 0%, #F0F9FF 100%);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 32px 34px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .chip {
      display: inline-block; width: fit-content;
      background: var(--mint-soft); color: #115E59;
      font-size: 13px; font-weight: 800; padding: 5px 13px; border-radius: 999px;
      margin-bottom: 14px;
    }
    h1 {
      font-size: 36px; line-height: 1.28; letter-spacing: -0.03em;
      font-weight: 800; margin-bottom: 12px;
    }
    .hero-copy { color: var(--muted); font-size: 16px; margin-bottom: 22px; max-width: 560px; }
    .family-badges { display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 22px; }
    .f-badge {
      background: #FFFFFF; border: 1px solid #BAE6FD; color: #0369A1;
      padding: 7px 13px; border-radius: 12px; font-size: 13.5px; font-weight: 700;
    }
    .hero-actions { display: flex; gap: 10px; }
    .btn-sky {
      background: var(--sky); color: #FFFFFF; padding: 12px 22px;
      border-radius: 14px; text-decoration: none; font-weight: 800; font-size: 15px;
    }
    .btn-white {
      background: #FFFFFF; color: var(--ink); border: 1px solid var(--line);
      padding: 12px 20px; border-radius: 14px; text-decoration: none; font-weight: 700; font-size: 15px;
    }
    .right-stack { display: grid; gap: 18px; }
    .bento-card {
      background: var(--card); border: 1px solid var(--line);
      border-radius: var(--radius); padding: 22px 24px;
    }
    .bento-card.sky-fill {
      background: var(--sky); color: #FFFFFF; border: none;
    }
    .card-kicker { font-size: 12px; font-weight: 800; letter-spacing: 0.04em; margin-bottom: 6px; color: var(--sky); }
    .sky-fill .card-kicker { color: #BAE6FD; }
    .bento-card h2 { font-size: 20px; font-weight: 800; margin-bottom: 10px; }
    .time-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px; }
    .time-box {
      background: rgba(255,255,255,0.14); border-radius: 12px; padding: 10px 13px;
    }
    .time-box strong { display: block; font-size: 15px; }
    .time-box span { font-size: 12.5px; color: #E0F2FE; }
    .bento-bottom {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px;
    }
    .dept-row { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 10px; }
    .dept-tag {
      background: var(--sky-soft); color: #0369A1;
      font-size: 13px; font-weight: 700; padding: 5px 11px; border-radius: 999px;
    }
    .cafe-highlight {
      margin-top: 10px; background: var(--amber-soft); color: #92400E;
      border-radius: 12px; padding: 10px 13px; font-size: 13.5px; font-weight: 700;
    }
    .info-lines { display: grid; gap: 7px; margin-top: 10px; font-size: 14px; color: var(--muted); }
    .info-lines strong { color: var(--ink); }
    @media (max-width: 920px) {
      body { padding: 14px 14px 26px; }
      .pill-nav { border-radius: 20px; padding: 12px 16px; flex-wrap: wrap; gap: 8px; }
      .brand { flex-wrap: wrap; font-size: 17px; }
      nav { display: none; }
      .bento-hero, .bento-card { padding: 20px 18px; }
      h1 { font-size: 27px; }
      .hero-actions { flex-wrap: wrap; }
      .bento-top, .bento-bottom, .time-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="shell">
    <header class="pill-nav">
      <div class="brand">
        <span>햇살마을교회</span>
        <span class="brand-badge">양식 5번 — 다음세대 및 마을 사랑방 벤토형</span>
      </div>
      <nav>
        <a href="#bento">한눈에 보기</a>
        <a href="#kids">아이와 첫 방문</a>
        <a href="#sermon">주일 말씀</a>
        <a href="#cafe">주중 열린 북카페</a>
      </nav>
      <a class="cta-pill" href="#kids">아이 동반 방문 안내</a>
    </header>

    <section class="bento-top" id="bento">
      <div class="bento-hero">
        <div>
          <span class="chip">복잡한 메뉴 클릭 없이 6칸 카드로 한눈에 보는 교회</span>
          <h1>아이 울음소리도 기쁨이 되는,<br />온 가족에게 열려 있는 이웃 교회</h1>
          <p class="hero-copy">
            유모차를 끌고 처음 방문하는 젊은 부모님부터 주중 쉼터를 찾는 동네 이웃까지, 필요한 안내를 카드 한 장씩 직관적으로 담았습니다.
          </p>
          <div class="family-badges">
            <span class="f-badge">1층 유모차 무턱 진입 및 수유실</span>
            <span class="f-badge">11시 부모님과 자녀 동시 예배</span>
            <span class="f-badge">본관 앞 평지 주차 40대</span>
          </div>
        </div>
        <div class="hero-actions">
          <a class="btn-sky" href="#visit">이번 주일 방문 및 주차 안내</a>
          <a class="btn-white" href="#bulletin">이번 주 한글 주보 열기</a>
        </div>
      </div>

      <div class="right-stack">
        <div class="bento-card sky-fill" id="visit">
          <div class="card-kicker">SUNDAY SCHEDULE</div>
          <h2>부모님과 아이가 같은 시간에 예배합니다</h2>
          <div class="time-grid">
            <div class="time-box"><strong>오전 09:00 1부 예배</strong><span>본당 2층 조용한 경건예배</span></div>
            <div class="time-box"><strong>오전 11:00 온가족 2부</strong><span>본당 및 유튜브 생중계</span></div>
            <div class="time-box"><strong>오전 11:00 영유아, 초등</strong><span>1층 자모실 및 2층 키즈홀</span></div>
            <div class="time-box"><strong>오후 01:30 청소년, 청년</strong><span>3층 비전홀 소그룹 모임</span></div>
          </div>
        </div>

        <div class="bento-card" id="sermon">
          <div class="card-kicker">1-MINUTE SERMON</div>
          <h2>먼저 달려와 안아 주시는 아버지의 집</h2>
          <p style="font-size: 14.5px; color: var(--muted);">누가복음 15장 11절~24절 | 유튜브 설교 다시 보기와 가정 식탁 대화 질문 2가지를 함께 보실 수 있습니다.</p>
        </div>
      </div>
    </section>

    <section class="bento-bottom">
      <article class="bento-card" id="kids">
        <div class="card-kicker">NEXT GENERATION</div>
        <h2>연령별 주일학교 안내</h2>
        <p style="font-size: 14px; color: var(--muted);">첫 방문 시 1층 안내 데스크에서 담당 교역자가 각 연령 부서실까지 함께 동행합니다.</p>
        <div class="dept-row">
          <span class="dept-tag">영아 및 유치부 (1~7세)</span>
          <span class="dept-tag">어린이부 (초1~6)</span>
          <span class="dept-tag">청소년부</span>
        </div>
      </article>

      <article class="bento-card" id="cafe">
        <div class="card-kicker">OPEN NEIGHBORHOOD</div>
        <h2>주중 열린 마을 북카페</h2>
        <p style="font-size: 14px; color: var(--muted);">교회 등록 여부와 관계없이 동네 주민과 학부모 누구나 머물며 책을 읽을 수 있는 열린 공간입니다.</p>
        <div class="cafe-highlight">화요일~토요일 오전 10:00 ~ 오후 05:00 무료 개방</div>
      </article>

      <article class="bento-card" id="bulletin">
        <div class="card-kicker">BULLETIN &amp; CONTACT</div>
        <h2>주간 소식 및 오시는 길</h2>
        <div class="info-lines">
          <div><strong>한글 주보:</strong> 매주 토요일 저녁 홈페이지 자동 게시</div>
          <div><strong>교회 위치:</strong> 도로명 주소 및 버스 정류장 입력란</div>
          <div><strong>대표 문의:</strong> 010-****-**** | 담임목사 성함 입력란</div>
        </div>
      </article>
    </section>
  </div>
</body>
</html>
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
방금 적용한 교회 홈페이지 디자인 양식이 아래 5가지 안전 및 품질 기준을 모두 충족하는지 실제 코드로 점검해 보고해 주세요.
1. 내가 선택한 양식 번호(1~5번) 고유의 첫 화면 레이아웃 구조, 색상 변수, 기준 글자 크기(16px~17px)가 단순 색상 교체가 아니라 구조적으로 정확히 반영되었는가?
2. 내가 알려 주지 않은 가상의 인물 실명이나 실제로 전화를 걸 수 있는 임의 숫자 전화번호(010-XXXX-XXXX 등), 가짜 헌금 계좌번호가 코드와 초기 데이터 어디에도 단 1건도 들어 있지 않은가?
3. 한국어 제목과 안내 문구에 어절 단위 줄바꿈(word-break: keep-all)이 적용되어 단어가 어색하게 한 글자씩 잘리지 않는가?
4. 스마트폰 폭(375px~430px)에서 화면을 열었을 때 가로 스크롤이나 글자 겹침 없이 예배 시간, 설교, 주보, 오시는 길 카드가 1열로 또렷하게 읽히는가?
5. 다크 배경 영역이나 강조 배지 위의 모든 한글 텍스트가 어르신들도 눈부심이나 흐릿함 없이 읽을 수 있는 명도 대비(4.5:1 이상)를 확보했는가?
```
~~~~~
