import type { Metadata } from "next";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://haftech.site";
  return raw.replace(/\/+$/, "");
}

export interface BuildMetadataOptions {
  title: string;
  description: string;
  path?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article" | "profile";
  noIndex?: boolean;
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
}

export function buildMetadata(opts: BuildMetadataOptions): Metadata {
  const siteUrl = getSiteUrl();
  const normalizedPath = opts.path
    ? opts.path.startsWith("/")
      ? opts.path
      : `/${opts.path}`
    : "/";
  const canonicalUrl = normalizedPath === "/" ? siteUrl : `${siteUrl}${normalizedPath}`;
  const ogImage = opts.image
    ? opts.image.startsWith("http")
      ? opts.image
      : `${siteUrl}${opts.image.startsWith("/") ? "" : "/"}${opts.image}`
    : `${siteUrl}/opengraph-image`;

  const titleHasBrand = opts.title.toLowerCase().includes("haftech");
  const fullTitle = titleHasBrand ? opts.title : `${opts.title} — HafTech`;

  return {
    title: opts.title,
    description: opts.description,
    ...(opts.keywords && opts.keywords.length > 0 ? { keywords: opts.keywords } : {}),
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      type: opts.type ?? "website",
      locale: "en_NG",
      alternateLocale: ["en_US", "en_GB"],
      url: canonicalUrl,
      siteName: "HafTech",
      title: fullTitle,
      description: opts.description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: opts.imageAlt || fullTitle,
        },
      ],
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
      ...(opts.modifiedTime ? { modifiedTime: opts.modifiedTime } : {}),
      ...(opts.authors ? { authors: opts.authors } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: opts.description,
      images: [ogImage],
      creator: "@faruq_dev",
    },
    robots: opts.noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: { index: false, follow: false },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}
