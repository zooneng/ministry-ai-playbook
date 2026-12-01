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

export function sanitizeAllowedInlineHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<(?:script|iframe|object|embed|style|link|meta)\b[\s\S]*?>[\s\S]*?<\/(?:script|iframe|object|embed|style)>/gi, "")
    .replace(/<(?:script|iframe|object|embed|style|link|meta)\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(?:href|src)\s*=\s*["']\s*(?:javascript:|data:text\/html)[^"']*["']/gi, "");
}
