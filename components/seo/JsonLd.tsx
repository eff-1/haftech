import React from "react";
import type { Article, CmsSettings, FaqItem, Project } from "@/lib/schema";
import type { ServiceLanding } from "@/content/services-catalog";

interface JsonLdProps {
  data: Record<string, unknown>;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data),
      }}
    />
  );
}

export function getOrganizationJsonLd(baseUrl: string, settings?: CmsSettings) {
  const email = settings?.contactEmail || "haftechhq@gmail.com";
  const sameAs = [
    settings?.socials?.linkedin || "https://linkedin.com/in/fsdev-faruq",
    settings?.socials?.x || "https://x.com/faruq_dev",
    settings?.socials?.github,
    settings?.socials?.instagram,
  ].filter((u): u is string => Boolean(u && u.trim().length > 0));

  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${baseUrl}/#organization`,
    name: settings?.brandName || "HafTech",
    alternateName: "HafTech Studio",
    url: baseUrl,
    logo: {
      "@type": "ImageObject",
      url: `${baseUrl}${settings?.logoUrl || "/brand/ht-symbol.png"}`,
      width: 512,
      height: 512,
    },
    image: `${baseUrl}/opengraph-image`,
    description:
      "HafTech is a software development company in Lagos, Nigeria and remote international engineering studio led by Faruq Ariyo, building custom software, SaaS platforms, web applications, backend systems, and business automation.",
    founder: {
      "@type": "Person",
      name: "Faruq Ariyo",
      jobTitle: "Founder & Full-Stack Software Engineer",
      url: `${baseUrl}/founder`,
    },
    areaServed: [
      { "@type": "City", name: "Lagos" },
      { "@type": "Country", name: "Nigeria" },
      { "@type": "Place", name: "Worldwide" },
    ],
    knowsAbout: [
      "Custom Software Development",
      "Web Application Development",
      "SaaS Development",
      "Backend Engineering",
      "API Development",
      "Business Automation",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email,
      contactType: "customer support",
      availableLanguage: ["English"],
    },
    sameAs,
  };
}

export function getWebSiteJsonLd(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    name: "HafTech",
    url: baseUrl,
    publisher: { "@id": `${baseUrl}/#organization` },
  };
}

export function getPersonJsonLd(baseUrl: string, settings?: CmsSettings) {
  const sameAs = [
    settings?.socials?.linkedin || "https://linkedin.com/in/fsdev-faruq",
    settings?.socials?.x || "https://x.com/faruq_dev",
    settings?.socials?.github,
    settings?.socials?.instagram,
  ].filter((u): u is string => Boolean(u && u.trim().length > 0));

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Faruq Ariyo",
    alternateName: "Faruq Ariyo O.",
    jobTitle: "Founder & Full-Stack Software Engineer",
    email: "ariyofaruq1@gmail.com",
    worksFor: {
      "@type": "Organization",
      name: "HafTech",
      url: baseUrl,
    },
    homeLocation: {
      "@type": "Place",
      name: "Lagos, Nigeria",
    },
    url: `${baseUrl}/founder`,
    image: `${baseUrl}/media/founder-portrait.jpg`,
    sameAs,
  };
}

export function getContactPageJsonLd(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact HafTech",
    url: `${baseUrl}/contact`,
    description:
      "Start a conversation or book a technical discovery call with HafTech for software engineering, SaaS, web development, or backend systems.",
    mainEntity: {
      "@type": "Organization",
      name: "HafTech",
      url: baseUrl,
      email: "haftechhq@gmail.com",
    },
  };
}

export function getProjectJsonLd(
  project: Project,
  baseUrl: string,
  path: "work" | "projects"
) {
  const isApp =
    project.technologies.length > 0 &&
    (project.category.toLowerCase().includes("saas") ||
      project.category.toLowerCase().includes("software") ||
      project.category.toLowerCase().includes("web"));

  return {
    "@context": "https://schema.org",
    "@type": isApp ? "SoftwareApplication" : "CreativeWork",
    name: project.title,
    description: project.seoDescription || project.summary,
    applicationCategory: project.category,
    operatingSystem: isApp ? "Web" : undefined,
    url: `${baseUrl}/${path}/${project.slug}`,
    dateModified: project.statusVerifiedOn,
    author: {
      "@type": "Organization",
      name: "HafTech",
      url: baseUrl,
    },
    keywords: project.technologies.join(", "),
  };
}

export function getServiceJsonLd(service: ServiceLanding, baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    serviceType: service.title,
    description: service.seoDescription,
    url: `${baseUrl}/services/${service.slug}`,
    provider: {
      "@type": "Organization",
      name: "HafTech",
      url: baseUrl,
    },
    areaServed: [
      { "@type": "City", name: "Lagos" },
      { "@type": "Country", name: "Nigeria" },
      { "@type": "Place", name: "Worldwide" },
    ],
  };
}

export function getBreadcrumbJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function getFaqJsonLd(faqs: FaqItem[]) {
  if (!faqs || faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function getArticleJsonLd(article: Article, baseUrl: string) {
  const imageUrl = article.coverImage.startsWith("http")
    ? article.coverImage
    : `${baseUrl}${article.coverImage.startsWith("/") ? "" : "/"}${article.coverImage}`;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    image: [imageUrl],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    articleSection: article.category,
    author: {
      "@type": "Person",
      name: article.author || "Faruq Ariyo",
      url: `${baseUrl}/founder`,
    },
    publisher: {
      "@type": "Organization",
      name: "HafTech",
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/brand/ht-symbol.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}/insights/${article.slug}`,
    },
  };
}
