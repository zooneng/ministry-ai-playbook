export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB

export const ALLOWED_BUCKETS = new Set([
  "bulletins",
  "resources",
  "gallery",
  "profiles",
  "notices",
]);

export const GALLERY_MEDIA_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".mp4",
  ".mov",
]);

// Never allow active browser-executable formats in public storage buckets (Stored XSS prevention)
export const BLOCKED_ACTIVE_WEB_EXTENSIONS = new Set([
  ".svg",
  ".html",
  ".htm",
  ".xhtml",
  ".js",
  ".mjs",
  ".xml",
  ".swf",
]);

const SAFE_OBJECT_PATH_RE = /^[a-z0-9-]+\/[A-Za-z0-9._-]+$/;

export function sanitizeBaseName(rawStem: string): string {
  const ascii = rawStem
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return ascii || "asset";
}

export async function createSupabaseSignedUploadUrl(params: {
  readonly supabaseUrl: string;
  readonly serviceKey: string;
  readonly bucketName: string;
  readonly folder: string;
  readonly storedName: string;
}): Promise<{ readonly signedPutUrl: string; readonly publicUrl: string }> {
  if (!ALLOWED_BUCKETS.has(params.folder)) {
    throw new Error("허용되지 않은 업로드 대상 폴더입니다.");
  }
  const dotIdx = params.storedName.lastIndexOf(".");
  const ext = dotIdx > 0 ? params.storedName.slice(dotIdx).toLowerCase() : "";
  const objectPath = `${params.folder}/${params.storedName}`;
  if (
    !ext ||
    !SAFE_OBJECT_PATH_RE.test(objectPath) ||
    objectPath.includes("..") ||
    BLOCKED_ACTIVE_WEB_EXTENSIONS.has(ext)
  ) {
    throw new Error("안전하지 않은 파일 경로 또는 금지된 웹 실행 확장자입니다.");
  }

  const base = params.supabaseUrl.replace(/\/+$/, "");
  const res = await fetch(
    `${base}/storage/v1/object/upload/sign/${encodeURIComponent(
      params.bucketName
    )}/${objectPath}`,
    {
      method: "POST",
      headers: {
        apikey: params.serviceKey,
        Authorization: `Bearer ${params.serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!res.ok) {
    throw new Error(`서명 업로드 주소 발급 실패 (${res.status})`);
  }
  const data = (await res.json()) as { readonly url?: string };
  if (!data.url || !data.url.startsWith("/object/upload/sign/")) {
    throw new Error("유효한 서명 주소를 발급받지 못했습니다.");
  }
  return {
    signedPutUrl: `${base}/storage/v1${data.url}`,
    publicUrl: `${base}/storage/v1/object/public/${encodeURIComponent(
      params.bucketName
    )}/${objectPath}`,
  };
}

export async function readUploadedObjectMagicHead(
  publicUrl: string,
  maxBytes: number = 64,
  expectedPublicUrlPrefix?: string
): Promise<Buffer> {
  let targetUrl: URL;
  try {
    targetUrl = new URL(publicUrl);
  } catch {
    throw new Error("유효하지 않은 스토리지 URL 형식입니다.");
  }
  if (targetUrl.protocol !== "https:" && targetUrl.protocol !== "http:") {
    throw new Error("유효하지 않은 스토리지 URL 형식입니다.");
  }
  if (expectedPublicUrlPrefix) {
    let expectedUrl: URL;
    try {
      expectedUrl = new URL(expectedPublicUrlPrefix);
    } catch {
      throw new Error("유효하지 않은 기준 스토리지 주소 설정입니다.");
    }
    const basePath = expectedUrl.pathname.endsWith("/")
      ? expectedUrl.pathname
      : `${expectedUrl.pathname}/`;
    const pathMatches =
      expectedUrl.pathname === "/" ||
      targetUrl.pathname === expectedUrl.pathname ||
      targetUrl.pathname.startsWith(basePath);
    if (targetUrl.origin !== expectedUrl.origin || !pathMatches) {
      throw new Error("허용되지 않은 외부 스토리지 호스트 요청이 차단되었습니다.");
    }
  }
  const endByte = Math.max(15, maxBytes - 1);
  const res = await fetch(publicUrl, {
    method: "GET",
    headers: { Range: `bytes=0-${endByte}` },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`업로드된 파일 헤더 확인 실패 (${res.status})`);
  }
  return Buffer.from(await res.arrayBuffer());
}

export function hasValidMagicBytes(ext: string, head: Buffer): boolean {
  const lower = ext.toLowerCase();
  if (BLOCKED_ACTIVE_WEB_EXTENSIONS.has(lower) || head.length < 12) {
    return false;
  }

  switch (lower) {
    case ".jpg":
    case ".jpeg":
      return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    case ".png":
      return (
        head[0] === 0x89 &&
        head[1] === 0x50 &&
        head[2] === 0x4e &&
        head[3] === 0x47
      );
    case ".webp":
      return (
        head.subarray(0, 4).toString("ascii") === "RIFF" &&
        head.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case ".pdf":
      return head.subarray(0, 5).toString("ascii") === "%PDF-";
    case ".mp4":
    case ".mov":
      return head.subarray(4, 8).toString("ascii") === "ftyp";
    case ".hwp":
    case ".doc":
    case ".ppt":
      return (
        head[0] === 0xd0 &&
        head[1] === 0xcf &&
        head[2] === 0x11 &&
        head[3] === 0xe0
      );
    case ".hwpx":
    case ".docx":
    case ".pptx":
      return (
        head[0] === 0x50 &&
        head[1] === 0x4b &&
        head[2] === 0x03 &&
        head[3] === 0x04
      );
    default:
      return false;
  }
}
