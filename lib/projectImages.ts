export const PROJECT_IMAGES: Record<string, { src: string; alt: string }> = {
  deendrip: {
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
  jimmarof: {
    src: "/media/sector-commerce.jpg",
    alt: "Jimmarof multi-vendor e-commerce marketplace architecture",
  },
  realtyintel: {
    src: "/media/process-architect.jpg",
    alt: "RealtyIntel real-estate lead intelligence architecture",
  },
};

export function getProjectImage(slug: string, title: string): { src: string; alt: string } {
  const match = PROJECT_IMAGES[slug.toLowerCase()];
  if (match) return match;
  return {
    src: "/media/sector-software.jpg",
    alt: `${title} software system architecture preview`,
  };
}
