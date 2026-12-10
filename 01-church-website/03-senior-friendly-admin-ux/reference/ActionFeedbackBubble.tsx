"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface ClickAnchor {
  readonly top: number;
  readonly left: number;
}

const BUBBLE_MAX_WIDTH = 300;

let lastClickAnchor: ClickAnchor | null = null;
let listenerCount = 0;

function captureClickAnchor(event: MouseEvent): void {
  const target =
    event.target instanceof Element
      ? event.target.closest("button, label, a, [role='button']")
      : null;
  if (!target) return;

  const rect = target.getBoundingClientRect();
  const maxLeft =
    window.scrollX +
    document.documentElement.clientWidth -
    BUBBLE_MAX_WIDTH -
    12;

  lastClickAnchor = {
    top: rect.bottom + window.scrollY + 8,
    left: Math.max(
      window.scrollX + 12,
      Math.min(rect.left + window.scrollX, maxLeft)
    ),
  };
}

export function useActionAnchorTracking(): void {
  useEffect(() => {
    if (listenerCount === 0) {
      document.addEventListener("click", captureClickAnchor, true);
    }
    listenerCount += 1;
    return () => {
      listenerCount -= 1;
      if (listenerCount === 0) {
        document.removeEventListener("click", captureClickAnchor, true);
      }
    };
  }, []);
}

export interface ActionFeedbackBubbleProps {
  readonly text: string;
  readonly tone: "success" | "error";
  readonly triggerKey?: number;
}

export function ActionFeedbackBubble({
  text,
  tone,
  triggerKey,
}: ActionFeedbackBubbleProps) {
  const [anchor, setAnchor] = useState<ClickAnchor | null>(() => lastClickAnchor);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (lastClickAnchor) {
      setAnchor(lastClickAnchor);
      lastClickAnchor = null;
    }
    setVisible(true);
    const timer = window.setTimeout(
      () => setVisible(false),
      tone === "error" ? 9000 : 4500
    );
    return () => window.clearTimeout(timer);
  }, [text, tone, triggerKey]);

  if (!anchor || !visible || typeof document === "undefined") return null;

  return createPortal(
    <div
      role={tone === "error" ? "alert" : "status"}
      style={{ top: anchor.top, left: anchor.left, maxWidth: BUBBLE_MAX_WIDTH }}
      className={`absolute z-[70] rounded-xl border px-3 py-2 text-xs font-bold shadow-lg ${
        tone === "error"
          ? "bg-red-50 border-red-300 text-red-800"
          : "bg-[#E8F5E9] border-[#2E7D32] text-[#1B5E20]"
      }`}
    >
      {text}
    </div>,
    document.body
  );
}
