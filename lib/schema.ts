import { z } from "zod";

export const ProjectStatus = z.enum([
  "concept",
  "exploring",
  "in-development",
  "internal-testing",
  "live",
  "archived",
]);
export const Ownership = z.enum(["client", "haftech", "founder-independent", "joint"]);

export const Contribution = z.object({
  area: z.enum([
    "product-design",
    "frontend",
    "backend",
    "architecture",
    "database",
    "deployment",
    "integrations",
    "other",
  ]),
  who: z.string(),
  role: z.enum(["led", "contributed", "reviewed", "supplied"]),
  notes: z.string().optional(),
});

export const Project = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  summary: z.string(),
  category: z.string(),
  type: z.enum(["work", "project"]),
  ownership: Ownership,
  ownerName: z.string().optional(),
  status: ProjectStatus,
  statusVerifiedOn: z.string(),
  roles: z.array(z.string()),
  technologies: z.array(z.string()),
  image: z
    .object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number() })
    .optional(),
  links: z
    .object({ live: z.string().url(), repo: z.string().url(), caseStudy: z.string() })
    .partial()
    .optional(),
  contributions: z.array(Contribution),
  verified: z.boolean(),
  visible: z.boolean().optional().default(true),
  caseStudy: z.string().optional(),
  problem: z.string().optional(),
  solution: z.string().optional(),
  engineeringApproach: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  // Seed-only, dev-only fields: never rendered.
  openFields: z.array(z.string()).optional(),
  sourceNote: z.string().optional(),
  statusConflict: z.string().optional(),
  featuredCandidate: z.boolean().optional(),
});
export type Project = z.infer<typeof Project>;
export type ProjectStatus = z.infer<typeof ProjectStatus>;
export type Ownership = z.infer<typeof Ownership>;
export type Contribution = z.infer<typeof Contribution>;

export const ProjectFile = z.object({ projects: z.array(Project) });

export const ArticleCategory = z.enum([
  "Software Engineering",
  "Web Development",
  "SaaS Development",
  "Backend Engineering",
  "Business Automation",
  "Technology in Nigeria",
]);
export type ArticleCategory = z.infer<typeof ArticleCategory>;

export const ArticleStatus = z.enum(["draft", "published", "scheduled", "archived"]);
export type ArticleStatus = z.infer<typeof ArticleStatus>;

export const Article = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(5),
  excerpt: z.string().min(20),
  content: z.string().min(40),
  category: ArticleCategory,
  status: ArticleStatus,
  coverImage: z.string().default("/opengraph-image"),
  altText: z.string().default("HafTech Engineering Insights cover"),
  author: z.string().default("Faruq Ariyo"),
  publishedAt: z.string(),
  updatedAt: z.string(),
  scheduledFor: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  readingTime: z.string().default("5 min read"),
});
export type Article = z.infer<typeof Article>;

export const ArticleFile = z.object({ articles: z.array(Article) });

export const MediaAsset = z.object({
  id: z.string(),
  url: z.string(),
  filename: z.string(),
  altText: z.string().default(""),
  format: z.string().default("webp"),
  width: z.number().optional(),
  height: z.number().optional(),
  sizeBytes: z.number().optional(),
  uploadedAt: z.string(),
  source: z.enum(["static", "upload", "blob"]).default("upload"),
});
export type MediaAsset = z.infer<typeof MediaAsset>;

export const FaqItem = z.object({
  question: z.string(),
  answer: z.string(),
});
export type FaqItem = z.infer<typeof FaqItem>;

export const CmsSiteContent = z.object({
  heroHeadlineLine1: z.string(),
  heroHeadlineLine2: z.string(),
  heroSupport: z.string(),
  philosophyHeading: z.string(),
  closingHeading: z.string(),
  closingCtaPrimary: z.string(),
  servicesSummary: z.string(),
  defaultSeoTitle: z.string(),
  defaultSeoDescription: z.string(),
  defaultOgImage: z.string(),
  serviceOverrides: z
    .record(
      z.string(),
      z.object({
        title: z.string().optional(),
        summary: z.string().optional(),
        ctaLabel: z.string().optional(),
        seoTitle: z.string().optional(),
        seoDescription: z.string().optional(),
        faqs: z.array(FaqItem).optional(),
      })
    )
    .optional(),
});
export type CmsSiteContent = z.infer<typeof CmsSiteContent>;

export const CmsSettings = z.object({
  brandName: z.string(),
  tagline: z.string(),
  contactEmail: z.string().email(),
  whatsappNumber: z.string().optional(),
  locationLabel: z.string(),
  logoUrl: z.string(),
  faviconUrl: z.string(),
  socials: z.object({
    linkedin: z.string().optional(),
    x: z.string().optional(),
    instagram: z.string().optional(),
    github: z.string().optional(),
  }),
  totpEnabled: z.boolean().optional().default(false),
  totpSecret: z.string().optional(),
  passwordHash: z.string().optional(),
});
export type CmsSettings = z.infer<typeof CmsSettings>;

export const ClientReview = z.object({
  id: z.string(),
  clientName: z.string(),
  role: z.string(),
  company: z.string(),
  location: z.string(),
  language: z.enum(["en", "de"]).default("en"),
  quote: z.string(),
  translatedQuote: z.string().optional(),
  avatarUrl: z.string().optional(),
  projectSlug: z.string().optional(),
  verified: z.boolean().default(true),
  published: z.boolean().default(true),
});
export type ClientReview = z.infer<typeof ClientReview>;

export const PartnerBrand = z.object({
  id: z.string(),
  name: z.string(),
  logoUrl: z.string(),
  sector: z.string(),
  href: z.string().optional(),
  visible: z.boolean().default(true),
});
export type PartnerBrand = z.infer<typeof PartnerBrand>;



