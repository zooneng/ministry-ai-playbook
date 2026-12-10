# 원클릭 AI 학습 통합본 — 대표 배경 및 카카오톡 공유(`OpenGraph`) 사진 원클릭 교체와 복원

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

1. **교회 기본 표기 정보**: 카카오톡 링크 공유 카드에 표시할 교회 공식 명칭, 소속 교단, 한 줄 표어, 기본 본당 사진을 확인하십시오.
2. **교체 가능 슬롯 범위**: 관리자 화면에서 직접 바꿀 사진 항목(`메인 본당 배경`, `카카오톡 공유 대표 사진`, `하위 페이지 상단 배너`, `교회 로고`)을 확인하십시오.

---

## 2. `[필수 핵심]` 비파괴 복원 슬롯 및 동적 `OpenGraph` 설계 규칙

1. **원본 기본 이미지 보존 원칙** (`defaultUrl`):
   - `public/` 폴더 안의 초기 기본 사진 파일은 절대 덮어쓰거나 삭제하지 마십시오. 관리자가 새로 올린 클라우드 주소(`customUrl`)를 별도 필드에 저장하고 값이 비어 있으면 자동으로 `defaultUrl`을 반환합니다.
   - `기본 이미지로 되돌리기` 버튼을 누르면 `customUrl`만 빈 문자열로 초기화하여 `0.1초` 만에 깨짐 없이 원래 디자인으로 복구되게 합니다.
2. **루트 `generateMetadata()` 절대 경로 및 캐시 갱신 처리**:
   - `metadataBase: new URL(siteOrigin)`을 반드시 지정해 상대 경로 기본 이미지도 카카오톡 크롤러가 읽을 수 있는 전체 `https://` 주소로 출력되게 합니다.
   - 공유 이미지를 교체할 때마다 수정 시각을 기반으로 `?v=${ver}` 쿼리를 붙여 카카오톡 미리보기 캐시가 새 이미지를 다시 수집하도록 유도합니다.
3. **관리자 화면 내 카카오톡 미리보기 프레임 및 가독성 보호막**:
   - 관리자 편집 화면 안에 `1200 x 630` 비율의 가상 카카오톡 공유 카드 미리보기를 함께 띄워 저장 전에 잘림 여부를 눈으로 확인하게 합니다.
   - 밝은 낮 시간대 본당 사진을 올려도 흰색 환영 문구가 선명하게 읽히도록 배경 이미지 위에 반투명 어두운 그라데이션 오버레이를 항상 유지합니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/reversible-branding-metadata.ts`

```ts
import type { Metadata } from "next";

export interface ChurchBrandingSlots {
  readonly name: string;
  readonly denomination: string;
  readonly slogan: string;
  readonly shortAddress: string;
  readonly foundedYear: number;
  readonly heroImageUrl?: string;
  readonly ogShareImageUrl?: string;
  readonly defaultSubpageBannerUrl?: string;
  readonly logoUrl?: string;
  readonly brandingUpdatedAtIso?: string;
}

export const DEFAULT_BRANDING_ASSETS = {
  heroImageUrl: "/images/hero-default.jpg",
  ogShareImageUrl: "/images/og-share-default.jpg",
  defaultSubpageBannerUrl: "/images/subpage-banner-default.jpg",
  logoUrl: "/images/church-logo-default.svg",
} as const;

export function resolveVersionedAssetUrl(
  customUrl: string | undefined,
  defaultUrl: string,
  updatedAtIso?: string
): string {
  const trimmed = customUrl?.trim() ?? "";
  if (!trimmed) return defaultUrl;
  const ver = updatedAtIso ? Date.parse(updatedAtIso) || 1 : 1;
  const sep = trimmed.includes("?") ? "&" : "?";
  return `${trimmed}${sep}v=${ver}`;
}

export function resolveSafeSiteOrigin(rawOrigin: string | undefined): URL {
  const trimmed = (rawOrigin ?? "").trim();
  if (!trimmed) return new URL("http://localhost:3000");
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    return new URL(withScheme);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export function buildChurchSiteMetadata(params: {
  readonly siteOrigin: string;
  readonly branding: ChurchBrandingSlots;
}): Metadata {
  const { siteOrigin, branding } = params;
  const fullTitle = branding.slogan.trim()
    ? `${branding.name} — ${branding.slogan}`
    : branding.name;

  const ogImage = resolveVersionedAssetUrl(
    branding.ogShareImageUrl,
    DEFAULT_BRANDING_ASSETS.ogShareImageUrl,
    branding.brandingUpdatedAtIso
  );

  return {
    metadataBase: resolveSafeSiteOrigin(siteOrigin),
    title: {
      default: fullTitle,
      template: `%s | ${branding.name}`,
    },
    description: `${branding.denomination} ${branding.foundedYear}년 설립 ${branding.shortAddress} ${branding.name} 공식 홈페이지`,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      title: fullTitle,
      description: `${branding.denomination} ${branding.name} 공식 홈페이지`,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${branding.name} 대표 이미지`,
        },
      ],
    },
  };
}
```

====================================================================
[최종 완료 점검표]
====================================================================

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
배경 사진 교체 및 카카오톡 링크 미리보기 기능을 아래 5가지 기준으로 점검해 주세요.
1) 루트 layout.tsx의 generateMetadata()에 metadataBase가 설정되어 og:image가 상대 경로가 아닌 전체 https:// 주소로 출력되는가?
2) 관리자 화면에서 카카오톡 공유 이미지를 교체하면 주소 뒤에 버전 값(?v=...)이 붙어 캐시 갱신이 이루어지며 미리보기 카드가 함께 표시되는가?
3) 본당 메인 배경, 카톡 공유 이미지, 하위 배너, 로고 각 항목에서 '기본 이미지로 되돌리기'를 눌렀을 때 초기 사진으로 즉시 복원되는가?
4) 밝은 낮 시간대 본당 사진을 배경으로 올려도 어두운 그라데이션 오버레이 덕분에 흰색 안내 글씨가 선명하게 읽히는가?
5) 사진 업로드 전용 봉사자 계정(photo_admin)으로는 홈페이지 대표 배경이나 로고 설정을 변경할 수 없게 차단되어 있는가?
```
~~~~~
