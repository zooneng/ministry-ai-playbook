# 원클릭 AI 학습 통합본 — 사역 유인물 5종 포맷(`PDF`, `HWPX`, `DOCX`, `Pages`, `MD`) 동시 변환 스키마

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

## 1. 사전 확인 질문 (구현 전 사역자에게 먼저 질문할 것)

1. **주력 내보내기 포맷**: 5종 포맷(`PDF`, `HWPX`, `DOCX`, `Pages`, `Markdown`)을 모두 지원할까요, 아니면 교회에서 주로 쓰는 `PDF`와 한글(`HWPX`) 두 가지를 우선 구현할까요?
2. **실행 형태**: 데스크톱 편집기 앱(`Electron` 및 `React`)으로 만들지, 마크다운 원고를 넣으면 유인물 파일들을 한 번에 뽑아 주는 터미널 변환 도구(`CLI`)로 만들지 확인하십시오.

---

## 2. `[필수 핵심]` 단일 원본 블록 스키마 및 포맷 매핑 규칙

1. **자유 HTML 대신 불변 블록 유니온 사용** (`MinistryDocumentBlock`):
   - 무작위 중첩 `<div>`를 그대로 파싱해 한글(`HWPX`)이나 워드(`DOCX`)로 바꾸려 하면 표와 여백이 깨집니다. 반드시 `reference/handout-document-schema.ts`의 6대 핵심 블록(`heading`, `paragraph`, `list`, `callout`, `table`, `box-row`)으로 정규화한 뒤 각 포맷 렌더러로 분기합니다.
2. **한글 `HWPX` 및 워드 `DOCX` 표 매핑** (`OWPML XML`, `OpenXML`):
   - `TableBlock`의 머리글 행(`showHeader`), 줄무늬 배경(`alternatingRows`), 셀 정렬(`cellAlign`) 속성을 `HWPX`의 `<hp:tbl>`과 `DOCX`의 `<w:tbl>` 양쪽에 1대1로 매핑합니다.
   - `CalloutBlock` (성경 본문 상자나 핵심 요약 상자)은 한글과 워드에서 배경색과 좌측 강조 테두리가 지정된 1칸 표로 변환하면 모든 오피스 프로그램에서 인쇄 모양이 동일하게 유지됩니다.
3. **인쇄 규격 토큰 통일** (`A4` 밀리미터 단위):
   - 글자 크기(`pt`)와 네 방향 여백(`marginTopMm`, `marginBottomMm`, `marginLeftMm`, `marginRightMm`)을 픽셀이 아닌 물리 단위(`mm`, `pt`)로 저장해 화면 미리보기와 실제 종이 인쇄 줄바꿈이 어긋나지 않게 고정합니다.
4. **인라인 HTML 정제 및 데스크톱 렌더러 격리** (`XSS` 및 `Electron` 보안):
   - 블록 내부의 `html` 필드를 화면에 렌더링하기 전에 반드시 허용된 서식 태그(`b`, `strong`, `i`, `em`, `u`, `s`, `br`, `span`) 외의 `<script>`, `<iframe>`, `on*=` 이벤트 속성, `javascript:` 주소를 모두 제거(`sanitizeAllowedInlineHtml`)합니다.
   - `Electron` 데스크톱 앱으로 구성할 때는 `BrowserWindow`의 `webPreferences`에 반드시 `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`를 강제해 외부 문서 열람 시 시스템 명령 실행을 원천 차단합니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/handout-document-schema.ts`

```ts
export const HANDOUT_SCHEMA_VERSION = "2.1.0" as const;

export type ExportFormat = "pdf" | "hwpx" | "docx" | "pages" | "md";
export type PaperStandard = "a4" | "letter";
export type PageOrientationMode = "portrait" | "landscape";
export type TextAlign = "left" | "center" | "right" | "justify";
export type CalloutTone = "slate" | "blue" | "amber" | "teal";

export interface DocumentStyleTokens {
  readonly paper: PaperStandard;
  readonly orientation: PageOrientationMode;
  readonly fontPreset: "sans" | "serif";
  readonly fontSizePt: number;
  readonly lineHeight: number;
  readonly marginTopMm: number;
  readonly marginBottomMm: number;
  readonly marginLeftMm: number;
  readonly marginRightMm: number;
  readonly blockGapMm: number;
}

export interface HeadingBlock {
  readonly id: string;
  readonly kind: "heading";
  readonly level: 1 | 2 | 3;
  readonly html: string;
  readonly align?: TextAlign;
}

export interface ParagraphBlock {
  readonly id: string;
  readonly kind: "paragraph";
  readonly html: string;
  readonly styleRole?: "body" | "subtitle" | "caption" | "footnote";
  readonly align?: TextAlign;
  readonly columns?: 1 | 2;
}

export interface ListBlock {
  readonly id: string;
  readonly kind: "list";
  readonly listType: "bullet" | "ordered" | "checklist";
  readonly itemsHtml: readonly string[];
  readonly checkedList?: readonly boolean[];
}

export interface CalloutBlock {
  readonly id: string;
  readonly kind: "callout";
  readonly tone: CalloutTone;
  readonly titleHtml: string;
  readonly bodyHtml: string;
}

export interface TableBlock {
  readonly id: string;
  readonly kind: "table";
  readonly style: "header-shaded" | "minimal" | "grid" | "key-value";
  readonly showHeader: boolean;
  readonly alternatingRows?: boolean;
  readonly cellAlign?: "left" | "center" | "right";
  readonly headersHtml: readonly string[];
  readonly rowsHtml: readonly (readonly string[])[];
}

export interface BoxRowBlock {
  readonly id: string;
  readonly kind: "box-row";
  readonly boxStyle: "solid" | "tinted" | "dashed" | "rounded";
  readonly connector: "none" | "arrow";
  readonly boxesTitleHtml: readonly string[];
  readonly boxesBodyHtml: readonly string[];
}

export type MinistryDocumentBlock =
  | HeadingBlock
  | ParagraphBlock
  | ListBlock
  | CalloutBlock
  | TableBlock
  | BoxRowBlock;

export interface MinistryHandoutDocument {
  readonly schemaVersion: typeof HANDOUT_SCHEMA_VERSION;
  readonly title: string;
  readonly subtitle?: string;
  readonly style: DocumentStyleTokens;
  readonly blocks: readonly MinistryDocumentBlock[];
}

export const DEFAULT_A4_MINISTRY_STYLE: DocumentStyleTokens = {
  paper: "a4",
  orientation: "portrait",
  fontPreset: "sans",
  fontSizePt: 10.5,
  lineHeight: 1.55,
  marginTopMm: 14,
  marginBottomMm: 14,
  marginLeftMm: 15,
  marginRightMm: 15,
  blockGapMm: 3.5,
};

const ALLOWED_INLINE_TAGS = new Set([
  "b",
  "strong",
  "i",
  "em",
  "u",
  "s",
  "code",
  "mark",
  "sub",
  "sup",
  "br",
  "span",
  "bdi",
  "a",
]);

export function sanitizeAllowedInlineHtml(rawHtml: string): string {
  const withoutCommentsAndContainers = rawHtml
    .replace(/<!--[\s\S]*?(?:-->|$)/g, "")
    .replace(
      /<(script|iframe|object|embed|style|svg|math|form)\b[\s\S]*?(?:<\/\1>|$)/gi,
      ""
    );

  let out = "";
  const tokenRe = /<(\/?)([a-zA-Z0-9-]+)([^>]*)>|[<>]/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(withoutCommentsAndContainers)) !== null) {
    out += withoutCommentsAndContainers.slice(lastIndex, match.index);
    lastIndex = tokenRe.lastIndex;

    const full = match[0];
    if (full === "<") {
      out += "&lt;";
      continue;
    }
    if (full === ">") {
      out += "&gt;";
      continue;
    }

    const slash = match[1] ?? "";
    const tag = (match[2] ?? "").toLowerCase();
    const rawAttrs = match[3] ?? "";

    if (!ALLOWED_INLINE_TAGS.has(tag)) continue;
    if (slash) {
      if (tag !== "br") out += `</${tag}>`;
      continue;
    }
    if (tag === "br") {
      out += "<br />";
      continue;
    }

    const safeAttrs: string[] = [];
    if (tag === "span" || tag === "bdi") {
      const classMatch = /\bclass\s*=\s*["']([A-Za-z0-9 _-]+)["']/i.exec(rawAttrs);
      if (classMatch) safeAttrs.push(`class="${classMatch[1]}"`);
      const langMatch = /\blang\s*=\s*["']([A-Za-z-]+)["']/i.exec(rawAttrs);
      if (langMatch) safeAttrs.push(`lang="${langMatch[1]}"`);
      const dirMatch = /\bdir\s*=\s*["'](ltr|rtl|auto)["']/i.exec(rawAttrs);
      if (dirMatch) safeAttrs.push(`dir="${dirMatch[1].toLowerCase()}"`);
    } else if (tag === "a") {
      const hrefMatch = /\bhref\s*=\s*["']([^"']+)["']/i.exec(rawAttrs);
      const rawHref = (hrefMatch?.[1] ?? "").trim();
      if (
        /^(?:https?:\/\/|mailto:|\/(?![/\\]))/i.test(rawHref) &&
        !/[\s<>\\]/.test(rawHref)
      ) {
        safeAttrs.push(`href="${rawHref}"`, 'rel="noopener noreferrer"');
      }
    }
    out += safeAttrs.length > 0 ? `<${tag} ${safeAttrs.join(" ")}>` : `<${tag}>`;
  }

  out += withoutCommentsAndContainers.slice(lastIndex);
  return out;
}
```

====================================================================
[최종 완료 점검표]
====================================================================

문서 내보내기 구현 후 아래 5가지 기준을 검증시키십시오.

```text
다중 포맷 유인물 변환기를 아래 5가지 기준으로 점검해 주세요.
1) 제목, 본문, 체크리스트, 강조 상자(Callout), 표, 흐름 상자(BoxRow) 6가지 블록이 PDF와 한글(HWPX), 워드(DOCX) 모두에서 누락 없이 변환되는가?
2) 강조 상자와 도식 상자가 한글이나 워드에서 열었을 때 테두리와 배경색이 깨지지 않는 1칸 표 구조로 안전하게 매핑되었는가?
3) A4 용지 기준 상하좌우 여백이 밀리미터(mm) 단위로 정확히 반영되어 인쇄 시 오른쪽 끝 글자가 잘리지 않는가?
4) 한글 문서(HWPX) 내부 XML 엔티티(&, <, >)가 이스케이프 처리되어 특수기호가 들어간 성구에서도 파일 열기 오류가 나지 않는가?
5) 연속으로 여러 문서를 PDF로 내보낼 때 브라우저 인스턴스를 재사용하여 변환 지연이 발생하지 않는가?
```
~~~~~
