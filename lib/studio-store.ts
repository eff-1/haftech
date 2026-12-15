import fs from "node:fs";
import path from "node:path";
import seedProjectsRaw from "@/content/projects/projects.json";
import seedArticlesRaw from "@/content/articles/articles.json";
import { copy, philosophy } from "@/content/copy";
import {
  Article,
  ArticleFile,
  ClientReview,
  CmsSettings,
  CmsSiteContent,
  MediaAsset,
  PartnerBrand,
  Project,
  ProjectFile,
} from "@/lib/schema";

export interface AnalyticsEventRecord {
  id: string;
  sessionId: string;
  visitorHash: string;
  path: string;
  referrerHost: string;
  sourceType: "organic" | "direct" | "social" | "referral";
  country: string;
  city: string;
  device: "desktop" | "mobile" | "tablet";
  isNewVisitor: boolean;
  createdAt: string;
}

export interface AdminSessionRecord {
  sessionId: string;
  createdAt: string;
  expiresAt: string;
  rotatedFrom?: string;
}

export interface AuditLogRecord {
  id: string;
  action: string;
  actor: string;
  details: string;
  createdAt: string;
}

export interface RateLimitRecord {
  failures: number;
  lockedUntil?: string;
  updatedAt: string;
}

export interface StudioStoreData {
  projects: Project[];
  articles: Article[];
  reviews: ClientReview[];
  partners: PartnerBrand[];
  siteContent: CmsSiteContent;
  settings: CmsSettings;
  media: MediaAsset[];
  analytics: AnalyticsEventRecord[];
  sessions: AdminSessionRecord[];
  auditLogs: AuditLogRecord[];
  rateLimits: Record<string, RateLimitRecord>;
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "studio-store.json");

function getSeedProjects(): Project[] {
  const parsed = ProjectFile.safeParse(seedProjectsRaw);
  return parsed.success ? parsed.data.projects : [];
}

function getSeedArticles(): Article[] {
  const parsed = ArticleFile.safeParse(seedArticlesRaw);
  return parsed.success ? parsed.data.articles : [];
}

function scanStaticMedia(): MediaAsset[] {
  const mediaDir = path.join(process.cwd(), "public", "media");
  if (!fs.existsSync(mediaDir)) return [];
  const results: MediaAsset[] = [];
  const entries = fs.readdirSync(mediaDir, { withFileTypes: true });
  for (const e of entries) {
    if (!e.isFile()) continue;
    const ext = path.extname(e.name).slice(1).toLowerCase();
    if (!["webp", "png", "jpg", "jpeg", "avif", "svg"].includes(ext)) continue;
    const full = path.join(mediaDir, e.name);
    const stat = fs.statSync(full);
    results.push({
      id: `static-${e.name}`,
      url: `/media/${e.name}`,
      filename: e.name,
      altText: e.name.replace(/[-_]/g, " ").replace(/\.[^.]+$/, ""),
      format: ext,
      sizeBytes: stat.size,
      uploadedAt: stat.mtime.toISOString(),
      source: "static",
    });
  }
  return results;
}

export function getDefaultSiteContent(): CmsSiteContent {
  return {
    heroHeadlineLine1: copy.hero.h1[0],
    heroHeadlineLine2: copy.hero.h1[1],
    heroSupport:
      "We are a software development company in Lagos, Nigeria engineering digital products, SaaS platforms, backend APIs, and business automation for Nigerian and international teams.",
    philosophyHeading: philosophy.h2,
    closingHeading: copy.closing,
    closingCtaPrimary: "Book a Call",
    servicesSummary:
      "Custom software, web applications, SaaS products, backend engineering, APIs, and business automation engineered from scope to production.",
    defaultSeoTitle: "HafTech — Software Development Company in Lagos, Nigeria & Global Studio",
    defaultSeoDescription:
      "HafTech engineers custom software, SaaS platforms, web applications, backend APIs, and business automation for startups and enterprises in Nigeria and worldwide.",
    defaultOgImage: "/opengraph-image",
    serviceOverrides: {},
  };
}

export function getDefaultSettings(): CmsSettings {
  return {
    brandName: "HafTech",
    tagline: "Software Development Company · Lagos, Nigeria & Global Remote",
    contactEmail: process.env.CONTACT_TO_EMAIL || "haftechhq@gmail.com",
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
    locationLabel: "Lagos, Nigeria · Remote Worldwide",
    logoUrl: "/brand/ht-symbol.png",
    faviconUrl: "/favicon-48x48.png",
    socials: {
      linkedin: "https://linkedin.com/in/fsdev-faruq",
      x: "https://x.com/faruq_dev",
      instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
      github: process.env.NEXT_PUBLIC_GITHUB_URL || "",
    },
    totpEnabled: Boolean(process.env.ADMIN_TOTP_SECRET),
    totpSecret: undefined,
    passwordHash: undefined,
  };
}

function getDefaultPartners(): PartnerBrand[] {
  return [
    {
      id: "brand-deendrip",
      name: "Deen Drip",
      logoUrl: "/brand/partners/deendrip.webp",
      sector: "Streetwear E-Commerce",
      visible: true,
    },
    {
      id: "brand-telluxa",
      name: "Telluxa",
      logoUrl: "/brand/partners/telluxa.webp",
      sector: "Digital Solutions Partner",
      visible: true,
    },
    {
      id: "brand-raws-apparel",
      name: "Raws Apparel",
      logoUrl: "/brand/partners/raws-apparel.webp",
      sector: "Bespoke Fashion & Tailoring",
      visible: true,
    },
    {
      id: "brand-stephotec",
      name: "Stephotec Computer Technologies Ltd",
      logoUrl: "/brand/partners/stephotec.webp",
      sector: "Enterprise IT & Engineering",
      visible: true,
    },
  ];
}

function createInitialStore(): StudioStoreData {
  return {
    projects: getSeedProjects(),
    articles: getSeedArticles(),
    reviews: [],
    partners: getDefaultPartners(),
    siteContent: getDefaultSiteContent(),
    settings: getDefaultSettings(),
    media: scanStaticMedia(),
    analytics: [],
    sessions: [],
    auditLogs: [],
    rateLimits: {},
  };
}

export type StorageBackendMode = "upstash-redis" | "supabase-rest" | "neon-http" | "local-file" | "read-only-seed";

export function detectStorageBackend(): StorageBackendMode {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    return "upstash-redis";
  }
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return "supabase-rest";
  }
  if (process.env.NEON_DATABASE_URL || (process.env.DATABASE_URL && process.env.DATABASE_URL.includes("neon.tech"))) {
    return "neon-http";
  }
  if (process.env.VERCEL === "1" && !process.env.ALLOW_VERCEL_EPHEMERAL_STORE) {
    return "read-only-seed";
  }
  return "local-file";
}

const REDIS_KEY = "haftech:studio_store_v1";

async function readRemoteStore(): Promise<StudioStoreData | null> {
  const mode = detectStorageBackend();
  try {
    if (mode === "upstash-redis") {
      const res = await fetch(`${process.env.UPSTASH_REDIS_REST_URL}/get/${REDIS_KEY}`, {
        headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` },
        cache: "no-store",
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { result?: string | null };
      if (!json.result) return null;
      return JSON.parse(json.result) as StudioStoreData;
    }

    if (mode === "supabase-rest") {
      const res = await fetch(
        `${process.env.SUPABASE_URL}/rest/v1/cms_settings?id=eq.studio_bundle&select=data`,
        {
          headers: {
            apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
            Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
          },
          cache: "no-store",
        }
      );
      if (!res.ok) return null;
      const rows = (await res.json()) as { data?: StudioStoreData }[];
      return rows?.[0]?.data || null;
    }

    if (mode === "neon-http") {
      const conn = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL!;
      const host = new URL(conn).host;
      const res = await fetch(`https://${host}/sql`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Neon-Connection-String": conn,
        },
        body: JSON.stringify({
          query: "SELECT data FROM cms_settings WHERE id = 'studio_bundle' LIMIT 1",
          params: [],
        }),
        cache: "no-store",
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { rows?: { data?: StudioStoreData }[] };
      return json.rows?.[0]?.data || null;
    }
  } catch {
    return null;
  }
  return null;
}

async function writeRemoteStore(store: StudioStoreData): Promise<{ ok: boolean; error?: string }> {
  const mode = detectStorageBackend();
  try {
    if (mode === "upstash-redis") {
      const res = await fetch(`${process.env.UPSTASH_REDIS_REST_URL}/set/${REDIS_KEY}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(JSON.stringify(store)),
      });
      return res.ok ? { ok: true } : { ok: false, error: `Upstash error (${res.status})` };
    }

    if (mode === "supabase-rest") {
      const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/cms_settings`, {
        method: "POST",
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({ id: "studio_bundle", data: store, updated_at: new Date().toISOString() }),
      });
      return res.ok ? { ok: true } : { ok: false, error: `Supabase error (${res.status})` };
    }

    if (mode === "neon-http") {
      const conn = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL!;
      const host = new URL(conn).host;
      const res = await fetch(`https://${host}/sql`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Neon-Connection-String": conn,
        },
        body: JSON.stringify({
          query:
            "INSERT INTO cms_settings (id, data, updated_at) VALUES ('studio_bundle', $1::jsonb, NOW()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()",
          params: [JSON.stringify(store)],
        }),
      });
      return res.ok ? { ok: true } : { ok: false, error: `Neon HTTP error (${res.status})` };
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Remote write failed" };
  }
  return { ok: false, error: "Unsupported remote store" };
}

function hydrateStoreDefaults(raw: Partial<StudioStoreData>): StudioStoreData {
  const seed = createInitialStore();
  return {
    projects: Array.isArray(raw.projects) && raw.projects.length > 0 ? raw.projects : seed.projects,
    articles: Array.isArray(raw.articles) && raw.articles.length > 0 ? raw.articles : seed.articles,
    reviews: Array.isArray(raw.reviews) ? raw.reviews : seed.reviews,
    partners: Array.isArray(raw.partners) && raw.partners.length > 0 ? raw.partners : seed.partners,
    siteContent: { ...seed.siteContent, ...(raw.siteContent || {}) },
    settings: {
      ...seed.settings,
      ...(raw.settings || {}),
      socials: { ...seed.settings.socials, ...(raw.settings?.socials || {}) },
    },
    media: Array.isArray(raw.media) && raw.media.length > 0 ? raw.media : seed.media,
    analytics: Array.isArray(raw.analytics) ? raw.analytics : [],
    sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
    auditLogs: Array.isArray(raw.auditLogs) ? raw.auditLogs : [],
    rateLimits: raw.rateLimits || {},
  };
}

export async function readStudioStore(): Promise<StudioStoreData> {
  const mode = detectStorageBackend();
  if (mode === "upstash-redis" || mode === "supabase-rest" || mode === "neon-http") {
    const remote = await readRemoteStore();
    if (remote) return hydrateStoreDefaults(remote);
    const seed = createInitialStore();
    await writeRemoteStore(seed);
    return seed;
  }

  if (mode === "local-file") {
    try {
      if (fs.existsSync(STORE_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(STORE_FILE, "utf-8")) as Partial<StudioStoreData>;
        return hydrateStoreDefaults(parsed);
      }
      const initial = createInitialStore();
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    } catch {
      return createInitialStore();
    }
  }

  // Fallback read-only seed on Vercel without configured database
  return createInitialStore();
}

export async function writeStudioStore(next: StudioStoreData): Promise<{ ok: boolean; error?: string }> {
  const mode = detectStorageBackend();
  if (mode === "upstash-redis" || mode === "supabase-rest" || mode === "neon-http") {
    return writeRemoteStore(next);
  }
  if (mode === "read-only-seed") {
    return {
      ok: false,
      error:
        "No external database configured for production persistence on Vercel. Add NEON_DATABASE_URL, SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY, or UPSTASH_REDIS_REST_URL.",
    };
  }
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${STORE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(next, null, 2), "utf-8");
    fs.renameSync(tmp, STORE_FILE);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed writing store file" };
  }
}

export async function getEffectiveProjects(options?: {
  type?: "work" | "project";
  includeHidden?: boolean;
}): Promise<Project[]> {
  const store = await readStudioStore();
  const showUnverified = process.env.NEXT_PUBLIC_SHOW_UNVERIFIED === "true";
  return store.projects.filter((p) => {
    if (options?.type && p.type !== options.type) return false;
    if (!options?.includeHidden) {
      if (p.visible === false) return false;
      if (!showUnverified && !p.verified) return false;
    }
    return true;
  });
}

export async function getEffectiveArticles(options?: {
  includeDrafts?: boolean;
}): Promise<Article[]> {
  const store = await readStudioStore();
  const now = Date.now();
  return store.articles
    .map((a) => {
      if (a.status === "scheduled" && a.scheduledFor && Date.parse(a.scheduledFor) <= now) {
        return { ...a, status: "published" as const };
      }
      return a;
    })
    .filter((a) => (options?.includeDrafts ? true : a.status === "published"))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export async function recordAnalyticsEvent(
  ev: Omit<AnalyticsEventRecord, "id" | "createdAt">
): Promise<void> {
  const mode = detectStorageBackend();
  if (mode === "read-only-seed") return;
  const store = await readStudioStore();
  const record: AnalyticsEventRecord = {
    ...ev,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  // Retain trailing 5,000 events cleanly in bundle store
  store.analytics = [record, ...store.analytics].slice(0, 5000);
  await writeStudioStore(store);
}

export async function getAnalyticsSummary(days = 30) {
  const store = await readStudioStore();
  const cutoff = Date.now() - days * 86400000;
  const events = store.analytics.filter((e) => Date.parse(e.createdAt) >= cutoff);

  const uniqueVisitors = new Set(events.map((e) => e.visitorHash)).size;
  const sessions = new Set(events.map((e) => e.sessionId)).size;
  const newVisitors = events.filter((e) => e.isNewVisitor).length;
  const returningVisitors = Math.max(0, events.length - newVisitors);

  const countMap = (getter: (e: AnalyticsEventRecord) => string) => {
    const m = new Map<string, number>();
    for (const e of events) {
      const k = getter(e) || "Unknown";
      m.set(k, (m.get(k) || 0) + 1);
    }
    return Array.from(m.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  };

  // Daily series
  const dailyMap = new Map<string, { views: number; visitors: Set<string> }>();
  for (const e of events) {
    const day = e.createdAt.slice(0, 10);
    if (!dailyMap.has(day)) dailyMap.set(day, { views: 0, visitors: new Set() });
    const entry = dailyMap.get(day)!;
    entry.views += 1;
    entry.visitors.add(e.visitorHash);
  }
  const dailySeries = Array.from(dailyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, info]) => ({ date, views: info.views, visitors: info.visitors.size }));

  const topPages = countMap((e) => e.path).slice(0, 12);
  const topProjects = countMap((e) =>
    e.path.startsWith("/work/") || e.path.startsWith("/projects/") ? e.path : ""
  )
    .filter((x) => x.label !== "Unknown" && x.label !== "")
    .slice(0, 10);

  return {
    days,
    storageMode: detectStorageBackend(),
    totalPageViews: events.length,
    uniqueVisitors,
    sessions,
    newVisitors,
    returningVisitors,
    sources: countMap((e) => e.sourceType),
    referrers: countMap((e) => e.referrerHost).slice(0, 10),
    countries: countMap((e) => e.country).slice(0, 12),
    devices: countMap((e) => e.device),
    topPages,
    topProjects,
    dailySeries,
  };
}
