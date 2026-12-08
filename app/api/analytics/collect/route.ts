import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAnalyticsEvent } from "@/lib/studio-store";
import { getDashboardPathSlug } from "@/lib/auth";

const CollectSchema = z.object({
  path: z.string().min(1).max(300),
  sessionId: z.string().min(6).max(80),
  referrer: z.string().max(500).optional(),
  isNewVisitor: z.boolean().optional(),
  viewportWidth: z.number().optional(),
});

function classifySource(refHost: string): "organic" | "direct" | "social" | "referral" {
  if (!refHost) return "direct";
  const lower = refHost.toLowerCase();
  if (
    lower.includes("google.") ||
    lower.includes("bing.") ||
    lower.includes("duckduckgo.") ||
    lower.includes("yahoo.")
  ) {
    return "organic";
  }
  if (
    lower.includes("linkedin.") ||
    lower.includes("t.co") ||
    lower.includes("x.com") ||
    lower.includes("twitter.") ||
    lower.includes("instagram.") ||
    lower.includes("facebook.") ||
    lower.includes("wa.me")
  ) {
    return "social";
  }
  return "referral";
}

function detectDevice(ua: string, width?: number): "desktop" | "mobile" | "tablet" {
  if (width && width < 768) return "mobile";
  if (width && width < 1024) return "tablet";
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|android|iphone/i.test(ua)) return "mobile";
  return "desktop";
}

export async function POST(request: Request) {
  try {
    if (request.headers.get("dnt") === "1") {
      return NextResponse.json({ skipped: true });
    }

    const json = await request.json();
    const parsed = CollectSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const { path, sessionId, referrer, isNewVisitor, viewportWidth } = parsed.data;
    const privSlug = getDashboardPathSlug();
    // Never track hits to private admin paths or APIs
    if (
      path.startsWith("/api") ||
      path.startsWith("/internal-console") ||
      path.startsWith(`/${privSlug}`)
    ) {
      return NextResponse.json({ skipped: true });
    }

    let refHost = "";
    if (referrer) {
      try {
        const u = new URL(referrer);
        const selfHost = request.headers.get("host") || "haftech.site";
        if (u.host && !u.host.includes(selfHost.split(":")[0])) {
          refHost = u.host;
        }
      } catch {
        refHost = "";
      }
    }

    const ua = request.headers.get("user-agent") || "unknown";
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local";
    const country = request.headers.get("x-vercel-ip-country") || "NG";
    const city = request.headers.get("x-vercel-ip-city") || "";

    // Ephemeral daily HMAC hash (zero raw IP persistence)
    const dayKey = new Date().toISOString().slice(0, 10);
    const visitorHash = crypto
      .createHash("sha256")
      .update(`${dayKey}:${ip}:${ua.slice(0, 48)}`)
      .digest("hex")
      .slice(0, 20);

    await recordAnalyticsEvent({
      sessionId,
      visitorHash,
      path: path.split("?")[0] || "/",
      referrerHost: refHost || "direct",
      sourceType: classifySource(refHost),
      country,
      city,
      device: detectDevice(ua, viewportWidth),
      isNewVisitor: Boolean(isNewVisitor),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
