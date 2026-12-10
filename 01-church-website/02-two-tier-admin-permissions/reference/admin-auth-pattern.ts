import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export type AdminRole = "site_admin" | "photo_admin";

export const ADMIN_SESSION_COOKIE = "church_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
export const MIN_ADMIN_SECRET_LENGTH = 32;

const derivedKeyCache = new Map<string, Buffer>();

export function buildAdminSessionCookieOptions(): {
  readonly httpOnly: true;
  readonly sameSite: "strict";
  readonly secure: boolean;
  readonly path: "/";
  readonly maxAge: number;
} {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  };
}

interface RateLimitBucketEntry {
  readonly timestamps: readonly number[];
}

const rateLimitStore = new Map<string, RateLimitBucketEntry>();
const MAX_TRACKED_KEYS = 5000;

export function getTrustedClientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 80);
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded ? forwarded.slice(0, 80) : "local";
}

export function checkRateLimit(options: {
  readonly bucket: string;
  readonly key: string;
  readonly maxRequests: number;
  readonly windowMs: number;
}): { readonly allowed: boolean; readonly retryAfterSeconds: number } {
  const now = Date.now();
  if (rateLimitStore.size > MAX_TRACKED_KEYS) {
    const oldest = rateLimitStore.keys().next().value;
    if (oldest !== undefined) rateLimitStore.delete(oldest);
  }

  const compositeKey = `${options.bucket}:${options.key}`;
  const cutoff = now - options.windowMs;
  const current = rateLimitStore.get(compositeKey)?.timestamps ?? [];
  const active = current.filter((ts) => ts > cutoff);

  if (active.length >= options.maxRequests) {
    const earliest = active[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((earliest + options.windowMs - now) / 1000)
    );
    rateLimitStore.set(compositeKey, { timestamps: active });
    return { allowed: false, retryAfterSeconds };
  }

  rateLimitStore.set(compositeKey, { timestamps: [...active, now] });
  return { allowed: true, retryAfterSeconds: 0 };
}

export function sanitizeRedirectNext(rawNext: string | null | undefined): string {
  const candidate = (rawNext ?? "").trim();
  if (
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(candidate)
  ) {
    return "/admin";
  }
  try {
    const parsed = new URL(candidate, "http://localhost");
    if (parsed.origin !== "http://localhost") return "/admin";
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/admin";
  }
}

export function verifySameOriginRequest(request: Request): NextResponse | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const expectedHostRaw =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!expectedHostRaw) return null;
  const expectedHost = expectedHostRaw.split(",")[0]?.trim().toLowerCase() ?? "";

  for (const headerName of ["origin", "referer"] as const) {
    const rawHeader = request.headers.get(headerName);
    if (!rawHeader) continue;
    try {
      if (new URL(rawHeader).host.toLowerCase() === expectedHost) {
        return null;
      }
    } catch {
      // Reject malformed Origin or Referer URLs
    }
    return NextResponse.json(
      { error: "허용되지 않은 외부 출처 요청이 차단되었습니다." },
      { status: 403 }
    );
  }

  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "출처 확인 헤더(Origin)가 없는 변경 요청이 차단되었습니다." },
      { status: 403 }
    );
  }
  return null;
}

export function isSiteAdminPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export function isPhotoAdminPasswordConfigured(): boolean {
  return Boolean(process.env.PHOTO_ADMIN_PASSWORD?.trim());
}

export function isAuthRequired(): boolean {
  return (
    isSiteAdminPasswordConfigured() ||
    isPhotoAdminPasswordConfigured() ||
    process.env.NODE_ENV === "production"
  );
}

function getRoleConfiguredPassword(role: AdminRole): string | null {
  const raw =
    role === "site_admin"
      ? process.env.ADMIN_PASSWORD?.trim()
      : process.env.PHOTO_ADMIN_PASSWORD?.trim();
  return raw ? raw : null;
}

function deriveMemoryHardKey(password: string, salt: string): Buffer {
  const cacheKey = createHmac("sha256", salt).update(password).digest("hex");
  const cached = derivedKeyCache.get(cacheKey);
  if (cached) return cached;
  const derived = scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 });
  if (derivedKeyCache.size > 64) derivedKeyCache.clear();
  derivedKeyCache.set(cacheKey, derived);
  return derived;
}

function getRoleSigningKey(role: AdminRole): Buffer | null {
  if (!isAuthRequired()) {
    return Buffer.from(`dev-local-only-key:${role}`, "utf8");
  }
  const rolePassword = getRoleConfiguredPassword(role);
  if (!rolePassword) return null;

  const baseSecret = process.env.ADMIN_SESSION_SECRET?.trim() ?? "";
  if (
    process.env.NODE_ENV === "production" &&
    baseSecret.length < MIN_ADMIN_SECRET_LENGTH
  ) {
    // Fail closed in production: never fall back to a public hardcoded secret
    return null;
  }

  const effectiveSalt = baseSecret || "local-dev-only-session-salt";
  return deriveMemoryHardKey(`${role}:${rolePassword}`, effectiveSalt);
}

function constantTimePasswordMatch(
  candidate: string,
  expected: string | null,
  roleSlot: AdminRole
): boolean {
  const salt =
    process.env.ADMIN_SESSION_SECRET?.trim() || `pwd-verify:${roleSlot}`;
  const a = scryptSync(candidate || "", salt, 32, { N: 16384, r: 8, p: 1 });
  const b = deriveMemoryHardKey(
    expected ?? "__unconfigured_secret_placeholder__",
    salt
  );
  const matched = timingSafeEqual(a, b);
  return Boolean(expected && candidate && matched);
}

export function verifyAccountCredentials(
  targetRole: AdminRole,
  password: string
): AdminRole | null {
  if (targetRole === "site_admin") {
    return constantTimePasswordMatch(
      password,
      getRoleConfiguredPassword("site_admin"),
      "site_admin"
    )
      ? "site_admin"
      : null;
  }
  return constantTimePasswordMatch(
    password,
    getRoleConfiguredPassword("photo_admin"),
    "photo_admin"
  )
    ? "photo_admin"
    : null;
}

export function createAdminSessionToken(role: AdminRole): string {
  const signingKey = getRoleSigningKey(role);
  if (!signingKey) {
    throw new Error(
      "운영 환경에서는 32자 이상의 ADMIN_SESSION_SECRET과 역할별 비밀번호 환경변수가 반드시 설정되어야 합니다."
    );
  }
  const nowSec = Math.floor(Date.now() / 1000);
  const exp = nowSec + ADMIN_SESSION_TTL_SECONDS;
  const nonce = randomBytes(8).toString("hex");
  const payload = `v2.${role}.${nowSec}.${exp}.${nonce}`;
  const signature = createHmac("sha256", signingKey)
    .update(payload)
    .digest("hex");
  return `${payload}.${signature}`;
}

export function verifySessionTokenRole(
  token: string | undefined | null
): AdminRole | null {
  if (!token) {
    return isAuthRequired() ? null : "site_admin";
  }

  const parts = token.split(".");
  if (parts.length !== 6 || parts[0] !== "v2") {
    return null;
  }

  const rawRole = parts[1];
  if (rawRole !== "site_admin" && rawRole !== "photo_admin") {
    return null;
  }

  const iat = Number(parts[2]);
  const exp = Number(parts[3]);
  const nonce = parts[4] ?? "";
  const providedSigHex = parts[5] ?? "";
  const nowSec = Math.floor(Date.now() / 1000);

  if (
    !Number.isFinite(iat) ||
    !Number.isFinite(exp) ||
    exp <= nowSec ||
    iat > nowSec + 60 ||
    !/^[0-9a-f]{16}$/.test(nonce) ||
    !/^[0-9a-f]{64}$/.test(providedSigHex)
  ) {
    return null;
  }

  const signingKey = getRoleSigningKey(rawRole);
  if (!signingKey) return null;

  const payload = `v2.${rawRole}.${parts[2]}.${parts[3]}.${nonce}`;
  const expectedSig = createHmac("sha256", signingKey).update(payload).digest();
  const providedSig = Buffer.from(providedSigHex, "hex");
  if (expectedSig.length !== providedSig.length) return null;

  return timingSafeEqual(expectedSig, providedSig) ? rawRole : null;
}

function extractCookieFromHeader(
  cookieHeader: string | null,
  cookieName: string
): string | null {
  if (!cookieHeader) return null;
  for (const segment of cookieHeader.split(";")) {
    const trimmed = segment.trim();
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    if (key === cookieName) {
      try {
        return decodeURIComponent(trimmed.slice(eqIdx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function getRequestAdminRole(request: Request): AdminRole | null {
  const token = extractCookieFromHeader(
    request.headers.get("cookie"),
    ADMIN_SESSION_COOKIE
  );
  return verifySessionTokenRole(token);
}

export function requireSiteAdminRequest(request: Request): NextResponse | null {
  const originDenied = verifySameOriginRequest(request);
  if (originDenied) return originDenied;

  const role = getRequestAdminRole(request);
  if (role === "site_admin") return null;

  if (role === "photo_admin") {
    return NextResponse.json(
      {
        error:
          "사진 업로드 전용 계정으로는 접근할 수 없는 기능입니다. 사이트 관리자 계정으로 로그인해 주세요.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json(
    { error: "사이트 관리자 로그인이 필요합니다." },
    { status: 401 }
  );
}

export function requireGalleryUploadRequest(request: Request): {
  readonly denied: NextResponse | null;
  readonly role: AdminRole | null;
} {
  const originDenied = verifySameOriginRequest(request);
  if (originDenied) return { denied: originDenied, role: null };

  const role = getRequestAdminRole(request);
  if (role === "site_admin" || role === "photo_admin") {
    return { denied: null, role };
  }

  return {
    denied: NextResponse.json(
      {
        error:
          "사진 업로드는 관리자 또는 사진 업로드 전용 계정으로 로그인한 뒤 이용할 수 있습니다.",
      },
      { status: 401 }
    ),
    role: null,
  };
}
