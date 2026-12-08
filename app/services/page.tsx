import type { Metadata } from "next";
import Link from "next/link";
import { capabilities } from "@/content/copy";
import { SERVICE_LANDINGS } from "@/content/services-catalog";
import { buildMetadata, getSiteUrl } from "@/lib/seo";
import { JsonLd, getBreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { VizWrapper } from "@/components/viz/VizWrapper";

export const metadata: Metadata = buildMetadata({
  title: "Services & Capabilities — Software Development in Nigeria & Worldwide",
  description:
    "Custom software development, web applications, SaaS platforms, backend engineering, APIs, and business automation delivered from Lagos, Nigeria and remotely worldwide.",
  path: "/services",
  keywords: [
    "custom software development Nigeria",
    "web development company in Nigeria",
    "SaaS development company",
    "backend engineering services",
    "API development",
    "business automation",
  ],
});

export default function ServicesPage() {
  const siteUrl = getSiteUrl();

  const slugToLanding: Record<string, string> = {
    "custom-software": "/services/custom-software",
    "web-applications": "/services/web-development",
    "backend-engineering": "/services/backend-engineering",
    "api-development": "/services/api-development",
    "business-automation": "/services/business-automation",
    "product-architecture": "/services/saas-development",
    "infrastructure-deployment": "/services/backend-engineering",
  };

  return (
    <div className="wrap section">
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", url: siteUrl },
          { name: "Services", url: `${siteUrl}/services` },
        ])}
      />
      <SectionStrip n="01" name="Capabilities · Services" />

      <div className="max-w-3xl">
        <h1 style={{ fontSize: "var(--step-5)", fontWeight: 500 }}>
          Capabilities &amp; engineering scope.
        </h1>
        <p className="mt-4 text-[var(--text-2)]" style={{ fontSize: "var(--step-1)" }}>
          HafTech designs and builds custom software, SaaS platforms, web applications, and API
          systems for ambitious businesses in Lagos, Nigeria and remote teams globally.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {SERVICE_LANDINGS.map((s) => (
            <Link
              key={s.slug}
              href={`/services/${s.slug}`}
              className="font-mono text-[11px] uppercase tracking-wider border border-line bg-[var(--surface)] px-3 py-1.5 text-[var(--ht-blue)] hover:border-[var(--ht-blue)] transition-colors no-underline"
            >
              {s.navTitle} ↗
            </Link>
          ))}
          <Link
            href="/lagos"
            className="font-mono text-[11px] uppercase tracking-wider border border-[var(--ht-blue)]/40 bg-[var(--ht-blue)]/[0.06] px-3 py-1.5 text-[var(--ht-blue)] hover:bg-[var(--ht-blue)]/10 transition-colors no-underline font-semibold"
          >
            Nigeria &amp; Lagos Practice →
          </Link>
        </div>
      </div>

      {/* Seven capability rows with deep-linkable anchors */}
      <div className="mt-16 space-y-12">
        {capabilities.map((c, i) => (
          <section
            key={c.slug}
            id={c.slug}
            className="border-t border-line pt-8 scroll-mt-24 grid gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <span className="label text-xs">Capability 0{i + 1}</span>
              <h2
                className="mt-2"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "var(--step-3)",
                  fontWeight: 500,
                }}
              >
                {c.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--text-2)]">{c.line}</p>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <ul className="grid sm:grid-cols-2 gap-3 text-sm" style={{ paddingLeft: "1.1em" }}>
                {c.points.map((p) => (
                  <li key={p} style={{ color: "var(--text)" }}>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="pt-2 flex flex-wrap items-center gap-5">
                {slugToLanding[c.slug] && (
                  <Link
                    href={slugToLanding[c.slug]}
                    className="label text-xs font-semibold inline-flex items-center gap-1 text-[var(--ht-blue)] hover:underline no-underline"
                  >
                    Explore full {c.title.toLowerCase()} scope →
                  </Link>
                )}
                <Link
                  href="/contact"
                  className="label text-xs inline-flex items-center gap-1 text-[var(--text-2)] hover:text-[var(--text)] no-underline"
                >
                  Discuss a requirement ↗
                </Link>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Reusable Architecture Explorer section */}
      <div className="mt-24 pt-12 border-t border-line">
        <div className="max-w-2xl mb-8">
          <span className="label">System Design Discipline</span>
          <h2 style={{ fontSize: "var(--step-4)", fontWeight: 500, marginTop: "var(--s-2)" }}>
            How our engineering connects together
          </h2>
          <p className="mt-2 text-sm text-[var(--text-2)]">
            Whether delivering an internal tool or a multi-tenant platform, we separate concerns
            across each layer of the operational stack.
          </p>
        </div>
        <VizWrapper />
      </div>

      {/* CTA section */}
      <div className="mt-20 border border-line bg-surface p-8 max-w-3xl">
        <h2 style={{ fontSize: "var(--step-3)", fontWeight: 500 }}>
          Have a project ready to specify?
        </h2>
        <p className="mt-2 text-sm text-[var(--text-2)] max-w-xl">
          We review requirements, assess technical constraints, and provide an honest build scope.
        </p>
        <div className="mt-6 flex flex-wrap gap-4 items-center">
          <Link href="/contact" className="btn text-sm">
            Start a project
          </Link>
          <Link href="/approach" className="label text-xs text-[var(--text)] hover:underline">
            Read our 4-stage methodology →
          </Link>
        </div>
      </div>
    </div>
  );
}

