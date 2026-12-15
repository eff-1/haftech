"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  LogOut,
  MessageSquareQuote,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
} from "lucide-react";
import type {
  Article,
  ClientReview,
  CmsSettings,
  CmsSiteContent,
  MediaAsset,
  PartnerBrand,
  Project,
} from "@/lib/schema";
import type { Ga4Summary, SearchConsoleSummary } from "@/lib/google-integrations";
import { ReviewsTabPanel } from "@/components/studio/ReviewsTabPanel";

type TabId =
  | "overview"
  | "seo"
  | "projects"
  | "insights"
  | "reviews"
  | "content"
  | "media"
  | "analytics"
  | "settings";

export interface DashboardPayload {
  projects: Project[];
  articles: Article[];
  reviews: ClientReview[];
  partners: PartnerBrand[];
  siteContent: CmsSiteContent;
  settings: CmsSettings;
  media: MediaAsset[];
  analytics: {
    days: number;
    storageMode: string;
    totalPageViews: number;
    uniqueVisitors: number;
    sessions: number;
    newVisitors: number;
    returningVisitors: number;
    sources: { label: string; count: number }[];
    referrers: { label: string; count: number }[];
    countries: { label: string; count: number }[];
    devices: { label: string; count: number }[];
    topPages: { label: string; count: number }[];
    topProjects: { label: string; count: number }[];
    dailySeries: { date: string; views: number; visitors: number }[];
  };
  gsc: SearchConsoleSummary;
  ga4: Ga4Summary;
  auditLogs: { id: string; action: string; actor: string; details: string; createdAt: string }[];
  integrations: {
    storageBackend: string;
    dashboardEnvConfigured: boolean;
    resendConfigured: boolean;
    turnstileConfigured: boolean;
    gscConfigured: boolean;
    ga4MeasurementConfigured: boolean;
    ga4ApiConfigured: boolean;
    bingMetaConfigured: boolean;
    gscMetaConfigured: boolean;
  };
}

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "seo", label: "SEO Performance", icon: Search },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "insights", label: "Insights", icon: FileText },
  { id: "reviews", label: "Reviews & Brands", icon: MessageSquareQuote },
  { id: "content", label: "Site Content", icon: Globe },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings & Security", icon: SettingsIcon },
];

export function StudioDashboard({ initialData }: { initialData: DashboardPayload }) {
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload>(initialData);
  const [tab, setTab] = useState<TabId>("overview");
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Project & search state
  const [projectSearch, setProjectSearch] = useState("");
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  // Article editor state
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [previewArticle, setPreviewArticle] = useState<Article | null>(null);

  // Site Content & Settings form states
  const [contentForm, setContentForm] = useState<CmsSiteContent>(initialData.siteContent);
  const [settingsForm, setSettingsForm] = useState<CmsSettings>(initialData.settings);

  // Security states
  const [newPassword, setNewPassword] = useState("");
  const [totpDraft, setTotpDraft] = useState<{ secret: string; uri: string } | null>(null);
  const [totpConfirmCode, setTotpConfirmCode] = useState("");

  // Media upload states
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const flash = (kind: "ok" | "err", text: string) => {
    setNotice({ kind, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const refreshData = async (nextDays: 7 | 30 | 90 = days) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/studio/data?days=${nextDays}`);
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (res.ok) {
        const fresh = (await res.json()) as DashboardPayload;
        setData(fresh);
        setContentForm(fresh.siteContent);
        setSettingsForm(fresh.settings);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/studio/auth/logout", { method: "POST" });
    router.refresh();
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setBusy(true);
    try {
      const res = await fetch("/api/studio/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingProject),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; projects?: Project[] };
      if (!res.ok) {
        flash("err", json.error || "Could not save project");
        return;
      }
      setEditingProject(null);
      await refreshData();
      flash("ok", "Project saved & public routes revalidated.");
    } finally {
      setBusy(false);
    }
  };

  const deleteProject = async (slug: string) => {
    if (!confirm(`Delete project '${slug}' permanently?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/studio/projects?slug=${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) return flash("err", json.error || "Delete failed");
      await refreshData();
      flash("ok", `Deleted '${slug}'.`);
    } finally {
      setBusy(false);
    }
  };

  const saveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    setBusy(true);
    try {
      const res = await fetch("/api/studio/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingArticle),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) return flash("err", json.error || "Could not save article");
      setEditingArticle(null);
      await refreshData();
      flash("ok", "Article saved & Insights index revalidated.");
    } finally {
      setBusy(false);
    }
  };

  const deleteArticle = async (slug: string) => {
    if (!confirm(`Delete article '${slug}'?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/studio/articles?slug=${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await refreshData();
        flash("ok", "Article deleted.");
      }
    } finally {
      setBusy(false);
    }
  };

  const saveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/studio/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contentForm),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) return flash("err", json.error || "Failed updating content");
      await refreshData();
      flash("ok", "Site copy & SEO defaults updated.");
    } finally {
      setBusy(false);
    }
  };

  const handleMediaUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("altText", uploadAlt);
      const res = await fetch("/api/studio/media", { method: "POST", body: fd });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) return flash("err", json.error || "Upload failed");
      setUploadFile(null);
      setUploadAlt("");
      await refreshData();
      flash("ok", "Media asset uploaded.");
    } finally {
      setBusy(false);
    }
  };

  const updateMediaAlt = async (id: string, altText: string) => {
    const res = await fetch("/api/studio/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, altText }),
    });
    if (res.ok) {
      await refreshData();
      flash("ok", "Alt text updated.");
    }
  };

  const deleteMedia = async (id: string) => {
    const res = await fetch(`/api/studio/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) return flash("err", json.error || "Cannot delete media");
    await refreshData();
    flash("ok", "Media asset removed.");
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/studio/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save-settings", settings: settingsForm }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) return flash("err", json.error || "Settings update failed");
      await refreshData();
      flash("ok", "Studio settings & social profiles updated.");
    } finally {
      setBusy(false);
    }
  };

  const rotatePassword = async () => {
    if (newPassword.length < 10) return flash("err", "Password must be at least 10 characters.");
    setBusy(true);
    try {
      const res = await fetch("/api/studio/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rotate-password", newPassword }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) return flash("err", json.error || "Password rotation failed");
      setNewPassword("");
      await refreshData();
      flash("ok", "Administrator password rotated securely.");
    } finally {
      setBusy(false);
    }
  };

  const startTotpSetup = async () => {
    const res = await fetch("/api/studio/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "init-totp" }),
    });
    const json = (await res.json()) as { ok?: boolean; secret?: string; otpAuthUri?: string };
    if (json.ok && json.secret && json.otpAuthUri) {
      setTotpDraft({ secret: json.secret, uri: json.otpAuthUri });
    }
  };

  const confirmTotp = async () => {
    if (!totpDraft) return;
    const res = await fetch("/api/studio/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "confirm-totp",
        totpSecret: totpDraft.secret,
        totpCode: totpConfirmCode,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) return flash("err", json.error || "Invalid authenticator code");
    setTotpDraft(null);
    setTotpConfirmCode("");
    await refreshData();
    flash("ok", "Two-factor TOTP enabled.");
  };

  const disableTotp = async () => {
    const res = await fetch("/api/studio/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "disable-totp" }),
    });
    if (res.ok) {
      await refreshData();
      flash("ok", "Two-factor authentication disabled.");
    }
  };

  const activeTabMeta = TABS.find((t) => t.id === tab) || TABS[0];

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col lg:flex-row">
      {/* ==================== DEDICATED LEFT SIDEBAR (DESKTOP) ==================== */}
      <aside className="lg:w-64 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-line bg-[var(--surface)] flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-line flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Image src="/brand/ht-symbol.png" alt="HafTech" width={34} height={34} className="rounded-sm" />
              <div>
                <p className="text-sm font-semibold text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>
                  HafTech Control
                </p>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ht-blue)]">
                  {data.integrations.storageBackend}
                </span>
              </div>
            </div>
          </div>

          <nav aria-label="Studio console sections" className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              const badge =
                t.id === "projects"
                  ? data.projects.length
                  : t.id === "insights"
                  ? data.articles.length
                  : t.id === "reviews"
                  ? data.reviews.length + data.partners.length
                  : null;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className="flex items-center justify-between gap-2.5 font-mono text-[11px] uppercase tracking-wider px-3 py-2.5 transition-colors cursor-pointer shrink-0 text-left"
                  style={{
                    backgroundColor: active ? "var(--ht-blue)" : "transparent",
                    color: active ? "var(--ht-ivory)" : "var(--text-2)",
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.label}</span>
                  </span>
                  {badge !== null && (
                    <span
                      className="text-[10px] px-1.5 py-0.2"
                      style={{
                        opacity: active ? 0.9 : 0.65,
                      }}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-line space-y-2">
          <Link
            href="/"
            target="_blank"
            className="btn btn-secondary w-full justify-center font-mono text-[11px] uppercase tracking-wider px-3 py-2 no-underline"
          >
            View Live Site ↗
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-secondary w-full justify-center font-mono text-[11px] uppercase tracking-wider px-3 py-2 inline-flex items-center gap-1.5 cursor-pointer text-[#991b1b]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* ==================== MAIN FULL-BLEED WORKSPACE ==================== */}
      <div className="flex-1 min-w-0">
        <header className="border-b border-line bg-[var(--surface)] px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-medium text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>
              {activeTabMeta.label}
            </h1>
            <p className="text-xs text-[var(--text-2)]">
              Private Search Visibility, CMS &amp; Real Telemetry
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex border border-line bg-[var(--bg)] p-0.5">
              {([7, 30, 90] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDays(d);
                    refreshData(d);
                  }}
                  className="font-mono text-[11px] px-2.5 py-1.5 cursor-pointer"
                  style={{
                    backgroundColor: days === d ? "var(--ht-blue)" : "transparent",
                    color: days === d ? "var(--ht-ivory)" : "var(--text-2)",
                    fontWeight: days === d ? 600 : 400,
                  }}
                >
                  {d}d
                </button>
              ))}
            </div>

            <Link
              href="/"
              target="_blank"
              className="lg:hidden btn btn-secondary font-mono text-[11px] uppercase tracking-wider px-3 py-2 no-underline"
            >
              Site ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden btn btn-secondary font-mono text-[11px] uppercase tracking-wider px-3 py-2 cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </header>

        <div className="p-5 sm:p-8 max-w-6xl">
          {notice && (
            <div
              role="status"
              className={`mb-6 border px-4 py-3 font-mono text-xs ${
                notice.kind === "ok"
                  ? "border-[#86efac] bg-[#f0fdf4] text-[#166534]"
                  : "border-[#fecaca] bg-[#fef2f2] text-[#991b1b]"
              }`}
            >
              {notice.text}
            </div>
          )}

      {/* ==================== TAB 1: OVERVIEW ==================== */}
      {tab === "overview" && (
        <div className="mt-6 space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <MetricCard label="Page Views" value={data.analytics.totalPageViews} sub={`Last ${days}d (first-party)`} />
            <MetricCard label="Unique Visitors" value={data.analytics.uniqueVisitors} sub="Daily rotating hash" />
            <MetricCard label="Sessions" value={data.analytics.sessions} sub={`${data.analytics.newVisitors} new · ${data.analytics.returningVisitors} returning`} />
            <MetricCard
              label="Search Clicks"
              value={data.gsc.configured && data.gsc.totals ? data.gsc.totals.clicks : "Setup"}
              sub={data.gsc.configured ? "Google Search Console" : "Requires GSC API keys"}
            />
            <MetricCard
              label="GA4 Active Users"
              value={data.ga4.configured && data.ga4.totals ? data.ga4.totals.activeUsers : "Setup"}
              sub={data.ga4.configured ? `Property ${data.ga4.propertyId}` : "Requires GA4 keys"}
            />
          </div>

          {/* Persistent DB notice if running ephemeral on Vercel */}
          {data.integrations.storageBackend === "read-only-seed" && (
            <div className="border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 font-mono">
              Production Vercel filesystem is read-only. Configure NEON_DATABASE_URL, SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY, or UPSTASH_REDIS_REST_URL in environment variables to persist live CMS updates and traffic logs cleanly.
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 border border-line bg-[var(--surface)] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="label text-xs text-[var(--ht-blue)]">Daily Traffic Trend (First-Party)</h2>
                {busy && <span className="font-mono text-[10px] text-[var(--text-2)]">Syncing...</span>}
              </div>
              {data.analytics.dailySeries.length === 0 ? (
                <p className="text-xs text-[var(--text-2)] py-10 text-center border border-dashed border-line">
                  No visitor hits recorded in this window yet. Browse public pages to populate live first-party telemetry.
                </p>
              ) : (
                <div className="flex items-end gap-2 h-44 pt-4">
                  {data.analytics.dailySeries.map((pt) => {
                    const max = Math.max(1, ...data.analytics.dailySeries.map((d) => d.views));
                    const h = Math.max(8, Math.round((pt.views / max) * 100));
                    return (
                      <div key={pt.date} className="flex-1 h-full max-w-[44px] flex flex-col justify-end items-center gap-1" title={`${pt.date}: ${pt.views} views, ${pt.visitors} visitors`}>
                        <div className="w-full bg-[var(--ht-blue)]/85 rounded-t-xs transition-all" style={{ height: `${h}%` }} />
                        <span className="font-mono text-[9px] text-[var(--text-2)] hidden sm:block">
                          {pt.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 border border-line bg-[var(--surface)] p-6 space-y-5">
              <BreakdownList title="Traffic Acquisition" items={data.analytics.sources} />
              <BreakdownList title="Device Breakdown" items={data.analytics.devices} />
              <BreakdownList title="Country Distribution" items={data.analytics.countries} />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="border border-line bg-[var(--surface)] p-6">
              <BreakdownList title="Top Landing Pages" items={data.analytics.topPages} />
            </div>
            <div className="border border-line bg-[var(--surface)] p-6">
              <BreakdownList title="Top Project & Case Views" items={data.analytics.topProjects} />
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: SEO PERFORMANCE ==================== */}
      {tab === "seo" && (
        <div className="mt-6 space-y-6">
          {!data.gsc.configured ? (
            <div className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 sm:p-8 max-w-3xl">
              <p className="label text-xs text-[var(--ht-blue)]">Setup Required · Google Search Console</p>
              <h2 className="mt-2 text-xl font-medium" style={{ fontFamily: "var(--font-display)" }}>
                Connect Google Search Console to view live search rankings
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
                No sample numbers are shown here. Once configured, this panel pulls real clicks,
                impressions, CTR, average search positions, top queries, and declining pages from your Search Console property.
              </p>
              <ol className="mt-4 space-y-2 text-xs font-mono text-[var(--text)]" style={{ paddingLeft: "1.4em" }}>
                <li>1. Verify domain property at search.google.com/search-console (<code>GSC_SITE_URL=sc-domain:haftech.site</code>).</li>
                <li>2. Submit <code>https://haftech.site/sitemap.xml</code> (and verify primary apex/www canonical redirect on Vercel).</li>
                <li>3. Create a read-only Google Cloud Service Account, grant Restricted User access in Search Console, and set <code>GOOGLE_SERVICE_ACCOUNT_EMAIL</code> + <code>GOOGLE_PRIVATE_KEY</code> in environment variables.</li>
              </ol>
            </div>
          ) : data.gsc.error ? (
            <div className="border border-red-300 bg-red-50 p-5 text-xs font-mono text-red-900">
              Search Console connection error: {data.gsc.error}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <MetricCard label="GSC Clicks" value={data.gsc.totals?.clicks ?? 0} sub={`${days}d total`} />
                <MetricCard label="Impressions" value={data.gsc.totals?.impressions ?? 0} sub={`${days}d total`} />
                <MetricCard
                  label="Average CTR"
                  value={`${(((data.gsc.totals?.ctr ?? 0) * 100)).toFixed(2)}%`}
                  sub="Click-through rate"
                />
                <MetricCard
                  label="Avg Position"
                  value={(data.gsc.totals?.position ?? 0).toFixed(1)}
                  sub="Search rank average"
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="border border-line bg-[var(--surface)] p-6 overflow-x-auto">
                  <h3 className="label text-xs text-[var(--ht-blue)] mb-3">Top Search Queries</h3>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-line text-left font-mono text-[var(--text-2)]">
                        <th className="py-2">Query</th>
                        <th className="py-2 text-right">Clicks</th>
                        <th className="py-2 text-right">Impr.</th>
                        <th className="py-2 text-right">Pos.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.gsc.topQueries.map((q) => (
                        <tr key={q.query} className="border-b border-line/60">
                          <td className="py-2 pr-2 font-medium">{q.query}</td>
                          <td className="py-2 text-right font-mono">{q.clicks}</td>
                          <td className="py-2 text-right font-mono">{q.impressions}</td>
                          <td className="py-2 text-right font-mono">{q.position.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border border-line bg-[var(--surface)] p-6 overflow-x-auto">
                  <h3 className="label text-xs text-[var(--ht-blue)] mb-3">Top Ranking Pages</h3>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-line text-left font-mono text-[var(--text-2)]">
                        <th className="py-2">URL</th>
                        <th className="py-2 text-right">Clicks</th>
                        <th className="py-2 text-right">Impr.</th>
                        <th className="py-2 text-right">Pos.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.gsc.topPages.map((p) => (
                        <tr key={p.page} className="border-b border-line/60">
                          <td className="py-2 pr-2 truncate max-w-[220px]">{p.page.replace(/^https?:\/\/[^/]+/, "") || "/"}</td>
                          <td className="py-2 text-right font-mono">{p.clicks}</td>
                          <td className="py-2 text-right font-mono">{p.impressions}</td>
                          <td className="py-2 text-right font-mono">{p.position.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Live Crawl Checklist */}
          <div className="border border-line bg-[var(--surface)] p-6">
            <h3 className="label text-xs text-[var(--ht-blue)] mb-3">Technical Indexing Status</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs font-mono">
              <StatusPill label="Sitemap XML" ok text="/sitemap.xml active" />
              <StatusPill label="Robots.txt" ok text="Private route hidden" />
              <StatusPill label="AI Index (/llms.txt)" ok text="Structured entity map" />
              <StatusPill label="Bing Verification" ok={data.integrations.bingMetaConfigured} text={data.integrations.bingMetaConfigured ? "Meta configured" : "Set NEXT_PUBLIC_BING_VERIFICATION"} />
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: PROJECTS ==================== */}
      {tab === "projects" && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-display)" }}>
                Manage Portfolio &amp; Client Cases ({data.projects.length})
              </h2>
              <p className="text-xs text-[var(--text-2)]">Add, edit, toggle visibility, update SEO metadata, or preview before publishing.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingProject({
                  slug: `project-${Date.now().toString(36)}`,
                  title: "New Project",
                  summary: "",
                  category: "Web application",
                  type: "work",
                  ownership: "client",
                  status: "in-development",
                  statusVerifiedOn: new Date().toISOString().slice(0, 10),
                  roles: ["Full-Stack Engineering"],
                  technologies: ["Next.js", "TypeScript"],
                  contributions: [{ area: "architecture", who: "Faruq Ariyo", role: "led" }],
                  verified: true,
                  visible: true,
                })
              }
              className="btn font-mono text-xs uppercase tracking-wider px-4 py-2.5 cursor-pointer"
            >
              + Add Project
            </button>
          </div>

          {editingProject && (
            <form onSubmit={saveProject} className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <span className="label text-xs text-[var(--ht-blue)]">Editing: {editingProject.title}</span>
                <button type="button" onClick={() => setEditingProject(null)} className="font-mono text-xs text-[var(--text-2)] cursor-pointer">
                  Cancel ×
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Title" value={editingProject.title} onChange={(v) => setEditingProject({ ...editingProject, title: v })} required />
                <Field label="Slug (URL)" value={editingProject.slug} onChange={(v) => setEditingProject({ ...editingProject, slug: v.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} required />
                <Field label="Category" value={editingProject.category} onChange={(v) => setEditingProject({ ...editingProject, category: v })} required />
              </div>
              <div className="grid gap-4 sm:grid-cols-4">
                <SelectField
                  label="Section Type"
                  value={editingProject.type}
                  options={["work", "project"]}
                  onChange={(v) => setEditingProject({ ...editingProject, type: v as Project["type"] })}
                />
                <SelectField
                  label="Status"
                  value={editingProject.status}
                  options={["concept", "exploring", "in-development", "internal-testing", "live", "archived"]}
                  onChange={(v) => setEditingProject({ ...editingProject, status: v as Project["status"] })}
                />
                <SelectField
                  label="Public Visibility"
                  value={editingProject.visible === false ? "hidden" : "visible"}
                  options={["visible", "hidden"]}
                  onChange={(v) => setEditingProject({ ...editingProject, visible: v === "visible" })}
                />
                <SelectField
                  label="Verified"
                  value={editingProject.verified ? "yes" : "no"}
                  options={["yes", "no"]}
                  onChange={(v) => setEditingProject({ ...editingProject, verified: v === "yes" })}
                />
              </div>

              <TextAreaField label="Summary" value={editingProject.summary} rows={2} onChange={(v) => setEditingProject({ ...editingProject, summary: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextAreaField label="Problem Statement" value={editingProject.problem || ""} rows={2} onChange={(v) => setEditingProject({ ...editingProject, problem: v })} />
                <TextAreaField label="Solution Delivered" value={editingProject.solution || ""} rows={2} onChange={(v) => setEditingProject({ ...editingProject, solution: v })} />
              </div>
              <TextAreaField label="Engineering Approach" value={editingProject.engineeringApproach || ""} rows={2} onChange={(v) => setEditingProject({ ...editingProject, engineeringApproach: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Technologies (comma-separated)"
                  value={editingProject.technologies.join(", ")}
                  onChange={(v) => setEditingProject({ ...editingProject, technologies: v.split(",").map((s) => s.trim()).filter(Boolean) })}
                />
                <Field
                  label="Live URL (Optional — omit for private apps)"
                  value={editingProject.links?.live || ""}
                  onChange={(v) =>
                    setEditingProject({
                      ...editingProject,
                      links: v.trim() ? { ...editingProject.links, live: v.trim() } : undefined,
                    })
                  }
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="SEO Title" value={editingProject.seoTitle || ""} onChange={(v) => setEditingProject({ ...editingProject, seoTitle: v })} />
                <Field label="SEO Description" value={editingProject.seoDescription || ""} onChange={(v) => setEditingProject({ ...editingProject, seoDescription: v })} />
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Cover Image Asset</label>
                  <select
                    value={editingProject.image?.src || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        image: e.target.value
                          ? { src: e.target.value, alt: `${editingProject.title} preview`, width: 1200, height: 750 }
                          : undefined,
                      })
                    }
                    className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs"
                  >
                    <option value="">Default mapped preview</option>
                    {data.media.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.filename}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewProject(editingProject)}
                  className="btn btn-secondary font-mono text-xs px-4 py-2 cursor-pointer"
                >
                  Preview Case
                </button>
                <button type="submit" disabled={busy} className="btn font-mono text-xs px-5 py-2 cursor-pointer">
                  Save Project
                </button>
              </div>
            </form>
          )}

          {previewProject && (
            <div className="border border-[var(--ht-blue)] bg-[var(--surface)] p-6 space-y-2">
              <div className="flex justify-between">
                <span className="label text-xs text-[var(--ht-blue)]">Live Card Preview</span>
                <button type="button" onClick={() => setPreviewProject(null)} className="font-mono text-xs cursor-pointer">Close Preview ×</button>
              </div>
              <h3 className="text-xl font-medium" style={{ fontFamily: "var(--font-display)" }}>{previewProject.title}</h3>
              <p className="text-xs text-[var(--text-2)]">{previewProject.summary}</p>
              <p className="font-mono text-[11px] text-[var(--ht-blue)]">{previewProject.technologies.join(" · ")}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 mb-2">
            <input
              type="search"
              value={projectSearch}
              onChange={(e) => setProjectSearch(e.target.value)}
              placeholder="Search projects by title, category, or stack..."
              className="flex-1 min-w-[220px] bg-[var(--surface)] border border-line px-3.5 py-2 text-xs text-[var(--text)] focus:border-[var(--ht-blue)] focus:outline-none"
            />
          </div>

          <div className="grid gap-3">
            {data.projects
              .filter((p) =>
                `${p.title} ${p.category} ${p.technologies.join(" ")}`
                  .toLowerCase()
                  .includes(projectSearch.toLowerCase())
              )
              .map((p) => (
              <div key={p.slug} className="border border-line bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-sm text-[var(--text)]">{p.title}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 border border-line uppercase">{p.type}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 border border-line uppercase">{p.status}</span>
                    {p.visible === false && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 bg-amber-100 text-amber-900 uppercase">Hidden</span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-2)] mt-1 line-clamp-1">{p.summary}</p>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                  <Link
                    href={`/${p.type === "work" ? "work" : "projects"}/${p.slug}`}
                    target="_blank"
                    className="btn btn-secondary px-2.5 py-1.5 no-underline"
                  >
                    Open ↗
                  </Link>
                  <button
                    type="button"
                    onClick={() => setEditingProject(p)}
                    className="btn btn-secondary px-3 py-1.5 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProject(p.slug)}
                    className="btn btn-secondary px-2.5 py-1.5 text-[#991b1b] cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: INSIGHTS / BLOG ==================== */}
      {tab === "insights" && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-display)" }}>
                Engineering Insights Publishing ({data.articles.length})
              </h2>
              <p className="text-xs text-[var(--text-2)]">Manage technical articles with Draft, Preview, Publish, Schedule, and Archive states.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingArticle({
                  slug: `insight-${Date.now().toString(36)}`,
                  title: "New Engineering Article",
                  excerpt: "A clear two-sentence technical summary explaining the real constraint solved.",
                  content: "## Context\n\nWrite accurate, grounded engineering observations here.",
                  category: "Software Engineering",
                  status: "draft",
                  coverImage: "/opengraph-image",
                  altText: "HafTech Engineering Insights cover",
                  author: "Faruq Ariyo",
                  publishedAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                  readingTime: "5 min read",
                })
              }
              className="btn font-mono text-xs uppercase tracking-wider px-4 py-2.5 cursor-pointer"
            >
              + New Article
            </button>
          </div>

          {editingArticle && (
            <form onSubmit={saveArticle} className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 space-y-4">
              <div className="flex justify-between border-b border-line pb-3">
                <span className="label text-xs text-[var(--ht-blue)]">Article Editor · {editingArticle.status.toUpperCase()}</span>
                <button type="button" onClick={() => setEditingArticle(null)} className="font-mono text-xs cursor-pointer">Close ×</button>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Title" value={editingArticle.title} onChange={(v) => setEditingArticle({ ...editingArticle, title: v })} required />
                <Field label="Slug" value={editingArticle.slug} onChange={(v) => setEditingArticle({ ...editingArticle, slug: v.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} required />
                <SelectField
                  label="Category"
                  value={editingArticle.category}
                  options={["Software Engineering", "Web Development", "SaaS Development", "Backend Engineering", "Business Automation", "Technology in Nigeria"]}
                  onChange={(v) => setEditingArticle({ ...editingArticle, category: v as Article["category"] })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-4">
                <SelectField
                  label="Workflow Status"
                  value={editingArticle.status}
                  options={["draft", "published", "scheduled", "archived"]}
                  onChange={(v) => setEditingArticle({ ...editingArticle, status: v as Article["status"] })}
                />
                <Field label="Author" value={editingArticle.author} onChange={(v) => setEditingArticle({ ...editingArticle, author: v })} />
                <Field label="Reading Time" value={editingArticle.readingTime} onChange={(v) => setEditingArticle({ ...editingArticle, readingTime: v })} />
                {editingArticle.status === "scheduled" && (
                  <Field label="Publish At (ISO Date)" value={editingArticle.scheduledFor || ""} onChange={(v) => setEditingArticle({ ...editingArticle, scheduledFor: v })} />
                )}
              </div>
              <TextAreaField label="Excerpt" value={editingArticle.excerpt} rows={2} onChange={(v) => setEditingArticle({ ...editingArticle, excerpt: v })} />
              <TextAreaField label="Markdown Content (supports ## Headings, bullets, **Bold:**)" value={editingArticle.content} rows={8} onChange={(v) => setEditingArticle({ ...editingArticle, content: v })} />
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="SEO Title" value={editingArticle.seoTitle || ""} onChange={(v) => setEditingArticle({ ...editingArticle, seoTitle: v })} />
                <Field label="SEO Description" value={editingArticle.seoDescription || ""} onChange={(v) => setEditingArticle({ ...editingArticle, seoDescription: v })} />
                <Field label="Cover Image Path" value={editingArticle.coverImage} onChange={(v) => setEditingArticle({ ...editingArticle, coverImage: v })} />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setPreviewArticle(editingArticle)} className="btn btn-secondary font-mono text-xs px-4 py-2 cursor-pointer">
                  Preview Article
                </button>
                <button type="submit" disabled={busy} className="btn font-mono text-xs px-5 py-2 cursor-pointer">
                  Save Article
                </button>
              </div>
            </form>
          )}

          {previewArticle && (
            <div className="border border-[var(--ht-blue)] bg-[var(--surface)] p-6 space-y-3">
              <div className="flex justify-between">
                <span className="label text-xs text-[var(--ht-blue)]">Article Preview · {previewArticle.category}</span>
                <button type="button" onClick={() => setPreviewArticle(null)} className="font-mono text-xs cursor-pointer">Close ×</button>
              </div>
              <h3 className="text-2xl font-medium" style={{ fontFamily: "var(--font-display)" }}>{previewArticle.title}</h3>
              <p className="text-sm text-[var(--text-2)]">{previewArticle.excerpt}</p>
              <pre className="whitespace-pre-wrap text-xs font-sans text-[var(--text)] border-t border-line pt-3">{previewArticle.content}</pre>
            </div>
          )}

          <div className="grid gap-3">
            {data.articles.map((a) => (
              <div key={a.slug} className="border border-line bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-sm text-[var(--text)]">{a.title}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 border border-line uppercase">{a.status}</span>
                    <span className="font-mono text-[10px] text-[var(--ht-blue)] uppercase">{a.category}</span>
                  </div>
                  <p className="text-xs text-[var(--text-2)] mt-1 line-clamp-1">{a.excerpt}</p>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                  {a.status === "published" && (
                    <Link href={`/insights/${a.slug}`} target="_blank" className="btn btn-secondary px-2.5 py-1.5 no-underline">Read ↗</Link>
                  )}
                  <button type="button" onClick={() => setEditingArticle(a)} className="btn btn-secondary px-3 py-1.5 cursor-pointer">Edit</button>
                  <button type="button" onClick={() => deleteArticle(a.slug)} className="btn btn-secondary px-2.5 py-1.5 text-[#991b1b] cursor-pointer">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 5: REVIEWS & PARTNER BRANDS ==================== */}
      {tab === "reviews" && (
        <div className="mt-2">
          <ReviewsTabPanel
            reviews={data.reviews}
            partners={data.partners}
            projects={data.projects}
            media={data.media}
            busy={busy}
            onRefresh={() => refreshData()}
            onFlash={flash}
          />
        </div>
      )}

      {/* ==================== TAB 6: WEBSITE CONTENT ==================== */}
      {tab === "content" && (
        <form onSubmit={saveContent} className="mt-6 border border-line bg-[var(--surface)] p-6 space-y-5 max-w-4xl">
          <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-display)" }}>
            Homepage Copy, Services Summary &amp; Default SEO
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Hero Headline Line 1" value={contentForm.heroHeadlineLine1} onChange={(v) => setContentForm({ ...contentForm, heroHeadlineLine1: v })} />
            <Field label="Hero Headline Line 2" value={contentForm.heroHeadlineLine2} onChange={(v) => setContentForm({ ...contentForm, heroHeadlineLine2: v })} />
          </div>
          <TextAreaField label="Hero Supporting Paragraph" value={contentForm.heroSupport} rows={2} onChange={(v) => setContentForm({ ...contentForm, heroSupport: v })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Philosophy Headline" value={contentForm.philosophyHeading} onChange={(v) => setContentForm({ ...contentForm, philosophyHeading: v })} />
            <Field label="Closing CTA Headline" value={contentForm.closingHeading} onChange={(v) => setContentForm({ ...contentForm, closingHeading: v })} />
          </div>
          <TextAreaField label="Services Overview Copy" value={contentForm.servicesSummary} rows={2} onChange={(v) => setContentForm({ ...contentForm, servicesSummary: v })} />
          <div className="pt-4 border-t border-line grid gap-4 sm:grid-cols-2">
            <Field label="Default SEO Title" value={contentForm.defaultSeoTitle} onChange={(v) => setContentForm({ ...contentForm, defaultSeoTitle: v })} />
            <Field label="Default OG Image URL" value={contentForm.defaultOgImage} onChange={(v) => setContentForm({ ...contentForm, defaultOgImage: v })} />
          </div>
          <TextAreaField label="Default SEO Description" value={contentForm.defaultSeoDescription} rows={2} onChange={(v) => setContentForm({ ...contentForm, defaultSeoDescription: v })} />
          <button type="submit" disabled={busy} className="btn font-mono text-xs px-5 py-2.5 cursor-pointer">
            Save Website Content
          </button>
        </form>
      )}

      {/* ==================== TAB 6: MEDIA LIBRARY ==================== */}
      {tab === "media" && (
        <div className="mt-6 space-y-6">
          <form onSubmit={handleMediaUpload} className="border border-line bg-[var(--surface)] p-5 flex flex-wrap items-end gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">Upload Image (WebP/PNG/JPG, max 4MB)</label>
              <input
                type="file"
                accept="image/webp,image/png,image/jpeg,image/svg+xml,image/avif"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="text-xs font-mono"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <Field label="Descriptive Alt Text" value={uploadAlt} onChange={setUploadAlt} placeholder="e.g. SaaS analytics dashboard preview" />
            </div>
            <button type="submit" disabled={busy || !uploadFile} className="btn font-mono text-xs px-4 py-2.5 cursor-pointer disabled:opacity-50">
              Upload Media
            </button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.media.map((m) => (
              <MediaCard key={m.id} item={m} onSaveAlt={updateMediaAlt} onDelete={deleteMedia} />
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 7: ANALYTICS ==================== */}
      {tab === "analytics" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="border border-line bg-[var(--surface)] p-6">
              <BreakdownList title="Traffic Sources" items={data.analytics.sources} />
            </div>
            <div className="border border-line bg-[var(--surface)] p-6">
              <BreakdownList title="Referral Domains" items={data.analytics.referrers} />
            </div>
            <div className="border border-line bg-[var(--surface)] p-6">
              <BreakdownList title="Visitor Countries" items={data.analytics.countries} />
            </div>
          </div>

          <div className="border border-line bg-[var(--surface)] p-6">
            <h3 className="label text-xs text-[var(--ht-blue)] mb-3">Google Analytics 4 Data API Status</h3>
            {!data.ga4.configured ? (
              <p className="text-xs text-[var(--text-2)]">
                GA4 API reporting is not configured yet. Add `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `GA4_PROPERTY_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, and `GOOGLE_PRIVATE_KEY` to stream GA4 reports here. First-party anonymized telemetry continues recording natively above.
              </p>
            ) : data.ga4.error ? (
              <p className="text-xs text-red-800 font-mono">GA4 API Error: {data.ga4.error}</p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                <BreakdownList
                  title="GA4 Top Pages"
                  items={data.ga4.topPages.map((p) => ({ label: p.path, count: p.views }))}
                />
                <BreakdownList
                  title="GA4 Channels"
                  items={data.ga4.channels.map((c) => ({ label: c.channel, count: c.sessions }))}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 8: SETTINGS & SECURITY ==================== */}
      {tab === "settings" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12 items-start">
          <form onSubmit={saveSettings} className="lg:col-span-7 border border-line bg-[var(--surface)] p-6 space-y-4">
            <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-display)" }}>
              Brand Identity, Contact &amp; Verified Socials
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Brand Name" value={settingsForm.brandName} onChange={(v) => setSettingsForm({ ...settingsForm, brandName: v })} />
              <Field label="Location Label" value={settingsForm.locationLabel} onChange={(v) => setSettingsForm({ ...settingsForm, locationLabel: v })} />
            </div>
            <Field label="Tagline" value={settingsForm.tagline} onChange={(v) => setSettingsForm({ ...settingsForm, tagline: v })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Studio Email" value={settingsForm.contactEmail} onChange={(v) => setSettingsForm({ ...settingsForm, contactEmail: v })} />
              <Field label="WhatsApp Number (digits)" value={settingsForm.whatsappNumber || ""} onChange={(v) => setSettingsForm({ ...settingsForm, whatsappNumber: v })} />
            </div>
            <div className="pt-3 border-t border-line grid gap-4 sm:grid-cols-2">
              <Field
                label="LinkedIn URL"
                value={settingsForm.socials.linkedin || ""}
                onChange={(v) => setSettingsForm({ ...settingsForm, socials: { ...settingsForm.socials, linkedin: v } })}
              />
              <Field
                label="X / Twitter URL"
                value={settingsForm.socials.x || ""}
                onChange={(v) => setSettingsForm({ ...settingsForm, socials: { ...settingsForm.socials, x: v } })}
              />
              <Field
                label="GitHub URL (Optional)"
                value={settingsForm.socials.github || ""}
                onChange={(v) => setSettingsForm({ ...settingsForm, socials: { ...settingsForm.socials, github: v } })}
              />
              <Field
                label="Instagram URL (Optional)"
                value={settingsForm.socials.instagram || ""}
                onChange={(v) => setSettingsForm({ ...settingsForm, socials: { ...settingsForm.socials, instagram: v } })}
              />
            </div>
            <button type="submit" disabled={busy} className="btn font-mono text-xs px-5 py-2.5 cursor-pointer">
              Save Brand &amp; Social Settings
            </button>
          </form>

          <div className="lg:col-span-5 space-y-6">
            {/* Password & 2FA TOTP Panel */}
            <div className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[var(--ht-blue)]">
                <ShieldCheck className="w-4 h-4" />
                <h3 className="label text-xs">Admin Security &amp; Two-Factor Auth</h3>
              </div>

              <div className="space-y-2">
                <Field label="Rotate Password (min 10 chars, hashed via scrypt)" value={newPassword} onChange={setNewPassword} placeholder="New strong passphrase" />
                <button type="button" onClick={rotatePassword} className="btn btn-secondary font-mono text-xs px-3.5 py-2 cursor-pointer">
                  Update Password Hash
                </button>
              </div>

              <div className="pt-4 border-t border-line space-y-3">
                <p className="font-mono text-xs">
                  TOTP Two-Factor Status:{" "}
                  <strong className={data.settings.totpEnabled ? "text-green-700" : "text-[var(--text-2)]"}>
                    {data.settings.totpEnabled ? "ENABLED" : "Not Enabled"}
                  </strong>
                </p>

                {!data.settings.totpEnabled && !totpDraft && (
                  <button type="button" onClick={startTotpSetup} className="btn btn-secondary font-mono text-xs px-3.5 py-2 cursor-pointer">
                    Setup TOTP Authenticator
                  </button>
                )}

                {totpDraft && (
                  <div className="border border-line bg-[var(--bg)] p-3 space-y-2 text-xs font-mono">
                    <p>Add Secret Key in Google Authenticator / 1Password:</p>
                    <p className="font-bold select-all text-[var(--ht-blue)] break-all">{totpDraft.secret}</p>
                    <Field label="Enter 6-digit code to activate" value={totpConfirmCode} onChange={setTotpConfirmCode} />
                    <button type="button" onClick={confirmTotp} className="btn font-mono text-xs px-3 py-1.5 cursor-pointer">
                      Verify &amp; Enable 2FA
                    </button>
                  </div>
                )}

                {data.settings.totpEnabled && (
                  <button type="button" onClick={disableTotp} className="btn btn-secondary font-mono text-xs text-[#991b1b] px-3 py-1.5 cursor-pointer">
                    Disable TOTP 2FA
                  </button>
                )}
              </div>
            </div>

            {/* Integration Readiness Matrix */}
            <div className="border border-line bg-[var(--surface)] p-6 space-y-2">
              <h3 className="label text-xs text-[var(--ht-blue)] mb-3">Integrations Checklist</h3>
              <StatusPill label="Persistence Store" ok={data.integrations.storageBackend !== "read-only-seed"} text={data.integrations.storageBackend} />
              <StatusPill label="Custom Secret Route + Password" ok={data.integrations.dashboardEnvConfigured} text={data.integrations.dashboardEnvConfigured ? "Env configured" : "Set ADMIN_DASHBOARD_PATH & password"} />
              <StatusPill label="Google Search Console API" ok={data.integrations.gscConfigured} text={data.integrations.gscConfigured ? "Connected" : "Needs Google Service Account"} />
              <StatusPill label="GA4 Measurement & API" ok={data.integrations.ga4MeasurementConfigured && data.integrations.ga4ApiConfigured} text={data.integrations.ga4ApiConfigured ? "Connected" : "Needs GA4 ID + Service Account"} />
              <StatusPill label="Bing Webmaster Tag" ok={data.integrations.bingMetaConfigured} text={data.integrations.bingMetaConfigured ? "Meta active" : "Set NEXT_PUBLIC_BING_VERIFICATION"} />
            </div>

            {/* Audit Logs */}
            <div className="border border-line bg-[var(--surface)] p-6">
              <h3 className="label text-xs text-[var(--ht-blue)] mb-3">Recent Security &amp; Audit Events</h3>
              <div className="max-h-56 overflow-y-auto space-y-2 text-[11px] font-mono">
                {data.auditLogs.length === 0 ? (
                  <p className="text-[var(--text-2)]">No audit events recorded yet.</p>
                ) : (
                  data.auditLogs.map((log) => (
                    <div key={log.id} className="border-b border-line/60 pb-1.5">
                      <span className="font-semibold text-[var(--ht-blue)]">{log.action}</span> ·{" "}
                      <span className="text-[var(--text-2)]">{log.createdAt.slice(0, 19).replace("T", " ")}</span>
                      <p className="text-[var(--text)]">{log.details}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, sub }: { label: string; value: number | string; sub: string }) {
  return (
    <div className="border border-line bg-[var(--surface)] p-4 sm:p-5">
      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-2)]">{label}</p>
      <p className="mt-1.5 text-2xl sm:text-3xl font-semibold text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>
        {value}
      </p>
      <p className="mt-1 font-mono text-[10px] text-[var(--ht-blue)]">{sub}</p>
    </div>
  );
}

function BreakdownList({ title, items }: { title: string; items: { label: string; count: number }[] }) {
  return (
    <div>
      <h3 className="label text-xs text-[var(--ht-blue)] mb-2.5">{title}</h3>
      {items.length === 0 ? (
        <p className="text-xs text-[var(--text-2)]">No data yet</p>
      ) : (
        <ul className="space-y-1.5 text-xs" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {items.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-2 border-b border-line/50 pb-1">
              <span className="truncate text-[var(--text)]">{item.label}</span>
              <span className="font-mono font-semibold text-[var(--ht-blue)]">{item.count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatusPill({ label, ok, text }: { label: string; ok: boolean; text: string }) {
  return (
    <div className="border border-line bg-[var(--bg)] p-2.5 flex items-center justify-between gap-2 text-[11px] font-mono">
      <span className="text-[var(--text)]">{label}</span>
      <span className={ok ? "text-green-700 font-semibold" : "text-amber-700"}>{text}</span>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">{label}</label>
      <input
        type="text"
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs text-[var(--text)] focus:border-[var(--ht-blue)] focus:outline-none"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  rows,
  onChange,
}: {
  label: string;
  value: string;
  rows: number;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[var(--bg)] border border-line p-3 text-xs text-[var(--text)] focus:border-[var(--ht-blue)] focus:outline-none"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] uppercase text-[var(--text-2)] mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[var(--bg)] border border-line px-3 py-2 text-xs text-[var(--text)] focus:border-[var(--ht-blue)] focus:outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function MediaCard({
  item,
  onSaveAlt,
  onDelete,
}: {
  item: MediaAsset;
  onSaveAlt: (id: string, alt: string) => void;
  onDelete: (id: string) => void;
}) {
  const [alt, setAlt] = useState(item.altText);
  return (
    <div className="border border-line bg-[var(--surface)] p-3 flex flex-col justify-between gap-2">
      <div>
        <div className="relative aspect-[16/10] w-full overflow-hidden border border-line bg-[var(--bg)] mb-2">
          <Image src={item.url} alt={alt || item.filename} fill sizes="320px" className="object-cover" />
        </div>
        <p className="font-mono text-[11px] font-semibold truncate">{item.filename}</p>
        <p className="font-mono text-[10px] text-[var(--text-2)]">
          {item.format.toUpperCase()} · {item.sizeBytes ? `${Math.round(item.sizeBytes / 1024)} KB` : "—"} · {item.source}
        </p>
      </div>
      <div className="space-y-2 pt-2 border-t border-line">
        <input
          type="text"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          placeholder="Descriptive alt text"
          className="w-full bg-[var(--bg)] border border-line px-2 py-1 text-[11px]"
        />
        <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
          <button type="button" onClick={() => onSaveAlt(item.id, alt)} className="btn btn-secondary px-2 py-1 cursor-pointer">
            Save Alt
          </button>
          {item.source !== "static" && (
            <button type="button" onClick={() => onDelete(item.id)} className="text-[#991b1b] hover:underline cursor-pointer">
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
