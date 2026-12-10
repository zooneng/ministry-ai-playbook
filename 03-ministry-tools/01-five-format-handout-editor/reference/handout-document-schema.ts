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
