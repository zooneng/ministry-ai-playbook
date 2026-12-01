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
