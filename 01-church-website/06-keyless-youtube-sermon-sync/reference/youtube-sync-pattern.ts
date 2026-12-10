const FALLBACK_CHANNEL_VIDEOS_URL =
  "https://www.youtube.com/@examplechurch/videos";

export const NON_SERMON_TITLE_RE =
  /(찬양대|성가대|특송|찬양율동|가족찬양제|성탄동영상|워십|율동|발표회|축하영상|찬양제|헌금송|봉헌송|특주|중창|독창|합창|연주|꽁트|촌극|성극|연극|홍보영상|스케치)/i;

const BIBLE_BOOK_RULES: readonly (readonly [string, string])[] = [
  ["사무엘상", "사무엘상"], ["삼상", "사무엘상"], ["사무엘하", "사무엘하"], ["삼하", "사무엘하"],
  ["열왕기상", "열왕기상"], ["왕상", "열왕기상"], ["열왕기하", "열왕기하"], ["왕하", "열왕기하"],
  ["역대상", "역대상"], ["대상", "역대상"], ["역대하", "역대하"], ["대하", "역대하"],
  ["고린도전서", "고린도전서"], ["고전", "고린도전서"], ["고린도후서", "고린도후서"], ["고후", "고린도후서"],
  ["데살로니가전서", "데살로니가전서"], ["살전", "데살로니가전서"], ["데살로니가후서", "데살로니가후서"], ["살후", "데살로니가후서"],
  ["디모데전서", "디모데전서"], ["딤전", "디모데전서"], ["디모데후서", "디모데후서"], ["딤후", "디모데후서"],
  ["베드로전서", "베드로전서"], ["벧전", "베드로전서"], ["베드로후서", "베드로후서"], ["벧후", "베드로후서"],
  ["요한일서", "요한일서"], ["요일", "요한일서"], ["요한이서", "요한이서"], ["요이", "요한이서"],
  ["요한삼서", "요한삼서"], ["요삼", "요한삼서"], ["요한계시록", "요한계시록"], ["계시록", "요한계시록"],
  ["예레미야애가", "예레미야애가"], ["창세기", "창세기"], ["출애굽기", "출애굽기"], ["레위기", "레위기"],
  ["민수기", "민수기"], ["신명기", "신명기"], ["여호수아", "여호수아"], ["사사기", "사사기"],
  ["룻기", "룻기"], ["에스라", "에스라"], ["느헤미야", "느헤미야"], ["에스더", "에스더"],
  ["욥기", "욥기"], ["시편", "시편"], ["잠언", "잠언"], ["전도서", "전도서"], ["아가", "아가"],
  ["이사야", "이사야"], ["예레미야", "예레미야"], ["에스겔", "에스겔"], ["다니엘", "다니엘"],
  ["호세아", "호세아"], ["요엘", "요엘"], ["아모스", "아모스"], ["오바댜", "오바댜"], ["요나", "요나"],
  ["미가", "미가"], ["나훔", "나훔"], ["하박국", "하박국"], ["스바냐", "스바냐"], ["학개", "학개"],
  ["스가랴", "스가랴"], ["말라기", "말라기"], ["마태복음", "마태복음"], ["마가복음", "마가복음"],
  ["누가복음", "누가복음"], ["요한복음", "요한복음"], ["사도행전", "사도행전"], ["로마서", "로마서"],
  ["갈라디아서", "갈라디아서"], ["에베소서", "에베소서"], ["빌립보서", "빌립보서"], ["골로새서", "골로새서"],
  ["디도서", "디도서"], ["빌레몬서", "빌레몬서"], ["히브리서", "히브리서"], ["야고보서", "야고보서"], ["유다서", "유다서"],
  ["창", "창세기"], ["출", "출애굽기"], ["레", "레위기"], ["민", "민수기"], ["신", "신명기"],
  ["수", "여호수아"], ["삿", "사사기"], ["룻", "룻기"], ["스", "에스라"], ["느", "느헤미야"],
  ["에", "에스더"], ["욥", "욥기"], ["시", "시편"], ["잠", "잠언"], ["전", "전도서"], ["아", "아가"],
  ["사", "이사야"], ["렘", "예레미야"], ["애", "예레미야애가"], ["겔", "에스겔"], ["단", "다니엘"],
  ["호", "호세아"], ["욜", "요엘"], ["암", "아모스"], ["옵", "오바댜"], ["욘", "요나"], ["미", "미가"],
  ["나", "나훔"], ["합", "하박국"], ["습", "스바냐"], ["학", "학개"], ["슥", "스가랴"], ["말", "말라기"],
  ["마", "마태복음"], ["막", "마가복음"], ["눅", "누가복음"], ["요", "요한복음"], ["행", "사도행전"],
  ["롬", "로마서"], ["갈", "갈라디아서"], ["엡", "에베소서"], ["빌", "빌립보서"], ["골", "골로새서"],
  ["딛", "디도서"], ["몬", "빌레몬서"], ["히", "히브리서"], ["약", "야고보서"], ["유", "유다서"], ["계", "요한계시록"],
];

const MULTI_CHAR_BOOKS = BIBLE_BOOK_RULES.filter(([k]) => k.length >= 2)
  .map(([k]) => k)
  .join("|");
const SINGLE_CHAR_BOOKS = BIBLE_BOOK_RULES.filter(([k]) => k.length === 1)
  .map(([k]) => k)
  .join("|");

const CITATION_RE = new RegExp(
  `(?<![가-힣A-Za-z0-9])(` +
    `(?:${MULTI_CHAR_BOOKS})\\s*\\d{1,3}(?:\\s*(?:장|편|:|\\s)\\s*\\d{1,3}(?:\\s*[-~]\\s*\\d{1,3})*\\s*절?|\\s*(?:장|편))` +
    `|` +
    `(?:${SINGLE_CHAR_BOOKS})\\s*\\d{1,3}\\s*(?::\\s*\\d{1,3}(?:\\s*[-~]\\s*\\d{1,3})*\\s*절?|(?:장|편)(?:\\s*\\d{1,3}(?:\\s*[-~]\\s*\\d{1,3})*\\s*절?)?)` +
    `)`,
  "u"
);

const PREACHER_RE =
  /([가-힣]{2,4})\s*(담임목사|원로목사|부목사|목사|강도사|전도사|선교사|교수|장로)(?:님)?/u;

export interface RawChannelVideo {
  readonly videoId: string;
  readonly title: string;
  readonly durationSec: number;
}

export interface ParsedSermonHeadline {
  readonly cleanTitle: string;
  readonly scripture: string;
  readonly preacher: string;
  readonly serviceType: string;
  readonly date: string | null;
}

export function resolveChannelVideosUrl(rawUrl: string | undefined): string {
  const trimmed = (rawUrl ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return FALLBACK_CHANNEL_VIDEOS_URL;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      host !== "www.youtube.com" &&
      host !== "youtube.com" &&
      host !== "m.youtube.com"
    ) {
      return FALLBACK_CHANNEL_VIDEOS_URL;
    }
    const cleanPath = parsed.pathname.replace(
      /\/(videos|featured|streams|playlists)\/?$/i,
      ""
    );
    return `https://www.youtube.com${cleanPath}/videos`;
  } catch {
    return FALLBACK_CHANNEL_VIDEOS_URL;
  }
}

export function validateYoutubeVideoIdOrUrl(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1).split("/")[0] ?? "";
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (
      host === "www.youtube.com" ||
      host === "youtube.com" ||
      host === "m.youtube.com"
    ) {
      const vParam = parsed.searchParams.get("v");
      if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) return vParam;
      const liveMatch = /^\/(?:live|shorts|embed)\/([A-Za-z0-9_-]{11})/.exec(
        parsed.pathname
      );
      return liveMatch?.[1] ?? null;
    }
    return null;
  } catch {
    return null;
  }
}

function extractBalancedJsonObject(source: string, openBraceIdx: number): string {
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = openBraceIdx; i < source.length; i += 1) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        return source.slice(openBraceIdx, i + 1);
      }
    }
  }
  throw new Error("유튜브 채널 초기 JSON 블록 경계를 찾지 못했습니다.");
}

export function extractYtInitialDataFromHtml(html: string): unknown {
  if (html.length > 6 * 1024 * 1024) {
    throw new Error("유튜브 응답 본문 크기가 허용 한도를 초과했습니다.");
  }
  const markers = [
    "var ytInitialData = ",
    'window["ytInitialData"] = ',
    "window['ytInitialData'] = ",
  ];
  let jsonStart = -1;
  for (const m of markers) {
    const idx = html.indexOf(m);
    if (idx >= 0) {
      const braceIdx = html.indexOf("{", idx + m.length);
      if (braceIdx >= 0 && braceIdx - (idx + m.length) < 16) {
        jsonStart = braceIdx;
        break;
      }
    }
  }
  if (jsonStart < 0) {
    throw new Error("유튜브 채널 초기 데이터를 해석하지 못했습니다.");
  }
  return JSON.parse(extractBalancedJsonObject(html, jsonStart)) as unknown;
}

function parseDurationSeconds(dur: string): number {
  if (!dur) return 0;
  const parts = dur.trim().split(":").map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] ?? 0;
}

export function collectVideosFromInitialData(
  node: unknown,
  out: RawChannelVideo[]
): void {
  if (!node || typeof node !== "object") return;
  const rec = node as Record<string, unknown>;

  const richContent = (
    rec.richItemRenderer as
      | { readonly content?: Record<string, unknown> }
      | undefined
  )?.content;

  if (richContent?.lockupViewModel) {
    const lockup = richContent.lockupViewModel as {
      readonly contentId?: string;
      readonly metadata?: {
        readonly lockupMetadataViewModel?: {
          readonly title?: { readonly content?: string };
        };
      };
      readonly contentImage?: {
        readonly thumbnailViewModel?: {
          readonly overlays?: readonly {
            readonly thumbnailBottomOverlayViewModel?: {
              readonly badges?: readonly {
                readonly thumbnailBadgeViewModel?: { readonly text?: string };
              }[];
            };
          }[];
        };
      };
    };
    const videoId = lockup.contentId ?? "";
    const title =
      lockup.metadata?.lockupMetadataViewModel?.title?.content ?? "";
    const dur =
      lockup.contentImage?.thumbnailViewModel?.overlays?.[0]
        ?.thumbnailBottomOverlayViewModel?.badges?.[0]?.thumbnailBadgeViewModel
        ?.text ?? "";
    if (/^[A-Za-z0-9_-]{11}$/.test(videoId) && title) {
      out.push({ videoId, title, durationSec: parseDurationSeconds(dur) });
    }
    return;
  }

  if (richContent?.videoRenderer) {
    const renderer = richContent.videoRenderer as {
      readonly videoId?: string;
      readonly title?: {
        readonly runs?: readonly { readonly text?: string }[];
        readonly simpleText?: string;
      };
      readonly lengthText?: { readonly simpleText?: string };
    };
    const videoId = renderer.videoId ?? "";
    const title =
      renderer.title?.runs?.map((r) => r.text ?? "").join("") ??
      renderer.title?.simpleText ??
      "";
    const dur = renderer.lengthText?.simpleText ?? "";
    if (/^[A-Za-z0-9_-]{11}$/.test(videoId) && title) {
      out.push({ videoId, title, durationSec: parseDurationSeconds(dur) });
    }
    return;
  }

  for (const val of Object.values(rec)) {
    if (Array.isArray(val)) {
      for (const item of val) collectVideosFromInitialData(item, out);
    } else if (val && typeof val === "object") {
      collectVideosFromInitialData(val, out);
    }
  }
}

export function parseYoutubeSermonHeadline(
  rawHeadline: string,
  options?: {
    readonly churchName?: string;
    readonly defaultPreacher?: string;
    readonly fallbackIsoDate?: string | null;
  }
): ParsedSermonHeadline {
  let working = rawHeadline.replace(/#[^\s#,]+/g, " ").replace(/\s+/g, " ").trim();

  let date: string | null = options?.fallbackIsoDate ?? null;
  const dateMatch = working.match(
    /(20\d{2})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*[.일]?/
  );
  if (dateMatch && dateMatch.index !== undefined) {
    date = `${dateMatch[1]}-${dateMatch[2].padStart(2, "0")}-${dateMatch[3].padStart(2, "0")}`;
    working = `${working.slice(0, dateMatch.index)} ${working.slice(
      dateMatch.index + dateMatch[0].length
    )}`.trim();
  }

  let serviceType = "주일예배";
  if (/오후|찬양예배|헌신예배/.test(rawHeadline)) serviceType = "오후예배";
  else if (/수요/.test(rawHeadline)) serviceType = "수요예배";
  else if (/금요|심야|철야/.test(rawHeadline)) serviceType = "금요기도회";
  else if (/새벽|특새/.test(rawHeadline)) serviceType = "새벽기도회";
  else if (/청년/.test(rawHeadline)) serviceType = "청년부예배";
  else if (/부흥|성회|사경회|특별|임직/.test(rawHeadline)) serviceType = "특별집회";

  let preacher = options?.defaultPreacher ?? "";
  const pm = working.match(PREACHER_RE);
  if (pm && pm.index !== undefined) {
    preacher = `${pm[1]} ${pm[2]}`;
    working = `${working.slice(0, pm.index)} ${working.slice(
      pm.index + pm[0].length
    )}`.trim();
  }

  let scripture = "";
  const cm = working.match(CITATION_RE);
  if (cm && cm.index !== undefined) {
    scripture = cm[1].replace(/\s+/g, " ").trim();
    for (const [abbr, full] of BIBLE_BOOK_RULES) {
      if (!scripture.startsWith(abbr)) continue;
      const rest = scripture.slice(abbr.length);
      if (rest.startsWith(" ") || /^[0-9]/.test(rest)) {
        scripture = `${full} ${rest.trim()}`;
        break;
      }
    }
    working = `${working.slice(0, cm.index)} ${working.slice(
      cm.index + cm[0].length
    )}`.trim();
  }

  const churchToken = options?.churchName?.trim();
  if (churchToken) {
    const escaped = churchToken.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    working = working.replace(new RegExp(escaped, "g"), " ");
  }

  const cleanTitle =
    working
      .replace(/(?:주일\s*대예배|주일\s*예배|오전\s*예배|오후\s*예배|수요\s*예배)/g, " ")
      .replace(/[\[\]()|｜"“”'‘’]/g, " ")
      .replace(/^[\s\-–—/_.,:]+|[\s\-–—/_.,:]+$/g, "")
      .replace(/\s+/g, " ")
      .trim() || rawHeadline.trim();

  return { cleanTitle, scripture, preacher, serviceType, date };
}
