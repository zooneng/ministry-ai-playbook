# 원클릭 AI 학습 통합본 — 시니어 목회자 및 초보 봉사자 배려형 관리자 화면 UX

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

1. **주 사용 기기 환경**: 주간 업데이트를 주로 교회 행정실 윈도우 PC에서 하시나요, 스마트폰에서도 자주 수정하시나요?
2. **`큰 글씨` 기본값 여부**: 관리자 화면에 처음 들어왔을 때 일반 글씨를 기본으로 두고 상단 스위치로 키우게 할까요, 아니면 처음부터 `큰 글씨`를 기본값으로 켜 둘까요?

---

## 2. `[필수 핵심]` 시니어 친화 UI 엔지니어링 규칙

1. **캡처 단계 클릭 좌표 추적** (`useActionAnchorTracking`):
   - 관리자 레이아웃 마운트 시 `document.addEventListener("click", captureClickAnchor, true)`를 등록해 마지막으로 클릭한 `button`, `label`, `a`, `[role='button']` 요소 바로 아래 좌표를 기억합니다.
   - `ActionFeedbackBubble`이 마운트될 때 `lastClickAnchor = null`로 즉시 비워 클릭 한 번당 최대 한 번의 알림만 고정되게 합니다. 이렇게 해야 나중에 발생한 백그라운드 새로고침 메시지가 이전에 눌렀던 엉뚱한 버튼 옆에 뜨지 않습니다.
   - 오류 문구는 읽을 시간이 충분하도록 성공 알림(`4.5초`)보다 두 배 긴 `9초` 동안 유지합니다.
2. **비밀번호 입력칸 한글 자모 및 `Caps Lock` 실시간 감지**:
   - 입력 문자열에서 `/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(value)`가 참이면 즉시 `"현재 한글 자판으로 입력되고 있습니다. 한/영 키를 눌러 영문으로 전환해 주세요."` 경고를 표시합니다.
   - `onKeyDown`, `onKeyUp`에서 `event.getModifierState("CapsLock")`을 확인해 대문자 잠금 경고를 띄우고 우측에 `글자 보기` 토글 버튼을 배치합니다.
3. **`큰 글씨` 상태 영구 기억**:
   - `localStorage` (`church-admin-large-text`)에 설정값을 저장해 브라우저를 닫았다 열어도 글자 크기 설정(`16px` -> `18~19px` 확대 및 버튼 여백 확대)이 유지되게 합니다.
4. **유니코드 이모지 전면 배제 및 입력 창 일관성**:
   - 버튼과 탭 이름에 운영체제마다 모양이 다르거나 구형 윈도우에서 깨지는 컬러 이모지를 쓰지 않고 한국어 텍스트와 단색 인라인 `SVG` 아이콘만 사용합니다.
   - 모든 게시판에서 새 글 추가 시 빈 행이 즉시 저장되는 방식을 피하고 제목과 본문 입력칸을 먼저 열어 확인 후 등록하게 통일합니다.

---

## 3. 실제 교회 운영에서 발견된 주의사항

- **모바일 화면 우측 잘림 방지**: 스마트폰 오른쪽 끝에 배치된 저장 버튼을 눌렀을 때 풍선이 화면 밖으로 삐져나가지 않도록 `left` 최대값을 `화면 너비 - 풍선 너비 - 12px` 안쪽으로 고정하십시오.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/ActionFeedbackBubble.tsx`

```tsx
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
```

### 참조 원본: `reference/novice-input-guards.tsx`

```tsx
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
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
시니어 교역자와 행정 봉사자가 쓰기 편한 화면인지 아래 5가지 기준으로 점검해 주세요.
1) 스크롤이 긴 관리 화면 맨 아래에서 저장 버튼을 눌렀을 때 화면 꼭대기가 아니라 방금 누른 버튼 바로 아래에 완료 알림풍선이 뜨는가?
2) 모바일 좁은 화면 오른쪽 끝에 있는 버튼을 눌러도 알림풍선이 화면 밖으로 잘리지 않고 안쪽으로 정렬되는가?
3) 비밀번호 입력칸에 한글 자모가 입력되거나 Caps Lock이 켜졌을 때 즉시 안내 문구가 나타나며 '글자 보기' 버튼이 정상 작동하는가?
4) 관리자 상단 '큰 글씨' 모드를 켜고 새로고침해도 설정이 그대로 유지되는가?
5) 관리자 탭과 버튼 전체에 윈도우 구형 환경에서 깨질 수 있는 유니코드 이모지 대신 깔끔한 텍스트와 SVG 아이콘만 사용되었는가?
```
~~~~~
