# 원클릭 AI 학습 통합본 — 무코드 맞춤 게시판 생성, 게시판 간 글 이동, 1클릭 JSON 백업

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

1. **초기 개설 맞춤 게시판**: 기본 게시판(`공지사항`, `주보`, `설교`, `행사앨범`) 외에 처음부터 열어 둘 사역 게시판(`선교소식`, `새가족`, `학사관` 등)이 있나요?
2. **목록 표시 형태**: 각 맞춤 게시판마다 일반 목록형(`list`)과 사진 카드형(`card`) 중 원하는 모양을 선택할 수 있게 할까요?
3. **`[선택 확장]` 전체 백업 탭 포함 여부**: 홈페이지 전체 데이터를 파일 하나로 내려받고 복원하는 `데이터 백업 및 복원` 탭도 함께 추가할까요?

---

## 2. `[필수 핵심]` 맞춤 게시판 및 원자적 글 이동 설계 규칙

1. **영문 주소 검증 및 시스템 예약어 차단** (`slug`) (`validateCustomBoardSlug`):
   - `slug`는 영문 소문자, 숫자, 하이픈 조합(`2~32자`)만 허용하며 `admin`, `login`, `api`, `about`, `worship`, `news`, `youth`, `resources`, `contact`, `boards` 같은 기존 시스템 경로와 겹치면 생성 단계에서 차단합니다.
2. **통합 게시글 이동 시 유실 방지** (`movePostsBetweenCustomBoards`):
   - 게시글을 다른 게시판으로 옮길 때는 대상 게시판에 원본 데이터(작성일, 상단 고정 여부, 본문, 이미지, 첨부 문서)를 먼저 추가한 뒤 원본 게시판에서 제거하여 단일 저장 트랜잭션으로 반영합니다.
3. **게시판 삭제 시 상단 메뉴 동시 정리**:
   - 글이 들어 있는 게시판을 삭제할 때는 현재 게시글 개수를 명시한 2단계 확인을 거치며 삭제와 동시에 상단 내비게이션 메뉴(`navigation`)에 연결된 `/boards/<slug>` 항목도 함께 제거해 죽은 메뉴가 남지 않게 합니다.

---

## 3. `[선택 확장]` 전체 데이터 1클릭 `JSON` 백업 및 무결성 검증

- 백업 파일 복원 시 잘못된 파일 업로드로 운영 데이터가 지워지지 않도록 서버에서 `isValidBackupEnvelope` (`schemaVersion === 1` 및 필수 최상위 키 확인) 검증을 통과한 경우에만 전체 관리자(`site_admin`) 권한으로 복원을 수행합니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/custom-boards-and-migration.ts`

```ts
export interface ManagedBoardPost {
  readonly id: string;
  readonly tag?: string;
  readonly title: string;
  readonly date: string; // YYYY-MM-DD
  readonly content: string;
  readonly pinned?: boolean;
  readonly imageUrl?: string;
  readonly attachmentUrl?: string;
  readonly attachmentName?: string;
}

export interface CustomMinistryBoard {
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly layout: "list" | "card";
  readonly posts: readonly ManagedBoardPost[];
}

export interface ChurchSiteBackupEnvelope {
  readonly schemaVersion: 1;
  readonly exportedAtIso: string;
  readonly siteContent: Record<string, unknown>;
  readonly customBoards: readonly CustomMinistryBoard[];
}

const RESERVED_SLUGS = new Set([
  "admin",
  "login",
  "api",
  "about",
  "worship",
  "news",
  "youth",
  "resources",
  "contact",
  "boards",
]);

export function validateCustomBoardSlug(
  rawSlug: string,
  existingSlugs: ReadonlySet<string>
): { readonly ok: boolean; readonly slug: string; readonly error?: string } {
  const slug = rawSlug.trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]{0,30}[a-z0-9])$/.test(slug)) {
    return {
      ok: false,
      slug,
      error: "게시판 주소는 영문 소문자, 숫자, 하이픈(-) 조합 2~32자로 입력해 주세요.",
    };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return {
      ok: false,
      slug,
      error: "시스템 예약 경로와 겹치는 이름입니다. 다른 영문 주소를 입력해 주세요.",
    };
  }
  if (existingSlugs.has(slug)) {
    return {
      ok: false,
      slug,
      error: "이미 사용 중인 게시판 주소입니다.",
    };
  }
  return { ok: true, slug };
}

export function movePostsBetweenCustomBoards(params: {
  readonly boards: readonly CustomMinistryBoard[];
  readonly fromSlug: string;
  readonly toSlug: string;
  readonly postIds: ReadonlySet<string>;
}): readonly CustomMinistryBoard[] {
  const { boards, fromSlug, toSlug, postIds } = params;
  if (fromSlug === toSlug || postIds.size === 0) return boards;

  const sourceBoard = boards.find((b) => b.slug === fromSlug);
  const targetBoard = boards.find((b) => b.slug === toSlug);
  if (!sourceBoard || !targetBoard) return boards;

  const movingPosts = sourceBoard.posts.filter((p) => postIds.has(p.id));
  if (movingPosts.length === 0) return boards;

  return boards.map((board) => {
    if (board.slug === fromSlug) {
      return {
        ...board,
        posts: board.posts.filter((p) => !postIds.has(p.id)),
      };
    }
    if (board.slug === toSlug) {
      const existingIds = new Set(board.posts.map((p) => p.id));
      const dedupedIncoming = movingPosts.filter((p) => !existingIds.has(p.id));
      return {
        ...board,
        posts: [...dedupedIncoming, ...board.posts],
      };
    }
    return board;
  });
}

export function isValidBackupEnvelope(
  candidate: unknown
): candidate is ChurchSiteBackupEnvelope {
  if (!candidate || typeof candidate !== "object") return false;
  const rec = candidate as Record<string, unknown>;
  return (
    rec.schemaVersion === 1 &&
    typeof rec.exportedAtIso === "string" &&
    Boolean(
      rec.siteContent &&
        typeof rec.siteContent === "object" &&
        !Array.isArray(rec.siteContent)
    ) &&
    Array.isArray(rec.customBoards)
  );
}
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
맞춤 게시판 생성, 글 이동, 데이터 백업 기능을 아래 5가지 기준으로 점검해 주세요.
1) 새 게시판 생성 시 admin, login, api 같은 시스템 예약어와 중복 영문 주소(slug)가 즉시 차단되는가?
2) 게시판에서 다른 게시판으로 글을 이동했을 때 원래 작성일, 본문, 이미지, 첨부 문서가 유실 없이 그대로 옮겨지는가?
3) 맞춤 게시판을 삭제할 때 상단 메뉴(navigation)에 연결된 해당 게시판 링크도 깨진 메뉴로 남지 않고 함께 정리되는가?
4) 전체 데이터 백업 JSON 파일을 내려받은 뒤 복원할 때 올바르지 않은 파일 형식을 검증(isValidBackupEnvelope)하여 오작동을 막는가?
5) 맞춤 게시판 생성, 글 이동, 백업 복원 API가 모두 전체 사이트 관리자(site_admin)에게만 허용되어 있는가?
```
~~~~~
