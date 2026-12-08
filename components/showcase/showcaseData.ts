export interface ShowcaseProject {
  id: string;
  num: string;
  slug: string;
  href?: string;
  sector: string;
  name: string;
  headline: string;
  description: string;
  categories: string[];
  technologies: string[];
  year: string;
  meta: string;
  image: string;
  imageAlt: string;
  liveUrl?: string;
  domainLabel: string;
  presentation: "browser" | "immersive" | "mobile-split";
  accent: string;
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: "deendrip",
    num: "01",
    slug: "deen-drip",
    href: "/work/deen-drip",
    sector: "E-Commerce & Streetwear",
    name: "Deen Drip",
    headline: "Faith-driven streetwear & apparel storefront",
    description:
      "Independent Nigerian Islamic streetwear e-commerce platform ('Fashion That Speaks Deen' / #NoDeenNoDrip) showcasing heavyweight 280–400 GSM tees, hoodies, tracksuits, trousers, and tracked nationwide delivery.",
    categories: ["E-COMMERCE", "STREETWEAR", "DIRECT-TO-CONSUMER"],
    technologies: ["Storefront Architecture", "Catalog & Sizing", "Tracked Dispatch", "Checkout"],
    year: "2026",
    meta: "E-COMMERCE SECTOR · REPRESENTATIVE CASE",
    image: "/media/deendrip-hero.webp",
    imageAlt: "Deen Drip streetwear storefront hero — Made to Move, Grounded in Faith",
    liveUrl: "https://www.deendrip.shop/",
    domainLabel: "deendrip.shop",
    presentation: "browser",
    accent: "#1f5eff",
  },
  {
    id: "axiora",
    num: "02",
    slug: "axiora",
    href: "/projects/axiora",
    sector: "Business Software & AI",
    name: "Axiora",
    headline: "AI-native business operating system",
    description:
      "Connects CRM, invoicing, HR, projects, inventory, support, and automation in one unified environment with human verification.",
    categories: ["SAAS", "AI WORKFLOWS", "FULL-STACK"],
    technologies: ["Neon PostgreSQL", "Resend", "Next.js", "TypeScript"],
    year: "2026",
    meta: "SAAS SECTOR · REPRESENTATIVE CASE",
    image: "/media/axiora-dashboard.webp",
    imageAlt: "Axiora AI-native business operating system dashboard showing CRM, Calendar, Invoicing, Workflows, Analytics, and AI Assistant",
    liveUrl: "https://axiora-dusky.vercel.app",
    domainLabel: "axiora-dusky.vercel.app",
    presentation: "browser",
    accent: "#0d9488",
  },
  {
    id: "buildrift",
    num: "03",
    slug: "buildrift",
    href: "/projects/buildrift",
    sector: "Web3 & Digital Identity",
    name: "BUILDRIFT",
    headline: "Verified builder reputation platform",
    description:
      "Web3 platform turning real event participation into verifiable on-chain builder reputation with SIWE authentication and IPFS storage.",
    categories: ["WEB3", "IDENTITY", "FULL-STACK"],
    technologies: ["Next.js App Router", "TypeScript", "Supabase", "IPFS", "SIWE"],
    year: "2025",
    meta: "WEB3 SECTOR · REPRESENTATIVE CASE",
    image: "/media/buildrift-preview.webp",
    imageAlt: "BUILDRIFT Web3 builder reputation interface showing verified proof of work and wallet connection",
    domainLabel: "buildrift · protocol",
    presentation: "immersive",
    accent: "#2563eb",
  },
  {
    id: "kranich-immobilien",
    num: "04",
    slug: "kranich-immobilien",
    href: "/work/kranich-immobilien",
    sector: "Real Estate & Spatial Intelligence",
    name: "Kranich Immobilien",
    headline: "German regional property brokerage & market platform",
    description:
      "Regional real-estate platform serving Thuringia, Germany (Weimar, Erfurt, Jena, Gotha & Saalfeld-Rudolstadt) with interactive coverage directories, property valuation, seller workflows, and financing tools.",
    categories: ["REAL ESTATE", "GERMANY · DACH", "SPATIAL DIRECTORY"],
    technologies: ["Regional Market Architecture", "Valuation Flows", "Financing Calculators", "SEO"],
    year: "2026",
    meta: "REAL ESTATE SECTOR · INTERNATIONAL CLIENT (GERMANY)",
    image: "/media/kranich-immobilien.webp",
    imageAlt: "Kranich Immobilien regional property directory across Weimar, Weimarer Land, and Saalfeld-Rudolstadt in Thuringia, Germany",
    liveUrl: "https://immobilien-kranichfeld.de/",
    domainLabel: "immobilien-kranichfeld.de",
    presentation: "browser",
    accent: "#8b1e4c",
  },
  {
    id: "cahootz",
    num: "05",
    slug: "cahootz",
    href: "/projects/cahootz",
    sector: "EdTech & Collaboration",
    name: "Cahootz",
    headline: "Collaborative university study platform",
    description:
      "University-focused study platform designed around structured study sessions, peer accountability, and real-time collaboration.",
    categories: ["EDUCATION", "PRODUCT ARCHITECTURE", "COLLABORATION"],
    technologies: ["Product Concept", "Technical Planning", "System Design"],
    year: "2025",
    meta: "EDUCATION SECTOR · REPRESENTATIVE CASE",
    image: "/media/cahootz-hero.webp",
    imageAlt: "Cahootz university study platform hero — Find your people. Go further.",
    domainLabel: "cahootz · study",
    presentation: "mobile-split",
    accent: "#3b82f6",
  },
  {
    id: "wahalacheck",
    num: "06",
    slug: "wahalacheck",
    href: "/projects/wahalacheck",
    sector: "Civic & Automation Bots",
    name: "WahalaCheck",
    headline: "Real-time civic intelligence bot",
    description:
      "Community-sourced Telegram bot providing live fuel availability, power outage updates, and fair-price checks across Nigeria.",
    categories: ["BOTS", "COMMUNITY TOOLS", "AUTOMATION"],
    technologies: ["Node.js", "Telegram Bot API"],
    year: "2024",
    meta: "AUTOMATION SECTOR · REPRESENTATIVE CASE",
    image: "/media/wahalacheck-bot.webp",
    imageAlt: "WahalaCheck 3D Telegram civic intelligence bot tracking fuel availability, power updates, and Naira fair-price checks across Nigeria",
    domainLabel: "t.me/wahalacheck",
    presentation: "mobile-split",
    accent: "#0284c7",
  },
];

