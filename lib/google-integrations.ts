import crypto from "node:crypto";

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function getGoogleAccessToken(scopes: string[]): Promise<string | null> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  if (!email || !rawKey) return null;

  const privateKey = rawKey.replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: email,
      scope: scopes.join(" "),
      aud: "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    })
  );

  const signatureInput = `${header}.${claim}`;
  const sign = crypto.createSign("RSA-SHA256");
  sign.update(signatureInput);
  const signature = base64UrlEncode(sign.sign(privateKey));
  const assertion = `${signatureInput}.${signature}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });

  if (!res.ok) return null;
  const json = (await res.json()) as { access_token?: string };
  return json.access_token || null;
}

export interface SearchConsoleQueryRow {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface SearchConsolePageRow {
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface SearchConsoleSummary {
  configured: boolean;
  siteUrl?: string;
  error?: string;
  totals?: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  };
  topQueries: SearchConsoleQueryRow[];
  topPages: SearchConsolePageRow[];
  trends: { date: string; clicks: number; impressions: number }[];
}

export async function fetchGoogleSearchConsoleData(days = 28): Promise<SearchConsoleSummary> {
  const siteUrl = process.env.GSC_SITE_URL;
  if (!siteUrl || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
    return {
      configured: false,
      topQueries: [],
      topPages: [],
      trends: [],
    };
  }

  try {
    const token = await getGoogleAccessToken(["https://www.googleapis.com/auth/webmasters.readonly"]);
    if (!token) {
      return {
        configured: true,
        siteUrl,
        error: "Unable to exchange Google Service Account JWT for Search Console access token.",
        topQueries: [],
        topPages: [],
        trends: [],
      };
    }

    const end = new Date();
    const start = new Date(Date.now() - days * 86400000);
    const fmt = (d: Date) => d.toISOString().split("T")[0];
    const encodedSite = encodeURIComponent(siteUrl);
    const endpoint = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`;

    const queryGsc = async (dimensions: string[], rowLimit: number) => {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          startDate: fmt(start),
          endDate: fmt(end),
          dimensions,
          rowLimit,
        }),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`GSC API error ${res.status}`);
      return (await res.json()) as {
        rows?: { keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number }[];
      };
    };

    const [qRes, pRes, dRes] = await Promise.all([
      queryGsc(["query"], 15),
      queryGsc(["page"], 15),
      queryGsc(["date"], days),
    ]);

    const trends = (dRes.rows || []).map((r) => ({
      date: r.keys?.[0] || "",
      clicks: r.clicks || 0,
      impressions: r.impressions || 0,
    }));

    const totals = trends.reduce(
      (acc, r) => ({
        clicks: acc.clicks + r.clicks,
        impressions: acc.impressions + r.impressions,
      }),
      { clicks: 0, impressions: 0 }
    );
    const avgPos =
      (dRes.rows || []).length > 0
        ? (dRes.rows || []).reduce((acc, r) => acc + (r.position || 0), 0) / (dRes.rows || []).length
        : 0;

    return {
      configured: true,
      siteUrl,
      totals: {
        clicks: totals.clicks,
        impressions: totals.impressions,
        ctr: totals.impressions > 0 ? totals.clicks / totals.impressions : 0,
        position: avgPos,
      },
      topQueries: (qRes.rows || []).map((r) => ({
        query: r.keys?.[0] || "",
        clicks: r.clicks || 0,
        impressions: r.impressions || 0,
        ctr: r.ctr || 0,
        position: r.position || 0,
      })),
      topPages: (pRes.rows || []).map((r) => ({
        page: r.keys?.[0] || "",
        clicks: r.clicks || 0,
        impressions: r.impressions || 0,
        ctr: r.ctr || 0,
        position: r.position || 0,
      })),
      trends,
    };
  } catch (err) {
    return {
      configured: true,
      siteUrl,
      error: err instanceof Error ? err.message : "Failed querying Google Search Console",
      topQueries: [],
      topPages: [],
      trends: [],
    };
  }
}

export interface Ga4Summary {
  configured: boolean;
  propertyId?: string;
  measurementId?: string;
  error?: string;
  totals?: {
    activeUsers: number;
    sessions: number;
    screenPageViews: number;
  };
  topPages: { path: string; views: number; users: number }[];
  channels: { channel: string; sessions: number }[];
  countries: { country: string; users: number }[];
}

export async function fetchGa4AnalyticsData(days = 30): Promise<Ga4Summary> {
  const propertyId = process.env.GA4_PROPERTY_ID;
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  if (!propertyId || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
    return {
      configured: false,
      measurementId,
      topPages: [],
      channels: [],
      countries: [],
    };
  }

  try {
    const token = await getGoogleAccessToken(["https://www.googleapis.com/auth/analytics.readonly"]);
    if (!token) {
      return {
        configured: true,
        propertyId,
        measurementId,
        error: "Unable to authenticate Google Service Account for GA4.",
        topPages: [],
        channels: [],
        countries: [],
      };
    }

    const endpoint = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`;
    const runReport = async (dimensions: { name: string }[], metrics: { name: string }[], limit = 10) => {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
          dimensions,
          metrics,
          limit,
        }),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`GA4 API error ${res.status}`);
      return (await res.json()) as {
        rows?: {
          dimensionValues?: { value?: string }[];
          metricValues?: { value?: string }[];
        }[];
      };
    };

    const [totalsRes, pagesRes, channelsRes, countryRes] = await Promise.all([
      runReport([], [{ name: "activeUsers" }, { name: "sessions" }, { name: "screenPageViews" }], 1),
      runReport([{ name: "pagePath" }], [{ name: "screenPageViews" }, { name: "activeUsers" }], 12),
      runReport([{ name: "sessionDefaultChannelGroup" }], [{ name: "sessions" }], 8),
      runReport([{ name: "country" }], [{ name: "activeUsers" }], 10),
    ]);

    const tRow = totalsRes.rows?.[0]?.metricValues || [];
    return {
      configured: true,
      propertyId,
      measurementId,
      totals: {
        activeUsers: Number(tRow[0]?.value || 0),
        sessions: Number(tRow[1]?.value || 0),
        screenPageViews: Number(tRow[2]?.value || 0),
      },
      topPages: (pagesRes.rows || []).map((r) => ({
        path: r.dimensionValues?.[0]?.value || "/",
        views: Number(r.metricValues?.[0]?.value || 0),
        users: Number(r.metricValues?.[1]?.value || 0),
      })),
      channels: (channelsRes.rows || []).map((r) => ({
        channel: r.dimensionValues?.[0]?.value || "Direct",
        sessions: Number(r.metricValues?.[0]?.value || 0),
      })),
      countries: (countryRes.rows || []).map((r) => ({
        country: r.dimensionValues?.[0]?.value || "Unknown",
        users: Number(r.metricValues?.[0]?.value || 0),
      })),
    };
  } catch (err) {
    return {
      configured: true,
      propertyId,
      measurementId,
      error: err instanceof Error ? err.message : "Failed querying GA4 Data API",
      topPages: [],
      channels: [],
      countries: [],
    };
  }
}
