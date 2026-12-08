import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/seo";
import { SERVICE_LANDINGS } from "@/content/services-catalog";
import { getEffectiveArticles, getEffectiveProjects } from "@/lib/studio-store";

export const revalidate = 300;

export async function GET() {
  const siteUrl = getSiteUrl();
  const [projects, articles] = await Promise.all([
    getEffectiveProjects(),
    getEffectiveArticles(),
  ]);

  const lines = [
    "# HafTech",
    "",
    "> HafTech is a founder-led software development company based in Lagos, Nigeria serving Nigerian businesses and international clients remotely. Founded by Faruq Ariyo, HafTech engineers custom software, SaaS platforms, web applications, backend APIs, and business automation systems.",
    "",
    "## Core Identity",
    `- Website: ${siteUrl}`,
    "- Founder & CEO: Faruq Ariyo O.",
    "- Primary Market: Lagos, Nigeria (WAT / UTC+1)",
    "- Secondary Market: Global Remote Engagements",
    "- Contact Email: haftechhq@gmail.com",
    "",
    "## Service Offerings",
    ...SERVICE_LANDINGS.map(
      (s) => `- [${s.title}](${siteUrl}/services/${s.slug}): ${s.seoDescription}`
    ),
    `- [Nigeria & Lagos Engineering Practice](${siteUrl}/lagos): Local Paystack/Flutterwave payment flows, network-resilient interfaces, and Nigerian business software.`,
    "",
    "## Selected Portfolio & Client Systems",
    ...projects.map(
      (p) =>
        `- [${p.title}](${siteUrl}/${p.type === "work" ? "work" : "projects"}/${p.slug}) (${p.status}): ${p.summary}`
    ),
    "",
    "## Engineering Insights",
    ...articles.map(
      (a) => `- [${a.title}](${siteUrl}/insights/${a.slug}): ${a.excerpt}`
    ),
    "",
    "## Primary Navigation",
    `- [Home](${siteUrl}/)`,
    `- [Client Work](${siteUrl}/work)`,
    `- [Studio Projects](${siteUrl}/projects)`,
    `- [All Services](${siteUrl}/services)`,
    `- [Engineering Approach](${siteUrl}/approach)`,
    `- [Founder Portfolio](${siteUrl}/founder)`,
    `- [Contact & Book a Call](${siteUrl}/contact)`,
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
