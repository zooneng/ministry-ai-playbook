# 원클릭 AI 학습 통합본 — 한국 시각 자동 만료 예약 팝업 및 모바일 단일 카드 모달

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

1. **팝업 게시 형태**: 포스터 이미지 위주로 올리시나요, 온라인 신청 링크 버튼이 달린 텍스트 안내문도 함께 쓰시나요?
2. **노출 위치**: 설교나 주보 바로가기 링크로 들어온 성도를 방해하지 않도록 첫 화면(`/`)에만 팝업을 띄울까요? (첫 화면 단독 노출 권장)

---

## 2. `[필수 핵심]` 한국 시각 판정 및 모바일 안전 모달 규칙

1. **한국 표준시 기준 상태 판정** (`KST`, `UTC+9`):
   - 서버 기본 `UTC` 시각 대신 `Date.now() + 9 * 60 * 60 * 1000`에서 추출한 `YYYY-MM-DD` 문자열로 `scheduled`(예약 대기), `live`(게시 중), `expired`(기간 만료), `hidden`(비활성) 네 상태를 판정합니다.
   - 관리자 목록에 현재 상태 배지를 한글로 분명히 표시해 왜 화면에 뜨거나 안 뜨는지 즉시 알 수 있게 합니다.
2. **`이번 주일까지` 원클릭 날짜 입력 버튼** (`getUpcomingSundayIso`):
   - 달력에서 일일이 날짜를 세지 않아도 클릭 한 번으로 돌아오는 주일 날짜가 `종료일` 칸에 채워지게 구성합니다.
3. **안전한 링크 프로토콜 검사** (`sanitizePopupHref`):
   - 팝업 연결 주소는 단일 `/`로 시작하는 내부 경로(`//` 제외) 또는 `http://`, `https://` 주소만 허용하고 `javascript:` 같은 스크립트 주소는 차단합니다.
4. **모바일 단일 카드 페이저 및 빈 껍데기 방지**:
   - 활성 팝업이 2개 이상일 때 창을 여러 겹 띄우지 말고 단일 카드 모달 안에서 이전 및 다음 버튼(`1 / N`)으로 넘겨 보게 구현합니다.
   - 포스터 높이를 `max-h-[65vh] object-contain`으로 제한해 작은 스마트폰에서도 하단의 `오늘 하루 보지 않기` (`localStorage` 일자별 저장)와 `닫기` 버튼이 항상 화면 안에 보이게 유지합니다.
   - 제목, 본문, 이미지가 모두 비어 있는 행은 실수로 활성화 스위치를 켜도 빈 상자로 노출되지 않게 막습니다(`hasPopupRenderableBody`).

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/popup-schedule-utils.ts`

```ts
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
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
예약 팝업 기능을 아래 5가지 기준으로 점검해 주세요.
1) 팝업 시작일과 종료일이 서버 UTC가 아닌 한국 시각(KST, UTC+9) 자정을 기준으로 정확히 노출되고 만료되는가?
2) 제목, 본문, 이미지가 모두 비어 있는 팝업은 실수로 활성화 스위치를 켜더라도 빈 상자로 뜨지 않고 숨김 처리되는가?
3) 활성 팝업이 2개 이상일 때 스마트폰 화면에서 창이 여러 겹 겹치지 않고 하나의 카드 안에서 이전/다음으로 넘겨 볼 수 있는가?
4) 세로로 긴 포스터 이미지를 올렸을 때도 하단의 '오늘 하루 보지 않기'와 '닫기' 버튼이 스마트폰 화면 안에 항상 보이는가?
5) 팝업 링크 입력칸에 javascript: 같은 위험한 프로토콜이 차단(sanitizePopupHref)되어 있는가?
```
~~~~~
