export interface ScheduledPopupItem {
  readonly id: string;
  readonly isActive: boolean;
  readonly title: string;
  readonly content: string;
  readonly imageUrl?: string;
  readonly linkUrl?: string;
  readonly linkLabel?: string;
  readonly startDate?: string; // YYYY-MM-DD (KST)
  readonly endDate?: string; // YYYY-MM-DD (KST)
}

export type PopupDisplayStatus = "live" | "scheduled" | "expired" | "hidden";

export function getKstDateString(now: Date = new Date()): string {
  const kstMs = now.getTime() + 9 * 60 * 60 * 1000;
  return new Date(kstMs).toISOString().slice(0, 10);
}

export function hasPopupRenderableBody(popup: ScheduledPopupItem): boolean {
  return Boolean(
    popup.imageUrl?.trim() || popup.title.trim() || popup.content.trim()
  );
}

export function resolvePopupStatus(
  popup: ScheduledPopupItem,
  todayIso: string = getKstDateString()
): PopupDisplayStatus {
  if (!popup.isActive || !hasPopupRenderableBody(popup)) {
    return "hidden";
  }
  const start = popup.startDate?.trim() ?? "";
  const end = popup.endDate?.trim() ?? "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(start) && todayIso < start) {
    return "scheduled";
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(end) && todayIso > end) {
    return "expired";
  }
  return "live";
}

export function sanitizePopupHref(raw?: string): {
  readonly href: string;
  readonly external: boolean;
} | null {
  const trimmed = raw?.trim() ?? "";
  if (
    !trimmed ||
    trimmed.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    return null;
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { href: trimmed, external: false };
  }
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return { href: parsed.href, external: true };
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function addDaysToIsoDate(baseIso: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(baseIso);
  if (!match) return baseIso;
  const utc = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days)
  );
  const y = utc.getUTCFullYear();
  const m = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const d = String(utc.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getUpcomingSundayIso(
  todayIso: string = getKstDateString()
): {
  readonly dateIso: string;
  readonly label: string;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(todayIso);
  if (!match) {
    return { dateIso: todayIso, label: "이번 주일까지" };
  }
  const utc = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  );
  const dayOfWeek = utc.getUTCDay();
  if (dayOfWeek === 0) {
    return {
      dateIso: addDaysToIsoDate(todayIso, 7),
      label: "다음 주일까지",
    };
  }
  return {
    dateIso: addDaysToIsoDate(todayIso, 7 - dayOfWeek),
    label: "이번 주일까지",
  };
}
