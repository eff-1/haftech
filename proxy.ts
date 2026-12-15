import { NextRequest, NextResponse } from "next/server";

function getConfiguredSlug(): string {
  const configured = (process.env.ADMIN_DASHBOARD_PATH || "").trim().replace(/^\/+|\/+$/g, "");
  if (configured && configured.toLowerCase() !== "admin" && /^[a-z0-9-]+$/i.test(configured)) {
    return configured;
  }
  return "studio-ops-7x9m";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const slug = getConfiguredSlug();

  // Block direct access to /admin or internal route name cleanly
  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/internal-console" ||
    pathname.startsWith("/internal-console/")
  ) {
    return NextResponse.rewrite(new URL("/not-found-hidden-route", request.url), { status: 404 });
  }

  // Rewrite configured private route slug to /internal-console cleanly
  if (pathname === `/${slug}` || pathname.startsWith(`/${slug}/`)) {
    const suffix = pathname.slice(slug.length + 1);
    const url = request.nextUrl.clone();
    url.pathname = `/internal-console${suffix}`;
    const reqHeaders = new Headers(request.headers);
    reqHeaders.set("x-haftech-console", "1");
    const res = NextResponse.rewrite(url, {
      request: { headers: reqHeaders },
    });
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.headers.set("Cache-Control", "no-store, private");
    res.headers.set("X-Frame-Options", "DENY");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|media/|brand/|fonts/|resume/).*)"],
};
