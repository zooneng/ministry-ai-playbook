const UPLOAD_BUCKET_NAME = "church-uploads";
const DEFAULT_SERVER_AUTH_EMAIL = "server-admin@example-church.internal";
const CLOUD_FETCH_TIMEOUT_MS = 8000;

interface SupabaseAuthCache {
  readonly url: string;
  readonly accessToken: string;
  readonly expiresAtMs: number;
}

let cachedServerAuth: SupabaseAuthCache | null = null;
let inflightTokenPromise: Promise<string> | null = null;

type SupabaseConfig =
  | {
      readonly mode: "service_role";
      readonly url: string;
      readonly serviceKey: string;
    }
  | {
      readonly mode: "server_user";
      readonly url: string;
      readonly anonKey: string;
      readonly serverEmail: string;
      readonly serverSecret: string;
    };

function cleanEnvValue(raw: string | undefined): string {
  return (raw ?? "").trim().replace(/^['"]+|['"]+$/g, "");
}

function getSupabaseConfig(): SupabaseConfig | null {
  const rawUrl = cleanEnvValue(process.env.SUPABASE_URL);
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
    return null;
  }
  const url = rawUrl.replace(/\/+$/, "");

  const serviceKey = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (serviceKey) {
    return { mode: "service_role", url, serviceKey };
  }

  const anonKey = cleanEnvValue(process.env.SUPABASE_ANON_KEY);
  const serverSecret = cleanEnvValue(process.env.SUPABASE_SERVER_SECRET);
  const serverEmail =
    cleanEnvValue(process.env.SUPABASE_SERVER_EMAIL) ||
    DEFAULT_SERVER_AUTH_EMAIL;
  if (anonKey && serverSecret) {
    return { mode: "server_user", url, anonKey, serverEmail, serverSecret };
  }

  return null;
}

export function isCloudStoreEnabled(): boolean {
  return getSupabaseConfig() !== null;
}

async function resolveSupabaseAuthHeaders(
  cfg: SupabaseConfig
): Promise<{ readonly apikey: string; readonly Authorization: string }> {
  if (cfg.mode === "service_role") {
    return {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
    };
  }

  const now = Date.now();
  if (
    cachedServerAuth &&
    cachedServerAuth.url === cfg.url &&
    cachedServerAuth.expiresAtMs - now > 120_000
  ) {
    return {
      apikey: cfg.anonKey,
      Authorization: `Bearer ${cachedServerAuth.accessToken}`,
    };
  }

  if (!inflightTokenPromise) {
    inflightTokenPromise = (async () => {
      const response = await fetch(
        `${cfg.url}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: {
            apikey: cfg.anonKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: cfg.serverEmail,
            password: cfg.serverSecret,
          }),
          cache: "no-store",
          signal: AbortSignal.timeout(CLOUD_FETCH_TIMEOUT_MS),
        }
      );

      if (!response.ok) {
        const detail = await response.text();
        throw new Error(
          `Cloud server authentication failed (${response.status}): ${detail.slice(0, 200)}`
        );
      }

      const payload = (await response.json()) as {
        readonly access_token?: string;
        readonly expires_in?: number;
      };
      if (!payload.access_token) {
        throw new Error("Cloud server access token missing in response.");
      }

      const ttlSec =
        typeof payload.expires_in === "number" && payload.expires_in > 60
          ? payload.expires_in
          : 3600;
      cachedServerAuth = {
        url: cfg.url,
        accessToken: payload.access_token,
        expiresAtMs: Date.now() + ttlSec * 1000,
      };
      return payload.access_token;
    })().finally(() => {
      inflightTokenPromise = null;
    });
  }

  const token = await inflightTokenPromise;
  return {
    apikey: cfg.anonKey,
    Authorization: `Bearer ${token}`,
  };
}

export async function readCloudJson<T>(
  storeKey: string
): Promise<{ readonly found: boolean; readonly value?: T }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { found: false };
  }

  const authHeaders = await resolveSupabaseAuthHeaders(cfg);
  const endpoint = `${cfg.url}/rest/v1/app_kv_store?key=eq.${encodeURIComponent(
    storeKey
  )}&select=value`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: authHeaders,
    cache: "no-store",
    signal: AbortSignal.timeout(CLOUD_FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Cloud KV read failed (${response.status}): ${detail.slice(0, 200)}`
    );
  }

  const rows = (await response.json()) as readonly { readonly value: T }[];
  if (!Array.isArray(rows) || rows.length === 0) {
    return { found: false };
  }

  return { found: true, value: rows[0].value };
}

export async function writeCloudJson(
  storeKey: string,
  value: unknown
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return;
  }

  const authHeaders = await resolveSupabaseAuthHeaders(cfg);
  const endpoint = `${cfg.url}/rest/v1/app_kv_store?on_conflict=key`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      ...authHeaders,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify([
      {
        key: storeKey,
        value,
        updated_at: new Date().toISOString(),
      },
    ]),
    signal: AbortSignal.timeout(CLOUD_FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Cloud KV write failed (${response.status}): ${detail.slice(0, 200)}`
    );
  }
}

export { UPLOAD_BUCKET_NAME };
