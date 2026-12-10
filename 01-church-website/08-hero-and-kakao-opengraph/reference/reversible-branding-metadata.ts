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
