# 원클릭 AI 학습 통합본 — 전체 관리자와 사진 업로드 봉사자 2단계 권한 분리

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

1. **권한 단계 구성**: 전체 관리자(`site_admin`)와 사진 앨범 전용 봉사자(`photo_admin`) 2단계 구분으로 충분한가요?
2. **로그인 유지 시간**: 주일 오전부터 오후 사역까지 재로그인 없이 유지되면서도 공용 PC에 일주일 내내 남지 않도록 `12시간` 만료 기준으로 설정할까요?
3. **프레임워크 버전 확인**: `Next.js 16` 이상을 쓰는 경우 구형 `middleware.ts` 대신 `src/proxy.ts` (`export function proxy`) 규격을 사용하는지 확인합니다.

---

## 2. `[필수 핵심]` 인증 및 방어 심층 설계 규칙

1. **무상태 서명 쿠키 및 운영 비밀키 필수 강제** (`scrypt` 및 `HMAC-SHA256`):
   - 별도 DB 세션 테이블 없이 `v2.<role>.<iat>.<exp>.<nonce>.<hmac>` 토큰을 `buildAdminSessionCookieOptions()` (`httpOnly: true`, `sameSite: "strict"`, 운영 `secure: true`) 옵션으로 발급합니다.
   - 운영 환경(`NODE_ENV === "production"`)에서는 `32자` 이상의 무작위 `ADMIN_SESSION_SECRET` 환경변수가 없으면 기본 문자열로 대체하지 않고 즉시 발급을 차단(`Fail-Closed`)하며 메모리 비용이 높은 `scryptSync`로 역할별 서명 키를 파생해 무차별 대입 공격을 무력화합니다.
2. **상수 시간 비밀번호 비교 및 로그인 횟수 제한**:
   - 입력값과 설정값을 각각 `HMAC-SHA256` 해시한 뒤 `timingSafeEqual`로 비교하여 비밀번호 길이 유출을 막습니다.
   - 로그인 엔드포인트에 IP 기준 슬라이딩 윈도우 횟수 제한(예: 10분간 최대 10회 시도 초과 시 `429` 응답)을 적용합니다.
3. **동일 출처 `CSRF` 검증 및 외부 리다이렉트 차단**:
   - 모든 상태 변경 요청(`POST`, `PUT`, `PATCH`, `DELETE`)에서 `Origin` 또는 `Referer` 호스트가 현재 서버 호스트와 일치하는지 검사합니다.
   - `/login?next=...` 이동 경로는 반드시 단일 슬래시(`/`)로 시작하고 `//`로 시작하지 않는 내부 경로만 허용합니다(`sanitizeRedirectNext`).
4. **프록시와 API 이중 검증**:
   - 화면 버튼 숨김이나 `src/proxy.ts` 리다이렉트에만 의존하지 말고 모든 관리 API 첫머리에 `requireSiteAdminRequest`를 호출하며 업로드 API에서는 `photo_admin`일 때 `bucket === "gallery"`와 미디어 확장자만 허용합니다.

---

## 3. 실제 교회 운영에서 발견된 주의사항

- **검색엔진 관리자 경로 수집 차단**: `/login`, `/admin`, `/admin/photos` 응답 헤더에 반드시 `X-Robots-Tag: noindex, nofollow, noarchive`와 `Cache-Control: no-store`를 설정하십시오.
- **로컬 개발 즉시 체험 버튼**: 비밀번호 환경변수가 아직 없는 로컬 개발 환경(`NODE_ENV !== "production"`)에서는 `/login` 화면에 `사이트 관리자 바로 열기`와 `사진 업로드 전용 바로 열기` 원클릭 버튼을 두어 사역자가 배포 전에 두 권한 차이를 직접 시험해 볼 수 있게 구성하십시오.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/admin-auth-pattern.ts`

```ts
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
```

### 참조 원본: `reference/proxy-pattern.ts`

```ts
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  isAuthRequired,
  verifySessionTokenRole,
} from "./admin-auth-pattern";

function withPrivateAdminHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Cache-Control", "no-store, private, max-age=0");
  return response;
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname === "/login") {
    return withPrivateAdminHeaders(NextResponse.next());
  }

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const role = verifySessionTokenRole(token);

  if (!isAuthRequired()) {
    if (
      role === "photo_admin" &&
      pathname !== "/admin/photos" &&
      !pathname.startsWith("/admin/photos/")
    ) {
      return withPrivateAdminHeaders(
        NextResponse.redirect(new URL("/admin/photos", request.url))
      );
    }
    return withPrivateAdminHeaders(NextResponse.next());
  }

  const isPhotoStudioRoute =
    pathname === "/admin/photos" || pathname.startsWith("/admin/photos/");

  if (isPhotoStudioRoute) {
    if (role === "site_admin" || role === "photo_admin") {
      return withPrivateAdminHeaders(NextResponse.next());
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("role", "photo");
    loginUrl.searchParams.set("next", "/admin/photos");
    return withPrivateAdminHeaders(NextResponse.redirect(loginUrl));
  }

  if (role === "site_admin") {
    return withPrivateAdminHeaders(NextResponse.next());
  }

  if (role === "photo_admin") {
    return withPrivateAdminHeaders(
      NextResponse.redirect(new URL("/admin/photos", request.url))
    );
  }

  const loginUrl = new URL("/login", request.url);
  const nextPath = `${pathname}${request.nextUrl.search}`;
  loginUrl.searchParams.set("next", nextPath);
  return withPrivateAdminHeaders(NextResponse.redirect(loginUrl));
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/login"],
};
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
사진 봉사자 비밀번호를 공유하기 전에 아래 5가지 보안 항목을 실제 코드에서 검증해 주세요.
1) 사진 업로드 전용(photo_admin)으로 로그인한 상태에서 주소창에 /admin을 입력하면 즉시 /admin/photos로 리다이렉트되는가?
2) photo_admin 쿠키로 공지사항, 주보, 교회 설정 수정 API나 갤러리가 아닌 일반 첨부파일 업로드를 호출했을 때 서버가 403 Forbidden으로 차단하는가?
3) PHOTO_ADMIN_PASSWORD 환경변수를 새 값으로 바꾸면 기존에 발급된 봉사자 쿠키만 즉시 만료되고 사이트 관리자(site_admin) 세션은 유지되는가?
4) 로그인 API에 IP 기준 연속 실패 제한(Rate Limit 429)이 걸려 있고 /login?next=//external.com 같은 외부 리다이렉트가 차단되는가?
5) 로그인 쿠키에 HttpOnly, SameSite=Strict가 적용되어 있고 관리자 모든 경로에 X-Robots-Tag: noindex가 설정되어 있는가?
```
~~~~~
