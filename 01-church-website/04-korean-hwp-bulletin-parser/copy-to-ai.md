# 원클릭 AI 학습 통합본 — 한국 교회 주보 한글 파일(`.hwp`, `.hwpx`) 자동 추출 및 일정 연동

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

1. **우리 교회 주보 샘플 파일 요청**: 교회마다 소제목 표기(`교회소식` 대 `알림`, `환영과 축하` 대 `교우동정`)가 조금씩 다르므로 최근 주보 `.hwp` 또는 `.hwpx` 파일 2~3개를 먼저 첨부해 달라고 요청하십시오.
2. **성도 실명 및 연락처 공개 범위**: 주보 속 새가족 이름, 생일, 병원 입원 및 심방 소식, 헌금 명단을 인터넷 공개 화면에 그대로 실을지, 성함 일부 가림(`김OO`) 처리하거나 제외할지 교회 방침을 먼저 확인하십시오.
3. **`[선택 확장]` 일정 및 팝업 자동 연동 여부**: 주보 게시판 등록 기능(`[필수 핵심]`)만 먼저 구현할지, 주보 속 날짜를 읽어 교회 일정표와 팝업 후보로 한 번에 넘겨주는 연동 창(`[선택 확장]`)까지 함께 넣을지 확인하십시오.

---

## 2. `[필수 핵심]` 한글 바이너리 해독 및 섹션 분리 규칙

1. **파일 확장자가 아닌 첫 바이트 시그니처로 포맷 판별**:
   - 행정 PC에서 `.hwpx` 파일 이름만 `.hwp`로 바꾸어 저장하는 일이 잦습니다. 반드시 `reference/hwp-hwpx-parser.ts`의 바이너리 헤더(`D0 CF 11 E0`이면 구형 `OLE2` 한글 5.0, `50 4B 03 04`이면 신형 `ZIP` 기반 `.hwpx` 또는 `.docx`)로 분기하십시오.
   - 구형 `.hwp` 해독은 임의로 축약하지 말고 `reference/hwp-hwpx-parser.ts`의 `extractTextFromHwp5Ole` (`DIFAT` -> `FAT` -> `MiniFAT` -> `BodyText/Section*` `tagId === 67` 문단 레코드 해독 및 `PrvText` 폴백, 암호 문서 감지) 로직을 그대로 사용하십시오.
2. **사설 영역 특수 글머리 기호 제거** (`stripPrivateUseGlyphs`):
   - 한글 전용 폰트의 글머리 기호(`U+E000–U+F8FF`)를 제거해 웹 브라우저에서 깨진 네모(`□`)가 나타나지 않게 정제합니다.
3. **다단 편집 주보의 표 순서 역전 보정**:
   - 한글 다단 편집 문서에서는 시각적으로 아래에 있는 `교회 일정` 표가 내부 `XML` 순서상 `축하합니다` 뒤에 섞여 나오는 경우가 있습니다. 날짜 정규식(`7월 3-4일`, `11. 29`)에 부합하고 경조사 키워드가 없는 줄은 `교회 일정` 칸으로 자동 회수하십시오.
4. **게시 전 권호 중복 점검과 압축 폭탄 차단 및 교인 전화번호 자동 마스킹**:
   - 추출한 예배일이나 권호(`제 N권 M호`)가 기존 주보와 겹치면 즉시 경고 배너를 띄워 지난주 파일을 잘못 올리는 실수를 막습니다.
   - 악성 압축 파일(`Zip Bomb`)로 서버 메모리가 고갈되지 않도록 `inflateRawSync` 호출 시 섹션당 `16MB`, 문서 전체 `32MB` 해제 상한을 강제하며 주보 본문 속 휴대전화 번호와 주민등록번호 패턴은 외부 보이스피싱 및 이단 수집을 막기 위해 기본 마스킹(`redactBulletinPersonalData`) 처리합니다.

---

## 3. `[선택 확장]` 일정, 팝업, 상단 알림바 원클릭 연동 (`BulletinSyncPlan`)

- 주보를 올리는 즉시 일정표나 팝업을 몰래 덮어쓰지 말고 추출된 일정 후보 목록을 모달 창으로 먼저 보여 준 뒤 담당자가 체크하고 **`최종 확인 후 추가하기`**를 누른 항목만 반영합니다.

---

## 4. 실제 교회 운영에서 발견된 주의사항

- **시작일 `일` 자가 생략된 묶음 날짜** (`7월 3-4일`): 한국 주보는 `7월 3일-4일` 대신 `7월 3-4일`로 적는 경우가 대부분이므로 앞 숫자 뒤에 `일` 자가 없어도 날짜 범위로 인식해야 합니다.
- **연말 12월 주보의 내년 1월 행사 연도 이월**: 11~12월 주보에 적힌 `1월 5일 신년특새`는 주보 발행 연도에 `+1년`을 더해야 과거 날짜로 잘못 등록되지 않습니다.
- **공개 저장소 개인정보 유출 주의**: 실제 교인 전화번호나 주소가 들어 있는 원본 `.hwp` 파일과 추출 `JSON` 데이터를 공개 `GitHub`에 커밋하지 않도록 `.gitignore`를 반드시 점검하십시오.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/hwp-hwpx-parser.ts`

```ts
import { inflateRawSync } from "node:zlib";

export interface ParsedBulletinDraft {
  readonly format: "hwp" | "hwpx" | "docx" | "txt";
  readonly rawLines: readonly string[];
  readonly worshipOrder: readonly string[];
  readonly churchNews: readonly string[];
  readonly churchSchedule: readonly string[];
  readonly celebrations: readonly string[];
}

export interface ProposedBulletinEvent {
  readonly key: string;
  readonly checked: boolean;
  readonly alreadyExists: boolean;
  readonly isPast: boolean;
  readonly date: string;
  readonly title: string;
  readonly timeText: string;
  readonly location: string;
  readonly description: string;
  readonly sourceText: string;
}

const OLE_MAGIC = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1] as const;
const ZIP_LOCAL_MAGIC = [0x50, 0x4b, 0x03, 0x04] as const;
const ENDOFCHAIN = 0xfffffffe;
const FREESECT = 0xffffffff;
const MAX_ZIP_ENTRIES = 200;
const MAX_DECOMPRESSED_SECTION_BYTES = 16 * 1024 * 1024; // 16 MB Zip-Bomb guard
const MAX_TOTAL_UNPACKED_BYTES = 32 * 1024 * 1024; // 32 MB total RAM cap

const HWP5_EXTENDED_CONTROLS = new Set([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
]);

function startsWith(buf: Buffer, sig: readonly number[]): boolean {
  if (buf.length < sig.length) return false;
  for (let i = 0; i < sig.length; i += 1) {
    if (buf[i] !== sig[i]) return false;
  }
  return true;
}

export function stripPrivateUseGlyphs(input: string): string {
  return input.replace(
    /[\uE000-\uF8FF]|[\u{F0000}-\u{FFFFD}]|[\u{100000}-\u{10FFFD}]/gu,
    ""
  );
}

function cleanExtractedLine(raw: string): string {
  return stripPrivateUseGlyphs(raw).replace(/[ \t]+/g, " ").trim();
}

function safeFromCodePoint(cp: number): string {
  return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff
    ? String.fromCodePoint(cp)
    : "";
}

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      safeFromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#([0-9]+);/g, (_, dec: string) =>
      safeFromCodePoint(parseInt(dec, 10))
    )
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

interface ZipEntryData {
  readonly name: string;
  readonly data: Buffer;
}

function readZipEntries(buf: Buffer): readonly ZipEntryData[] {
  let eocdOffset = -1;
  const minOffset = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= minOffset; i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error("유효한 압축 문서(HWPX, DOCX) 구조가 아닙니다.");
  }

  const totalEntries = Math.min(
    MAX_ZIP_ENTRIES,
    buf.readUInt16LE(eocdOffset + 10)
  );
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  const entries: ZipEntryData[] = [];
  let cumulativeBytes = 0;

  let ptr = cdOffset;
  for (let idx = 0; idx < totalEntries && ptr + 46 <= buf.length; idx += 1) {
    if (buf.readUInt32LE(ptr) !== 0x02014b50) break;
    const compressionMethod = buf.readUInt16LE(ptr + 10);
    const compressedSize = buf.readUInt32LE(ptr + 20);
    const fileNameLen = buf.readUInt16LE(ptr + 28);
    const extraLen = buf.readUInt16LE(ptr + 30);
    const commentLen = buf.readUInt16LE(ptr + 32);
    const localHeaderOffset = buf.readUInt32LE(ptr + 42);

    const name = buf
      .subarray(ptr + 46, ptr + 46 + fileNameLen)
      .toString("utf8");
    ptr += 46 + fileNameLen + extraLen + commentLen;

    if (localHeaderOffset + 30 > buf.length) continue;
    if (buf.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;

    const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > buf.length) continue;

    if (name.includes("..")) continue;
    const rawSlice = buf.subarray(dataStart, dataEnd);
    let unpackedSlice: Buffer | null = null;
    if (compressionMethod === 0) {
      if (rawSlice.length > MAX_DECOMPRESSED_SECTION_BYTES) {
        throw new Error("압축 해제 허용 용량을 초과한 문서입니다.");
      }
      unpackedSlice = rawSlice;
    } else if (compressionMethod === 8) {
      unpackedSlice = inflateRawSync(rawSlice, {
        maxOutputLength: MAX_DECOMPRESSED_SECTION_BYTES,
      });
    }
    if (unpackedSlice) {
      cumulativeBytes += unpackedSlice.length;
      if (cumulativeBytes > MAX_TOTAL_UNPACKED_BYTES) {
        throw new Error("문서 전체 해제 용량이 안전 상한(32MB)을 초과했습니다.");
      }
      entries.push({ name, data: unpackedSlice });
    }
  }
  return entries;
}

function extractXmlParagraphLines(xml: string): readonly string[] {
  const withBreaks = xml
    .replace(/<(?:hp:lineBreak|w:br)\b[^>]*\/?>/gi, "\n")
    .replace(/<(?:hp:tab|w:tab)\b[^>]*\/?>/gi, "  ")
    .replace(/<\/(?:hp:tc|w:tc)>/gi, "\n")
    .replace(/<\/(?:hp:tr|w:tr|hp:p|w:p)>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  return decodeXmlEntities(withBreaks)
    .split(/\r?\n/)
    .map(cleanExtractedLine)
    .filter((line) => line.length > 0);
}

function extractTextFromZipContainer(
  buf: Buffer,
  extHint: string
): { readonly format: "hwpx" | "docx"; readonly lines: readonly string[] } {
  const entries = readZipEntries(buf);
  const hwpxSections = entries
    .filter((e) => /^Contents\/section\d+\.xml$/i.test(e.name))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  if (hwpxSections.length > 0) {
    const lines: string[] = [];
    for (const sec of hwpxSections) {
      lines.push(...extractXmlParagraphLines(sec.data.toString("utf8")));
    }
    return { format: "hwpx", lines };
  }

  const docxMain = entries.find(
    (e) => e.name.toLowerCase() === "word/document.xml"
  );
  if (docxMain) {
    return {
      format: "docx",
      lines: extractXmlParagraphLines(docxMain.data.toString("utf8")),
    };
  }

  const prvTxt = entries.find((e) => /preview\/prvtext\.txt$/i.test(e.name));
  if (prvTxt) {
    const lines = prvTxt.data
      .toString("utf8")
      .split(/\r?\n/)
      .map(cleanExtractedLine)
      .filter(Boolean);
    return { format: extHint === ".docx" ? "docx" : "hwpx", lines };
  }

  throw new Error(
    "문서 내부에서 본문 섹션(Contents/section0.xml)을 찾지 못했습니다."
  );
}

interface OleDirectoryEntry {
  readonly id: number;
  readonly name: string;
  readonly objectType: number;
  readonly leftSibling: number;
  readonly rightSibling: number;
  readonly childId: number;
  readonly startSector: number;
  readonly streamSize: number;
}

function decodeHwpParaText(rec: Buffer): string {
  const wordCount = Math.floor(rec.length / 2);
  const chars: string[] = [];

  for (let i = 0; i < wordCount; i += 1) {
    const code = rec.readUInt16LE(i * 2);
    if (code === 0) continue;
    if (code === 10 || code === 13) {
      chars.push("\n");
      continue;
    }
    if (HWP5_EXTENDED_CONTROLS.has(code)) {
      if (code === 9) chars.push("  ");
      if (i + 7 < wordCount && rec.readUInt16LE((i + 7) * 2) === code) {
        i += 7;
      }
      continue;
    }
    if (code === 24) {
      chars.push("-");
      continue;
    }
    if (code === 30 || code === 31) {
      chars.push(" ");
      continue;
    }
    if (code < 32) continue;

    if (code >= 0xd800 && code <= 0xdbff && i + 1 < wordCount) {
      const low = rec.readUInt16LE((i + 1) * 2);
      if (low >= 0xdc00 && low <= 0xdfff) {
        const cp = ((code - 0xd800) << 10) + (low - 0xdc00) + 0x10000;
        chars.push(String.fromCodePoint(cp));
        i += 1;
        continue;
      }
    }
    chars.push(String.fromCharCode(code));
  }
  return chars.join("");
}

export function extractTextFromHwp5Ole(buf: Buffer): readonly string[] {
  if (buf.length < 512) {
    throw new Error("손상되었거나 너무 작은 HWP 파일입니다.");
  }

  const sectorShift = buf.readUInt16LE(30);
  const miniSectorShift = buf.readUInt16LE(32);
  const sectorSize = 1 << sectorShift;
  const miniSectorSize = 1 << miniSectorShift;

  const firstDirSector = buf.readUInt32LE(48);
  const miniStreamCutoff = buf.readUInt32LE(56);
  const firstMiniFatSector = buf.readUInt32LE(60);
  const numMiniFatSectors = buf.readUInt32LE(64);
  const firstDifatSector = buf.readUInt32LE(68);
  const numDifatSectors = buf.readUInt32LE(72);

  function readSectorSlice(secId: number): Buffer {
    const start = (secId + 1) * sectorSize;
    if (start < 0 || start >= buf.length) return Buffer.alloc(0);
    return buf.subarray(start, Math.min(buf.length, start + sectorSize));
  }

  const difat: number[] = [];
  for (let i = 0; i < 109; i += 1) {
    const sec = buf.readUInt32LE(76 + i * 4);
    if (sec !== FREESECT && sec !== ENDOFCHAIN) difat.push(sec);
  }

  let difatSec = firstDifatSector;
  let difatGuard = 0;
  while (
    difatSec !== ENDOFCHAIN &&
    difatSec !== FREESECT &&
    difatGuard < numDifatSectors + 4
  ) {
    difatGuard += 1;
    const block = readSectorSlice(difatSec);
    if (block.length < sectorSize) break;
    const entriesPerSector = sectorSize / 4 - 1;
    for (let i = 0; i < entriesPerSector; i += 1) {
      const sec = block.readUInt32LE(i * 4);
      if (sec !== FREESECT && sec !== ENDOFCHAIN) difat.push(sec);
    }
    difatSec = block.readUInt32LE(entriesPerSector * 4);
  }

  const fatEntriesPerSector = sectorSize / 4;
  const fat = new Uint32Array(difat.length * fatEntriesPerSector);
  fat.fill(FREESECT);
  for (let idx = 0; idx < difat.length; idx += 1) {
    const block = readSectorSlice(difat[idx]);
    const count = Math.floor(block.length / 4);
    for (let j = 0; j < count; j += 1) {
      fat[idx * fatEntriesPerSector + j] = block.readUInt32LE(j * 4);
    }
  }

  function readNormalChain(startSec: number, byteLen?: number): Buffer {
    const chunks: Buffer[] = [];
    let cur = startSec;
    let total = 0;
    let steps = 0;
    const maxSteps = fat.length + 1;
    while (
      cur !== ENDOFCHAIN &&
      cur !== FREESECT &&
      cur < fat.length &&
      steps < maxSteps
    ) {
      steps += 1;
      const slice = readSectorSlice(cur);
      if (slice.length === 0) break;
      chunks.push(slice);
      total += slice.length;
      if (byteLen !== undefined && total >= byteLen) break;
      cur = fat[cur];
    }
    const combined = Buffer.concat(chunks);
    return byteLen !== undefined ? combined.subarray(0, byteLen) : combined;
  }

  const dirStream = readNormalChain(firstDirSector);
  const dirCount = Math.floor(dirStream.length / 128);
  const dirEntries: OleDirectoryEntry[] = [];

  for (let id = 0; id < dirCount; id += 1) {
    const base = id * 128;
    const nameByteLen = dirStream.readUInt16LE(base + 64);
    const objectType = dirStream[base + 66] ?? 0;
    if (objectType === 0 || nameByteLen < 2) {
      dirEntries.push({
        id,
        name: "",
        objectType: 0,
        leftSibling: FREESECT,
        rightSibling: FREESECT,
        childId: FREESECT,
        startSector: ENDOFCHAIN,
        streamSize: 0,
      });
      continue;
    }
    const cleanByteLen = Math.min(64, Math.max(0, nameByteLen - 2));
    const name = dirStream
      .subarray(base, base + cleanByteLen)
      .toString("utf16le");
    dirEntries.push({
      id,
      name,
      objectType,
      leftSibling: dirStream.readUInt32LE(base + 68),
      rightSibling: dirStream.readUInt32LE(base + 72),
      childId: dirStream.readUInt32LE(base + 76),
      startSector: dirStream.readUInt32LE(base + 116),
      streamSize: dirStream.readUInt32LE(base + 120),
    });
  }

  const rootEntry = dirEntries[0];
  const rootMiniStream =
    rootEntry && rootEntry.startSector !== ENDOFCHAIN
      ? readNormalChain(rootEntry.startSector, rootEntry.streamSize)
      : Buffer.alloc(0);

  const miniFatRaw =
    firstMiniFatSector !== ENDOFCHAIN &&
    firstMiniFatSector !== FREESECT &&
    numMiniFatSectors > 0
      ? readNormalChain(firstMiniFatSector)
      : Buffer.alloc(0);
  const miniFat = new Uint32Array(Math.floor(miniFatRaw.length / 4));
  for (let i = 0; i < miniFat.length; i += 1) {
    miniFat[i] = miniFatRaw.readUInt32LE(i * 4);
  }

  function readEntryStream(entry: OleDirectoryEntry): Buffer {
    if (entry.streamSize <= 0) return Buffer.alloc(0);
    if (entry.streamSize < miniStreamCutoff && rootMiniStream.length > 0) {
      const chunks: Buffer[] = [];
      let cur = entry.startSector;
      let total = 0;
      let steps = 0;
      while (
        cur !== ENDOFCHAIN &&
        cur !== FREESECT &&
        cur < miniFat.length &&
        steps <= miniFat.length
      ) {
        steps += 1;
        const start = cur * miniSectorSize;
        if (start >= rootMiniStream.length) break;
        const slice = rootMiniStream.subarray(
          start,
          Math.min(rootMiniStream.length, start + miniSectorSize)
        );
        chunks.push(slice);
        total += slice.length;
        if (total >= entry.streamSize) break;
        cur = miniFat[cur];
      }
      return Buffer.concat(chunks).subarray(0, entry.streamSize);
    }
    return readNormalChain(entry.startSector, entry.streamSize);
  }

  const pathMap = new Map<string, OleDirectoryEntry>();
  function walkChildren(
    nodeId: number,
    prefix: string,
    visited: Set<number>
  ): void {
    if (
      nodeId === FREESECT ||
      nodeId === ENDOFCHAIN ||
      nodeId >= dirEntries.length ||
      visited.has(nodeId)
    ) {
      return;
    }
    visited.add(nodeId);
    const entry = dirEntries[nodeId];
    if (!entry || entry.objectType === 0) return;

    walkChildren(entry.leftSibling, prefix, visited);
    const fullPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    pathMap.set(fullPath, entry);
    if (entry.objectType === 1 && entry.childId !== FREESECT) {
      walkChildren(entry.childId, fullPath, new Set());
    }
    walkChildren(entry.rightSibling, prefix, visited);
  }

  if (rootEntry && rootEntry.childId !== FREESECT) {
    walkChildren(rootEntry.childId, "", new Set());
  }

  const fileHeaderEntry =
    pathMap.get("FileHeader") ??
    dirEntries.find((e) => e.name === "FileHeader");
  let isCompressed = true;
  if (fileHeaderEntry) {
    const hdr = readEntryStream(fileHeaderEntry);
    if (hdr.length >= 40) {
      const flags = hdr.readUInt32LE(36);
      isCompressed = (flags & 0x01) !== 0;
      if ((flags & 0x02) !== 0) {
        throw new Error(
          "암호가 설정된 한글(HWP) 문서입니다. 암호를 해제한 뒤 다시 올려 주세요."
        );
      }
    }
  }

  const sectionEntries = [...pathMap.entries()]
    .filter(([p, e]) => /^BodyText\/Section\d+$/i.test(p) && e.objectType === 2)
    .sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
    .map(([, entry]) => entry);

  const extractedLines: string[] = [];
  let totalUnpackedBytes = 0;
  for (const secEntry of sectionEntries) {
    const rawStream = readEntryStream(secEntry);
    if (rawStream.length === 0) continue;
    const unpacked = isCompressed
      ? inflateRawSync(rawStream, {
          maxOutputLength: MAX_DECOMPRESSED_SECTION_BYTES,
        })
      : rawStream;
    totalUnpackedBytes += unpacked.length;
    if (totalUnpackedBytes > MAX_TOTAL_UNPACKED_BYTES) {
      throw new Error("한글 본문 해제 용량이 안전 상한(32MB)을 초과했습니다.");
    }

    let offset = 0;
    while (offset + 4 <= unpacked.length) {
      const recHeader = unpacked.readUInt32LE(offset);
      offset += 4;
      const tagId = recHeader & 0x3ff;
      let recSize = (recHeader >>> 20) & 0xfff;
      if (recSize === 0xfff) {
        if (offset + 4 > unpacked.length) break;
        recSize = unpacked.readUInt32LE(offset);
        offset += 4;
      }
      if (offset + recSize > unpacked.length) break;

      if (tagId === 67) {
        const decoded = decodeHwpParaText(
          unpacked.subarray(offset, offset + recSize)
        );
        for (const rawLine of decoded.split(/\r?\n/)) {
          const cleaned = cleanExtractedLine(rawLine);
          if (cleaned) extractedLines.push(cleaned);
        }
      }
      offset += recSize;
    }
  }

  if (extractedLines.length > 0) return extractedLines;

  const prvEntry =
    pathMap.get("PrvText") ?? dirEntries.find((e) => e.name === "PrvText");
  if (prvEntry) {
    const prvLines = readEntryStream(prvEntry)
      .toString("utf16le")
      .replace(/<[^>]+>/g, " ")
      .split(/\r?\n/)
      .map(cleanExtractedLine)
      .filter(Boolean);
    if (prvLines.length > 0) return prvLines;
  }

  throw new Error(
    "한글 파일에서 텍스트 본문을 추출하지 못했습니다. 이미지 스캔 문서인지 확인해 주세요."
  );
}

const DATE_LINE_RE =
  /(?:1[0-2]|0?[1-9])\s*(?:월|[./-])\s*(?:3[01]|[12]\d|0?[1-9])(?:\s*[-~]\s*(?:(?:1[0-2]|0?[1-9])\s*(?:월|[./-])\s*)?(?:3[01]|[12]\d|0?[1-9]))?\s*일?/;

export function redactBulletinPersonalData(
  line: string,
  options?: { readonly maskPhoneNumbers?: boolean }
): string {
  const maskPhones = options?.maskPhoneNumbers ?? true;
  let safe = line.replace(/\b(\d{6})\s*-\s*([1-4]\d{6})\b/g, "$1-*******");
  if (maskPhones) {
    safe = safe.replace(
      /\b(01[016789])\s*[-.]?\s*(\d{3,4})\s*[-.]?\s*(\d{4})\b/g,
      "$1-****-$3"
    );
  }
  return safe;
}

export function extractKoreanBulletinLines(
  buf: Buffer,
  fileName: string,
  options?: { readonly maskPhoneNumbers?: boolean }
): ParsedBulletinDraft {
  const dotIdx = fileName.lastIndexOf(".");
  const ext = dotIdx >= 0 ? fileName.slice(dotIdx).toLowerCase() : "";
  let format: "hwp" | "hwpx" | "docx" | "txt" = "txt";
  let extractedRaw: readonly string[] = [];

  if (
    buf.length >= 17 &&
    buf.subarray(0, 17).toString("ascii") === "HWP Document File"
  ) {
    throw new Error(
      "구형 한글(HWP 3.0) 문서입니다. 한글 프로그램에서 최신 HWP(5.0) 또는 HWPX로 다시 저장한 뒤 올려 주세요."
    );
  }

  if (startsWith(buf, OLE_MAGIC)) {
    format = "hwp";
    extractedRaw = extractTextFromHwp5Ole(buf);
  } else if (startsWith(buf, ZIP_LOCAL_MAGIC)) {
    const res = extractTextFromZipContainer(buf, ext);
    format = res.format;
    extractedRaw = res.lines;
  } else {
    extractedRaw = buf
      .toString("utf8")
      .split(/\r?\n/)
      .map(cleanExtractedLine)
      .filter(Boolean);
  }

  const rawLines = extractedRaw.map((ln) =>
    redactBulletinPersonalData(ln, options)
  );

  const worshipOrder: string[] = [];
  const churchNews: string[] = [];
  const churchSchedule: string[] = [];
  const celebrations: string[] = [];

  let currentBucket: "worship" | "news" | "schedule" | "celebration" = "worship";

  for (const safeLine of rawLines) {
    const compact = safeLine.replace(/\s+/g, "");
    if (/^(교회소식|알림|광고|주간소식)$/.test(compact)) {
      currentBucket = "news";
      continue;
    }
    if (/^(교회일정|행사일정|주요일정|월간일정)$/.test(compact)) {
      currentBucket = "schedule";
      continue;
    }
    if (/^(축하합니다|환영과축하|교우동정|새가족)$/.test(compact)) {
      currentBucket = "celebration";
      continue;
    }

    if (
      currentBucket === "celebration" &&
      DATE_LINE_RE.test(safeLine) &&
      !/생일|결혼|출산|장례|입원/.test(safeLine)
    ) {
      churchSchedule.push(safeLine);
      continue;
    }

    if (currentBucket === "worship") worshipOrder.push(safeLine);
    else if (currentBucket === "news") churchNews.push(safeLine);
    else if (currentBucket === "schedule") churchSchedule.push(safeLine);
    else celebrations.push(safeLine);
  }

  return {
    format,
    rawLines,
    worshipOrder,
    churchNews,
    churchSchedule,
    celebrations,
  };
}
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
우리 교회 실제 주보 파일(.hwp 및 .hwpx)을 넣어 아래 5가지를 점검해 주세요.
1) 예배 순서, 설교 제목, 성경 본문, 설교자, 교회 소식, 교회 일정이 서로 뒤섞이지 않고 각 칸에 정확히 나뉘어 추출되는가?
2) 한글 문서 특유의 글머리 기호가 네모 깨짐 문자(□) 없이 깔끔하게 제거되었는가?
3) '7월 3-4일' 같은 묶음 날짜나 12월 주보에 적힌 내년 1월 일정이 정확한 연도와 날짜로 인식되는가?
4) 동일한 날짜나 권호 주보를 중복 등록하려 할 때 게시 전 경고 문구가 정상 표시되는가?
5) 당회 방침에 따라 비공개하기로 한 교우동정 연락처, 병원 심방 내역, 헌금 명단이 외부 공개 화면과 GitHub 저장소에서 제외되었는가?
```
~~~~~
