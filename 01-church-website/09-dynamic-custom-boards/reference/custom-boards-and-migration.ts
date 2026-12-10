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
