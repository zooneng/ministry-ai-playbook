"use client";

import type { KeyboardEvent } from "react";
import { useEffect, useState } from "react";

const LARGE_TEXT_STORAGE_KEY = "church-admin-large-text";

export function usePersistentLargeText(): {
  readonly largeText: boolean;
  readonly toggleLargeText: () => void;
} {
  const [largeText, setLargeText] = useState(false);

  useEffect(() => {
    try {
      setLargeText(window.localStorage.getItem(LARGE_TEXT_STORAGE_KEY) === "1");
    } catch {
      // Ignore restricted storage environments
    }
  }, []);

  function toggleLargeText(): void {
    setLargeText((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(LARGE_TEXT_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore restricted storage environments
      }
      return next;
    });
  }

  return { largeText, toggleLargeText };
}

export interface NovicePasswordFieldProps {
  readonly value: string;
  readonly onChange: (next: string) => void;
  readonly placeholder?: string;
}

export function NovicePasswordField({
  value,
  onChange,
  placeholder = "비밀번호를 입력해 주세요",
}: NovicePasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const hasHangul = /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(value);

  function handleKeyCheck(event: KeyboardEvent<HTMLInputElement>): void {
    setCapsLockOn(event.getModifierState("CapsLock"));
  }

  return (
    <div className="space-y-2">
      <div className="relative flex items-center">
        <input
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyCheck}
          onKeyUp={handleKeyCheck}
          placeholder={placeholder}
          autoComplete="current-password"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-24 text-base text-gray-900 focus:border-[#1a2744] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-2.5 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-200"
        >
          {showPassword ? "글자 숨김" : "글자 보기"}
        </button>
      </div>

      {hasHangul && (
        <p role="alert" className="text-xs font-bold text-amber-800">
          현재 한글 자판으로 입력되고 있습니다. 한/영 키를 눌러 영문으로 전환해 주세요.
        </p>
      )}
      {capsLockOn && (
        <p role="alert" className="text-xs font-bold text-amber-800">
          대문자 잠금(Caps Lock)이 켜져 있습니다. 대소문자를 확인해 주세요.
        </p>
      )}
    </div>
  );
}
