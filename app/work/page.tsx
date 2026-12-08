import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getProjectsAsync } from "@/lib/content";
import { resolveProjectImage } from "@/lib/projectImages";
import { buildMetadata, getSiteUrl } from "@/lib/seo";
import { JsonLd, getBreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { StatusTag } from "@/components/ui/StatusTag";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { ImageMask } from "@/components/motion/ImageMask";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Work — Client & Studio Systems",
  description:
    "Client work and production software systems built by HafTech across Lagos, Nigeria and international teams. Explicit scope, stack, and verified status.",
  path: "/work",
  keywords: ["HafTech portfolio", "Nigerian software case studies", "web applications work"],
});

export default async function WorkPage() {
  const workItems = await getProjectsAsync("work");
  const siteUrl = getSiteUrl();

  return (
    <div className="wrap section">
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", url: siteUrl },
          { name: "Work", url: `${siteUrl}/work` },
        ])}
      />
      <SectionStrip n="01" name="Archive · Client Work" />

      <div className="max-w-3xl">
        <h1 style={{ fontSize: "var(--step-5)", fontWeight: 500 }}>
          Client & studio systems.
        </h1>
        <p className="mt-4 text-[var(--text-2)]" style={{ fontSize: "var(--step-1)" }}>
          Software engineered for third parties and studio deployments. Built under contract or
          mandate, with explicit scope and client attribution.
        </p>
      </div>

      <div className="mt-12">
        {workItems.length === 0 ? (
          <div className="border border-line bg-surface p-8 max-w-2xl">
            <h2 style={{ fontSize: "var(--step-2)" }}>Client case studies pending verification</h2>
            <p className="mt-3 text-sm text-[var(--text-2)] leading-relaxed">
              We never publish client engagements without explicit written permission and verified
              scope. Candidate client projects (including Deen Drip and RealtyIntel) are currently in
              verification.
            </p>
            <div className="mt-6">
              <Link href="/contact" className="btn text-sm">
                Discuss an engagement
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-8">
            {workItems.map((p, i) => (
              <article
                key={p.slug}
                className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-5 sm:p-7 grid gap-6 lg:grid-cols-12 items-start shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="lg:col-span-5">
                  <ImageMask aspectRatio="16 / 10" className="border border-line bg-surface">
                    <Image
                      src={resolveProjectImage(p).src}
                      alt={resolveProjectImage(p).alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                  </ImageMask>
                </div>
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="label text-xs">0{i + 1} · {p.category}</span>
                      <StatusTag status={p.status} />
                      {!p.verified && (
                        <span className="label text-[10px] border border-line px-1.5 py-0.5 text-[var(--ht-concrete)]">
                          Unverified preview
                        </span>
                      )}
                    </div>
                    <h2
                      className="mt-3"
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "var(--step-3)",
                        fontWeight: 500,
                      }}
                    >
                      <Link href={`/work/${p.slug}`} className="hover:text-[var(--accent)] transition-colors">
                        {p.title}
                      </Link>
                    </h2>
                    <p className="mt-2 text-sm text-[var(--text-2)] max-w-xl">{p.summary}</p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {p.technologies.map((t) => (
                      <span
                        key={t}
                        className="label text-[11px] border border-line px-2 py-0.5 bg-surface"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/work/${p.slug}`}
                      className="label text-xs inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                    >
                      View project specifications →
                    </Link>
                    {p.links?.live ? (
                      <a
                        href={p.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="label text-xs inline-flex items-center gap-1 text-[var(--text-2)] hover:text-[var(--text)]"
                      >
                        Live URL ↗
                      </a>
                    ) : p.slug === "realtyintel" ? (
                      <span className="label text-[11px] text-[var(--ht-concrete)]">
                        Private preview on request
                      </span>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}

            <div className="mt-4 border border-dashed border-line bg-surface p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="label text-xs text-[var(--ht-blue)]">And More Builds</span>
                <p className="mt-1.5 text-sm text-[var(--text-2)] max-w-xl">
                  This index highlights verified client deliveries — we have shipped additional internal tools,
                  automation pipelines, and domain web apps across 5+ years of practice.
                </p>
              </div>
              <Link href="/contact" className="btn btn-secondary text-xs font-mono uppercase tracking-wider shrink-0" style={{ textDecoration: "none" }}>
                Request full archive →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

