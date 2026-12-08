import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getArticlesAsync } from "@/lib/content";
import { buildMetadata, getSiteUrl } from "@/lib/seo";
import { JsonLd, getBreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Engineering Insights & Technical Guides",
  description:
    "Practical articles from HafTech on full-stack engineering, SaaS architecture, backend reliability, payment webhooks, and software businesses in Nigeria.",
  path: "/insights",
  keywords: [
    "software engineering blog Nigeria",
    "SaaS architecture guide",
    "Paystack webhook engineering",
    "HafTech insights",
  ],
});

export default async function InsightsIndexPage() {
  const articles = await getArticlesAsync();
  const siteUrl = getSiteUrl();

  return (
    <div className="wrap section">
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", url: siteUrl },
          { name: "Engineering Insights", url: `${siteUrl}/insights` },
        ])}
      />
      <Breadcrumbs items={[{ label: "Engineering Insights" }]} />
      <SectionStrip n="01" name="Engineering Journal · Insights" />

      <div className="max-w-3xl">
        <h1 style={{ fontSize: "var(--step-5)", fontWeight: 500 }}>
          Practical notes from systems in production.
        </h1>
        <p className="mt-4 text-[var(--text-2)]" style={{ fontSize: "var(--step-1)" }}>
          Technical writing on full-stack software engineering, Nigerian payment architecture,
          multi-tenant SaaS scoping, and operational automation.
        </p>
      </div>

      <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <article
            key={article.slug}
            className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
          >
            <div>
              <Link
                href={`/insights/${article.slug}`}
                className="block relative aspect-[16/10] w-full overflow-hidden border-b border-line bg-[var(--bg)]"
              >
                <Image
                  src={article.coverImage}
                  alt={article.altText}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover hover:scale-[1.03] transition-transform duration-500"
                />
              </Link>
              <div className="p-6">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-[var(--ht-blue)]">
                  <span>{article.category}</span>
                  <span className="text-[var(--text-2)]">{article.readingTime}</span>
                </div>
                <h2
                  className="mt-3"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--step-2)",
                    fontWeight: 500,
                    lineHeight: 1.2,
                  }}
                >
                  <Link
                    href={`/insights/${article.slug}`}
                    className="hover:text-[var(--accent)] no-underline text-[var(--text)]"
                  >
                    {article.title}
                  </Link>
                </h2>
                <p className="mt-2.5 text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-line flex items-center justify-between text-xs font-mono">
              <span className="text-[var(--text-2)]">
                {new Date(article.publishedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <Link
                href={`/insights/${article.slug}`}
                className="font-semibold text-[var(--ht-blue)] hover:underline no-underline"
              >
                Read article →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
