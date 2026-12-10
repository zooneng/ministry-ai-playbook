# 원클릭 AI 학습 통합본 — 아이폰 `.heic` 브라우저 자동 변환 및 `50 MB` 직접 업로드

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

1. **동영상 최대 용량 기준**: 갤러리 짧은 행사 영상은 `Supabase` 무료 한도에 맞춰 `50 MB`까지 직접 올리고 긴 예배 전체 영상은 유튜브 링크로 연결하는 구성으로 진행할까요?
2. **일반 게시판 허용 문서 형식**: 공지사항이나 자료실(전체 관리자 전용)에서 첨부할 문서 형식이 `PDF`, `HWP`, `HWPX`, `DOCX`, `PPTX`면 충분한가요?

---

## 2. `[필수 핵심]` 3단계 안전 업로드 및 위변조 차단 규칙

1. **브라우저 사전 변환 및 사파리 안전 응답 파서** (`client-heic-transcode.ts`):
   - `.heic`, `.heif` 파일은 오프스크린 `<canvas>`에서 표준 `image/jpeg` (`최대 2560px`, 품질 `0.88`)로 변환합니다.
   - 모바일 카메라 직접 촬영 시 확장자 없는 파일(`"image"`)이 들어오면 MIME 타입을 보고 `.jpg`, `.mov`, `.mp4` 확장자를 보충합니다.
   - 업로드 요청에서 절대 `await response.json()`을 바로 호출하지 마십시오. 게이트웨이 `413` 일반 텍스트 응답이 올 때 아이폰 사파리가 영문 `SyntaxError`를 내며 멈추므로 반드시 `await response.text()`를 먼저 읽는 `readJsonResponseSafe` 헬퍼를 거치십시오.
2. **서명 주소 발급 및 권한별 버킷 제한** (`action: "sign"`):
   - `photo_admin` 세션일 때는 `bucket === "gallery"`와 사진 및 영상 확장자(`JPG`, `PNG`, `WEBP`, `MP4`, `MOV`)만 허용하고 일반 문서 업로드는 `403`으로 차단합니다.
   - 카카오톡 인앱 브라우저에서 한글 자모 분리(`NFC`, `NFD`) 인코딩 깨짐이 생기지 않도록 저장 파일명은 안전한 영문 슬러그와 타임스탬프, 짧은 `UUID` 조합으로 생성합니다.
3. **직전송 완료 직후 `64`바이트 매직 헤더 검증** (`action: "verify"`):
   - 브라우저가 `signedPutUrl`로 `PUT` 전송을 마치면 즉시 서버의 `verify` 액션을 호출합니다.
   - 서버는 `Range: bytes=0-63`으로 업로드된 파일의 첫 `64`바이트만 읽어 실제 바이너리 시그니처(`hasValidMagicBytes`)가 확장자와 일치하는지 대조하고 불일치 시 클라우드 객체를 즉시 삭제합니다.

---

## 3. 실제 교회 운영에서 발견된 주의사항

- **서명 주소만 발급하고 사후 헤더 검증을 빼먹는 실수**: 서명 주소 발급 시점에는 파일 이름 문자열만 알 수 있으므로 사후 매직 바이트 검증(`verify`)을 생략하면 공격자가 실행 파일이나 악성 스크립트 이름만 `photo.jpg`로 바꾸어 공개 스토리지에 올릴 수 있습니다. 반드시 두 단계를 한 세트로 구현하십시오.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/client-heic-transcode.ts`

```ts
"use client";

const MAX_IMAGE_DIMENSION = 2560;
const AUTO_COMPRESS_THRESHOLD_BYTES = 3.2 * 1024 * 1024; // 3.2 MB

export async function readJsonResponseSafe<T>(response: Response): Promise<T> {
  const rawText = await response.text();
  try {
    return JSON.parse(rawText) as T;
  } catch {
    throw new Error(
      response.status === 413
        ? "파일 용량이 너무 큽니다. 50MB 이하 파일로 올려 주세요."
        : `서버 응답을 처리하지 못했습니다 (${response.status}). 잠시 후 다시 시도해 주세요.`
    );
  }
}

function getLowerExtension(fileName: string): string {
  const idx = fileName.lastIndexOf(".");
  return idx >= 0 ? fileName.slice(idx).toLowerCase() : "";
}

function replaceFileExtension(fileName: string, newExt: string): string {
  const idx = fileName.lastIndexOf(".");
  const stem = idx >= 0 ? fileName.slice(0, idx) : fileName;
  return `${stem || "photo"}${newExt}`;
}

async function decodeAndTranscodeToJpeg(
  file: File,
  maxDimension: number,
  quality: number
): Promise<File> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("IMAGE_DECODE_FAILED"));
      el.src = objectUrl;
    });

    const natW = img.naturalWidth || img.width || 1;
    const natH = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxDimension / Math.max(natW, natH));
    const targetW = Math.max(1, Math.round(natW * scale));
    const targetH = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("CANVAS_INIT_FAILED");

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((res) => resolve(res), "image/jpeg", quality);
    });
    if (!blob) throw new Error("CANVAS_BLOB_FAILED");

    return new File([blob], replaceFileExtension(file.name, ".jpg"), {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function prepareUploadFile(file: File): Promise<File> {
  const ext = getLowerExtension(file.name);
  const mime = (file.type || "").toLowerCase();

  if (
    ext === ".heic" ||
    ext === ".heif" ||
    mime === "image/heic" ||
    mime === "image/heif"
  ) {
    try {
      return await decodeAndTranscodeToJpeg(file, MAX_IMAGE_DIMENSION, 0.88);
    } catch {
      throw new Error(
        "HEIC 사진 변환을 지원하지 않는 브라우저입니다. 아이폰 사파리에서 올리거나 JPG 형식으로 변환해 주세요."
      );
    }
  }

  let normalized = file;
  if (!ext) {
    const extByMime: Readonly<Record<string, string>> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "video/quicktime": ".mov",
      "video/mp4": ".mp4",
    };
    const inferred = extByMime[mime];
    if (inferred) {
      normalized = new File([file], `${file.name || "media"}${inferred}`, {
        type: mime,
      });
    }
  }

  const finalExt = getLowerExtension(normalized.name);
  if (
    (finalExt === ".jpg" || finalExt === ".jpeg" || finalExt === ".webp") &&
    normalized.size > AUTO_COMPRESS_THRESHOLD_BYTES
  ) {
    try {
      return await decodeAndTranscodeToJpeg(
        normalized,
        MAX_IMAGE_DIMENSION,
        0.88
      );
    } catch {
      return normalized;
    }
  }

  return normalized;
}
```

### 참조 원본: `reference/presign-verify-pattern.ts`

```ts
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
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
모바일 사진 및 영상 업로드 기능을 아래 5가지 기준으로 점검해 주세요.
1) 아이폰 기본 카메라로 찍은 .heic 사진을 올렸을 때 자동으로 .jpg로 변환되어 윈도우 PC 브라우저에서도 깨짐 없이 보이는가?
2) 10MB~45MB 분량의 스마트폰 동영상을 올릴 때 서버 4.5MB 제한에 막히지 않고 Supabase 서명 주소(Signed PUT URL)로 직접 업로드되는가?
3) 텍스트 파일이나 실행 파일 이름만 fake.jpg로 바꾸어 업로드를 시도했을 때 매직 바이트 검증(hasValidMagicBytes)이 이를 감지하고 스토리지에서 즉시 삭제하는가?
4) 한글 파일명 사진(예: 부활절_세례식.jpg)을 올렸을 때 카카오톡 인앱 브라우저에서 링크 인코딩 오류 없이 열리는 안전한 저장 파일명으로 변환되는가?
5) 모든 업로드 fetch 응답 파싱에 텍스트 선행 안전 파서(readJsonResponseSafe)가 적용되어 아이폰 사파리에서 영문 패턴 오류가 뜨지 않는가?
```
~~~~~
