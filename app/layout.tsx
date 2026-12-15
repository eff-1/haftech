import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import "../styles/globals.css";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BuildLineRail } from "@/components/layout/BuildLineRail";
import { PageAtmosphere } from "@/components/layout/PageAtmosphere";
import { StudioPreloader } from "@/components/layout/StudioPreloader";
import { copy } from "@/content/copy";
import { JsonLd, getOrganizationJsonLd, getWebSiteJsonLd } from "@/components/seo/JsonLd";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { getSiteUrl } from "@/lib/seo";
import { SiteTelemetry } from "@/components/analytics/SiteTelemetry";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { AppMotionRoot } from "@/components/motion/AppMotionRoot";
import { getSiteSettingsAsync } from "@/lib/content";

const siteUrl = getSiteUrl();
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-KLDWXQ47";

export const viewport: Viewport = {
  themeColor: "#283949",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HafTech — Software Development Company in Lagos, Nigeria & Global Studio",
    template: "%s — HafTech",
  },
  description:
    "HafTech is a software development company in Nigeria (Lagos) engineering custom software, SaaS platforms, web applications, backend systems, and APIs for Nigerian and international businesses.",
  keywords: [
    "HafTech",
    "software development company in Nigeria",
    "software development company in Lagos",
    "web development company in Nigeria",
    "website development in Lagos",
    "full-stack development services",
    "custom software development",
    "SaaS development company",
    "web application development",
    "backend engineering",
    "business automation",
    "software developers for startups",
    "remote software development agency",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "en_NG",
    alternateLocale: ["en_US", "en_GB"],
    url: siteUrl,
    siteName: "HafTech",
    title: "HafTech — Software Development Company in Nigeria & Global Engineering Studio",
    description: copy.description,
    images: [
      {
        url: `${siteUrl}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "HafTech Software Engineering Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HafTech — Software Development Studio",
    description: copy.description,
    creator: "@faruq_dev",
    images: [`${siteUrl}/opengraph-image`],
  },
  robots: {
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const hdrs = await headers();
  const isConsole = hdrs.get("x-haftech-console") === "1";

  if (isConsole) {
    return (
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="preload" href="/fonts/Boska-Variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
          <link rel="preload" href="/fonts/Switzer-Variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        </head>
        <body suppressHydrationWarning className="bg-[var(--bg)] text-[var(--text)] min-h-screen">
          <main id="main" className="min-h-screen">{children}</main>
        </body>
      </html>
    );
  }

  const settings = await getSiteSettingsAsync();
  const orgJsonLd = getOrganizationJsonLd(siteUrl, settings);
  const websiteJsonLd = getWebSiteJsonLd(siteUrl);
  const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const gscVerify = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
  const bingVerify = process.env.NEXT_PUBLIC_BING_VERIFICATION;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script id="google-tag-manager" strategy="beforeInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
        <link rel="preload" href="/fonts/Boska-Variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Switzer-Variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {gscVerify && <meta name="google-site-verification" content={gscVerify} />}
        {bingVerify && <meta name="msvalidate.01" content={bingVerify} />}
        <JsonLd data={orgJsonLd} />
        <JsonLd data={websiteJsonLd} />
      </head>
      <body suppressHydrationWarning>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        <AppMotionRoot>
          <StudioPreloader />
          <PageAtmosphere />
          <SmoothScroll>
            <a className="skip-link" href="#main">Skip to content</a>
            <BuildLineRail />
            <SiteNav />
            <main id="main" className="relative z-10">{children}</main>
            <SiteFooter />
          </SmoothScroll>
          <SiteTelemetry gaMeasurementId={gaMeasurementId} />
          <FloatingWhatsApp whatsappNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER} />
        </AppMotionRoot>
      </body>
    </html>
  );
}

