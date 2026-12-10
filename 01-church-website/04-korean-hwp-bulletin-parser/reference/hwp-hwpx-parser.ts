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
