# 원클릭 AI 학습 통합본 — API 키 없는 유튜브 `@채널주소` 원클릭 설교 동기화 및 예배 자동 분류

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

1. **교회 유튜브 주소 및 실제 제목 예시**: 교회 유튜브 채널 주소(`https://www.youtube.com/@...`)와 최근 올라온 설교 영상 제목 2~3개를 알려 달라고 요청해 제목 구분 기호(`|`, `/`, `[]`)를 맞추십시오.
2. **우리 교회 예배 분류 탭**: 홈페이지 설교 게시판에서 나눌 예배 이름(`주일예배`, `오후예배`, `수요예배`, `금요기도회`, `새벽기도회`, `청년부예배`, `특별집회`)을 확인하십시오.
3. **기본 설교자 표기**: 영상 제목에 설교자 이름이 생략된 경우 기본으로 채워 넣을 담임목사님 성함과 직분을 확인하십시오.

---

## 2. `[필수 핵심]` 동기화 및 `SSRF` 보안 설계 규칙

1. **유튜브 공식 호스트 화이트리스트 검증** (`SSRF` 원천 차단):
   - 채널 URL을 관리자 설정에서 입력받으므로 `resolveChannelVideosUrl`에서 `www.youtube.com`, `youtube.com`, `m.youtube.com` 세 도메인만 허용하고 그 외 내부 IP나 외부 주소는 즉시 차단합니다.
   - 주소 끝에 `/featured`, `/streams`, `/playlists`가 붙어 있어도 자동으로 제거한 뒤 `/videos` 경로로 정규화합니다.
2. **유튜브 이중 렌더러 구조 동시 탐색**:
   - 유튜브 응답 HTML에서 `extractYtInitialDataFromHtml`로 초기 JSON을 추출한 뒤 신형 `lockupViewModel`과 구형 `videoRenderer` 두 노드를 모두 순회(`collectVideosFromInitialData`)해야 누락이 생기지 않습니다.
3. **찬양대 필터링 및 기존 수동 편집본 보호**:
   - 이미 등록된 `videoId`는 건너뛰어 목회자가 수동으로 다듬어 둔 기존 설교 제목이나 본문 표기가 재동기화 때 덮어써지지 않게 보호합니다.
   - `NON_SERMON_TITLE_RE` 정규식에 해당하고 `"설교"` 단어가 없는 찬양대, 특송, 행사 영상 및 `10분` 미만 짧은 클립은 자동 동기화에서 제외합니다.

---

## 3. `[선택 확장]` 생방송 직후 단건 링크 즉시 불러오기 (`oEmbed`)

- 주일 예배 생방송이 방금 끝난 직후에는 유튜브 `/videos` 탭에 색인되기까지 시간이 걸릴 수 있으므로 개별 영상 주소를 붙여넣어 `youtube.com/oembed`로 제목을 즉시 가져오는 단건 등록 보조 버튼을 함께 두면 편리합니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/youtube-sync-pattern.ts`

```ts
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
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
유튜브 설교 자동 동기화 기능을 아래 5가지 기준으로 점검해 주세요.
1) 우리 교회 유튜브 채널의 실제 영상 제목 규칙에서 설교 제목, 성경 본문, 설교자, 날짜, 예배 구분이 정확히 분리되는가?
2) 채널에 올라온 찬양대, 특송, 헌금송, 5분 미만 홍보 쇼츠 영상이 설교 목록에서 자동으로 제외되는가?
3) 이미 등록되어 수동으로 다듬어 둔 기존 설교 게시글이 재동기화 시 덮어써지거나 중복 추가되지 않는가?
4) youtube.com 도메인이 아닌 외부 임의 URL을 채널 주소 칸에 넣었을 때 서버 요청(SSRF)이 차단되는가?
5) 유튜브 채널 주소 뒤에 /featured나 /streams가 붙어 있어도 정상적으로 /videos 목록을 읽어 오는가?
```
~~~~~
