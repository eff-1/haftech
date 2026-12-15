import { NextResponse } from "next/server";
import { getActiveTotpSecret, isDashboardConfigured, verifyCurrentSession } from "@/lib/auth";
import { detectStorageBackend, getAnalyticsSummary, readStudioStore } from "@/lib/studio-store";
import { fetchGa4AnalyticsData, fetchGoogleSearchConsoleData } from "@/lib/google-integrations";

export async function GET(request: Request) {
  const session = await verifyCurrentSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const daysParam = Number(searchParams.get("days") || "30");
  const days = [7, 30, 90].includes(daysParam) ? daysParam : 30;

  const [store, analytics, gsc, ga4] = await Promise.all([
    readStudioStore(),
    getAnalyticsSummary(days),
    fetchGoogleSearchConsoleData(days),
    fetchGa4AnalyticsData(days),
  ]);

  const totpActive = Boolean(await getActiveTotpSecret());

  return NextResponse.json({
    projects: store.projects,
    articles: store.articles,
    reviews: store.reviews,
    partners: store.partners,
    siteContent: store.siteContent,
    settings: {
      ...store.settings,
      passwordHash: undefined,
      totpSecret: undefined,
      totpEnabled: totpActive,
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
  });
}
