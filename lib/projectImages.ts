export const PROJECT_IMAGES: Record<string, { src: string; alt: string }> = {
  deendrip: {
    src: "/media/deendrip-hero.webp",
    alt: "Deen Drip streetwear storefront hero — Made to Move, Grounded in Faith",
  },
  "deen-drip": {
    src: "/media/deendrip-hero.webp",
    alt: "Deen Drip streetwear storefront hero — Made to Move, Grounded in Faith",
  },
  axiora: {
    src: "/media/axiora-dashboard.webp",
    alt: "Axiora AI-native business operating system dashboard",
  },
  buildrift: {
    src: "/media/buildrift-preview.webp",
    alt: "BUILDRIFT Web3 builder reputation and wallet connection interface",
  },
  "kranich-immobilien": {
    src: "/media/kranich-immobilien.webp",
    alt: "Kranich Immobilien regional property directory across Thuringia, Germany",
  },
  cahootz: {
    src: "/media/cahootz-hero.webp",
    alt: "Cahootz collaborative university study platform hero",
  },
  wahalacheck: {
    src: "/media/wahalacheck-bot.webp",
    alt: "WahalaCheck real-time Telegram civic intelligence bot",
  },
  realtyintel: {
    src: "/media/realtyintel-dashboard.webp",
    alt: "RealtyIntel internal real-estate agency pipeline manager",
  },
  "blessing-poultries": {
    src: "/media/blessing-poultries.webp",
    alt: "Blessing Poultries Farm production and veterinary care storefront",
  },
  "raws-apparel": {
    src: "/media/raws-apparel.webp",
    alt: "Raws Apparel unified fashion discovery and tailoring storefront",
  },
  "retention-saas": {
    src: "/media/retention-saas.webp",
    alt: "Multi-channel customer retention and lifecycle automation engine",
  },
  "auth-dashboard-system": {
    src: "/media/auth-dashboard.webp",
    alt: "Role-based authentication and distributed systems dashboard",
  },
  "chat-app-v2": {
    src: "/media/chat-app-v2.webp",
    alt: "Real-time Socket.IO messaging interface across mobile threads",
  },
};

import type { Project } from "@/lib/schema";

export function getProjectImage(slug: string, title: string): { src: string; alt: string } {
  const match = PROJECT_IMAGES[slug.toLowerCase()];
  if (match) return match;
  return {
    src: "/media/sector-software.jpg",
    alt: `${title} software system architecture preview`,
  };
}

export function resolveProjectImage(project: Pick<Project, "slug" | "title" | "image">): {
  src: string;
  alt: string;
} {
  if (project.image?.src) {
    return {
      src: project.image.src,
      alt: project.image.alt || `${project.title} preview`,
    };
  }
  return getProjectImage(project.slug, project.title);
}
