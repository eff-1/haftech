import type { Metadata } from "next";
import { getActiveTotpSecret, isDashboardConfigured, verifyCurrentSession } from "@/lib/auth";
import { detectStorageBackend, getAnalyticsSummary, readStudioStore } from "@/lib/studio-store";
import { fetchGa4AnalyticsData, fetchGoogleSearchConsoleData } from "@/lib/google-integrations";
import { StudioLoginGate } from "@/components/studio/StudioLoginGate";
import { StudioDashboard } from "@/components/studio/StudioDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Operations Console",
  robots: { index: false, follow: false, nocache: true },
};

export default async function InternalConsolePage() {
  const session = await verifyCurrentSession();

  if (!session.authenticated) {
    return <StudioLoginGate />;
  }

  const [store, analytics, gsc, ga4, totpActive] = await Promise.all([
    readStudioStore(),
    getAnalyticsSummary(30),
    fetchGoogleSearchConsoleData(30),
    fetchGa4AnalyticsData(30),
    getActiveTotpSecret(),
  ]);

  const initialPayload = {
    projects: store.projects,
    articles: store.articles,
    reviews: store.reviews,
    partners: store.partners,
    siteContent: store.siteContent,
    settings: {
      ...store.settings,
      passwordHash: undefined,
      totpSecret: undefined,
      totpEnabled: Boolean(totpActive),
    },
    media: store.media,
    analytics,
    gsc,
    ga4,
    auditLogs: store.auditLogs.slice(0, 60),
    integrations: {
      storageBackend: detectStorageBackend(),
      dashboardEnvConfigured: isDashboardConfigured(),
      resendConfigured: Boolean(process.env.EMAIL_API_KEY),
      turnstileConfigured: Boolean(process.env.TURNSTILE_SECRET_KEY),
      gscConfigured: Boolean(
        process.env.GSC_SITE_URL &&
          process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
          process.env.GOOGLE_PRIVATE_KEY
      ),
      ga4MeasurementConfigured: Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
      ga4ApiConfigured: Boolean(
        process.env.GA4_PROPERTY_ID &&
          process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
          process.env.GOOGLE_PRIVATE_KEY
      ),
      bingMetaConfigured: Boolean(process.env.NEXT_PUBLIC_BING_VERIFICATION),
      gscMetaConfigured: Boolean(process.env.NEXT_PUBLIC_GSC_VERIFICATION),
    },
  };

  return <StudioDashboard initialData={initialPayload} />;
}
