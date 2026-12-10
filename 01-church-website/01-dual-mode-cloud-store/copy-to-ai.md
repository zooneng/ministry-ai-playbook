# 원클릭 AI 학습 통합본 — 무설정 로컬 JSON 및 Supabase 이중 저장소와 실시간 용량 표시기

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

1. **저장할 데이터 범위**: 홈페이지에서 관리할 최상위 항목이 기본 구성(`site-content`, `custom-boards`, `inquiries`, `gallery`)으로 충분한가요?
2. **교회 공용 계정 여부**: 담당 교역자가 바뀌어도 소유권이 묶이지 않도록 교회 공식 공용 이메일(`<church-account>@gmail.com`)이 준비되어 있나요?
3. **`[선택 확장]` 용량 막대그래프 포함 여부**: 관리자 화면 상단에 `Supabase` 무료 한도(`DB 500MB`, `파일 1GB`) 실시간 사용량 표시줄을 함께 넣을까요?

---

## 2. `[필수 핵심]` 이중 저장소 및 보안 설계 규칙

1. **단일 JSONB 문서 테이블 구조** (`public.app_kv_store`):
   - 중소형 교회 게시글과 주보는 수천 건 이내이므로 `public.app_kv_store (key text primary key, value jsonb not null, updated_at timestamptz)` 단일 테이블에 도메인 키별로 저장하면 향후 부서나 메뉴가 늘어나도 복잡한 테이블 마이그레이션이 필요 없습니다.
2. **서버 전용 쓰기 경로 및 `RLS` 강제 적용**:
   - `public.app_kv_store`에 즉시 `RLS` 및 `FORCE RLS`를 활성화하고 `revoke all ... from public, anon`으로 익명 방문자(`anon`)의 직접 접근을 이중 차단합니다.
   - `church-uploads` 공개 버킷은 직접 링크 열람만 허용하고 익명 방문자가 전체 파일 목록(`.list()`)을 긁어가지 못하도록 `storage.objects`의 `SELECT` 정책에는 절대 `anon`을 포함하지 않습니다(`is_church_server` 클레임 서버 계정만 허용).
   - 쓰기 요청은 오직 서버 환경변수 `SUPABASE_SERVICE_ROLE_KEY`(절대 `NEXT_PUBLIC_`으로 노출 금지) 또는 `raw_app_meta_data: {"is_church_server": true}` 클레임이 부여된 서버 전용 계정을 거쳐서만 수행합니다.
3. **무설정 로컬 자동 폴백**:
   - `SUPABASE_URL`이 비어 있을 때 `isCloudStoreEnabled()`는 오류 없이 `false`를 반환하고 로컬 디스크 `data/<key>.json` 읽기 및 쓰기로 자동 전환해야 합니다.
   - 로컬에서 실제 교인 명단으로 시험할 경우 공개 저장소에 올라가지 않도록 `.gitignore`에 `*.local.json`을 등록합니다.

---

## 3. `[선택 확장]` 실시간 무료 용량 조회 함수 (`public.church_usage_stats()`)

- `reference/schema.sql`에 수록된 `church_usage_stats()` 함수를 생성하되 반드시 `set search_path = ''`, 미인가 호출 차단(`errcode = '42501'`), `revoke all ... from public, anon`을 함께 적용합니다.
- 로컬 `JSON` 모드에서는 클라우드 용량 표시줄을 숨겨 불필요한 연결 오류가 뜨지 않게 처리합니다.

---

## 4. 실제 교회 운영에서 발견된 주의사항

- **환경변수 앞뒤 따옴표 및 슬래시 혼입**: 비전공자 담당자가 `Vercel` 설정창에 값을 붙여넣을 때 `"https://xyz.supabase.co/"`처럼 따옴표나 끝 슬래시(`/`)가 함께 들어가는 일이 잦으므로 환경변수 파싱 시 양끝 따옴표와 슬래시를 자동 제거하십시오.
- **가짜 초기 샘플 데이터 생성 금지**: 초기 `JSON` 파일에 임의로 지어낸 교회 연혁 연도, 실제처럼 보이는 가짜 계좌번호, 가상 공지사항을 넣지 말고 `000000-00-000000` 자리표시자나 빈 배열로 두십시오.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/cloud-store-pattern.ts`

```ts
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
```

### 참조 원본: `reference/schema.sql`

```sql
-- Target-Neutral Church Website — Hardened Supabase Cloud Persistence Schema

create table if not exists public.app_kv_store (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_kv_store enable row level security;
alter table public.app_kv_store force row level security;

revoke all on table public.app_kv_store from public, anon;
grant select, insert, update, delete on table public.app_kv_store to authenticated, service_role;

drop policy if exists "Church server read kv" on public.app_kv_store;
create policy "Church server read kv"
on public.app_kv_store
for select
to authenticated
using (
  coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
);

drop policy if exists "Church server insert kv" on public.app_kv_store;
create policy "Church server insert kv"
on public.app_kv_store
for insert
to authenticated
with check (
  coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
);

drop policy if exists "Church server update kv" on public.app_kv_store;
create policy "Church server update kv"
on public.app_kv_store
for update
to authenticated
using (
  coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
)
with check (
  coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
);

drop policy if exists "Church server delete kv" on public.app_kv_store;
create policy "Church server delete kv"
on public.app_kv_store
for delete
to authenticated
using (
  coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
);

-- Public bucket serves direct /storage/v1/object/public/church-uploads/<path> URLs WITHOUT
-- granting anon SELECT on storage.objects (which would expose .list() file enumeration).
insert into storage.buckets (id, name, public, file_size_limit)
values ('church-uploads', 'church-uploads', true, 52428800)
on conflict (id) do update
set public = true, file_size_limit = 52428800;

drop policy if exists "Church server select uploads" on storage.objects;
create policy "Church server select uploads"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'church-uploads'
  and coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
);

drop policy if exists "Church server insert uploads" on storage.objects;
create policy "Church server insert uploads"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'church-uploads'
  and coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
);

drop policy if exists "Church server update uploads" on storage.objects;
create policy "Church server update uploads"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'church-uploads'
  and coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
)
with check (
  bucket_id = 'church-uploads'
  and coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
);

drop policy if exists "Church server delete uploads" on storage.objects;
create policy "Church server delete uploads"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'church-uploads'
  and coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'is_church_server')::boolean, false) = true
);

-- Admin header usage meter: callable strictly by service_role or is_church_server claim.
create or replace function public.church_usage_stats()
returns json
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  claims json := (select auth.jwt())::json;
begin
  if coalesce(claims ->> 'role', '') <> 'service_role'
     and coalesce((claims -> 'app_metadata' ->> 'is_church_server')::boolean, false) = false then
    raise exception 'church_usage_stats: forbidden' using errcode = '42501';
  end if;
  return json_build_object(
    'db_bytes', pg_catalog.pg_database_size(pg_catalog.current_database()),
    'storage_bytes', (select coalesce(sum((o.metadata ->> 'size')::bigint), 0) from storage.objects o where o.bucket_id = 'church-uploads'),
    'storage_objects', (select count(*) from storage.objects o where o.bucket_id = 'church-uploads')
  );
end;
$$;

revoke all on function public.church_usage_stats() from public, anon;
grant execute on function public.church_usage_stats() to authenticated, service_role;
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
배포하기 전에 아래 5가지 항목을 실제 코드와 데이터베이스 설정에서 점검하고 통과 여부를 알려 주세요.
1) .env.local 파일이 없는 상태에서 npm run dev를 실행했을 때 오류 없이 로컬 JSON 파일로 읽기와 저장이 모두 동작하는가?
2) SUPABASE_SERVICE_ROLE_KEY나 서버 전용 비밀키가 NEXT_PUBLIC_ 접두사로 브라우저에 노출된 곳은 단 한 군데도 없는가?
3) Supabase의 app_kv_store 테이블에 RLS가 켜져 있고 익명 방문자(anon)가 직접 수정하거나 삭제할 수 없게 차단되어 있는가?
4) church_usage_stats() 함수가 비로그인 외부 호출을 거부(42501)하며 관리자 화면 상단에서 현재 DB 및 스토리지 사용량을 정상 표시하는가?
5) 초기 JSON 파일이나 시드 데이터에 확인되지 않은 가짜 연혁, 예시 은행 계좌, 성도 개인정보가 남아 있지 않은가?
```
~~~~~
