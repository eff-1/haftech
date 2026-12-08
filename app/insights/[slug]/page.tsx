import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getArticleAsync, getArticlesAsync } from "@/lib/content";
import { buildMetadata, getSiteUrl } from "@/lib/seo";
import { JsonLd, getArticleJsonLd, getBreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ClosingBrief } from "@/components/sections/ClosingBrief";

export const revalidate = 60;

export async function generateStaticParams() {
  const articles = await getArticlesAsync();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleAsync(slug);
  if (!article) return { title: "Article Not Found" };

  return buildMetadata({
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    path: `/insights/${article.slug}`,
    image: article.coverImage,
    imageAlt: article.altText,
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    authors: [article.author],
  });
}

function renderMarkdownBlocks(markdown: string) {
  const blocks = markdown.split(/\n\n+/);
  return blocks.map((raw, i) => {
    const trimmed = raw.trim();
    if (trimmed.startsWith("## ")) {
      return (
        <h2
          key={i}
          className="pt-6 text-[var(--text)]"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--step-3)", fontWeight: 500 }}
        >
          {trimmed.replace(/^##\s+/, "")}
        </h2>
      );
    }
    if (trimmed.startsWith("- ") || trimmed.startsWith("1. ")) {
      const lines = trimmed.split("\n").map((l) => l.replace(/^(-|\d+\.)\s+/, ""));
      return (
        <ul key={i} className="space-y-2 text-[var(--text)]" style={{ paddingLeft: "1.35em" }}>
          {lines.map((line, li) => {
            const boldMatch = line.match(/^\*\*(.+?)\*\*:\s*(.*)$/);
            return (
              <li key={li}>
                {boldMatch ? (
                  <>
                    <strong className="font-semibold text-[var(--text)]">{boldMatch[1]}:</strong>{" "}
                    <span className="text-[var(--text-2)]">{boldMatch[2]}</span>
                  </>
                ) : (
                  <span className="text-[var(--text-2)]">{line}</span>
                )}
              </li>
            );
          })}
        </ul>
      );
    }
    return (
      <p key={i} className="text-[var(--text-2)] leading-relaxed">
        {trimmed}
      </p>
    );
  });
}

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleAsync(slug);
  if (!article) notFound();

  const siteUrl = getSiteUrl();

  return (
    <article className="wrap section max-w-4xl">
      <JsonLd data={getArticleJsonLd(article, siteUrl)} />
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", url: siteUrl },
          { name: "Insights", url: `${siteUrl}/insights` },
          { name: article.title, url: `${siteUrl}/insights/${article.slug}` },
        ])}
      />

      <Breadcrumbs
        items={[
          { label: "Insights", href: "/insights" },
          { label: article.title },
        ]}
      />

      <header className="mt-4 border-b border-line pb-8">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-[var(--ht-blue)] mb-3">
          <span>{article.category}</span>
          <span>·</span>
          <span className="text-[var(--text-2)]">{article.readingTime}</span>
          <span>·</span>
          <span className="text-[var(--text-2)]">
            {new Date(article.publishedAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--step-5)",
            fontWeight: 500,
            lineHeight: 1.07,
          }}
        >
          {article.title}
        </h1>

        <p className="mt-4 text-[var(--text-2)] text-base sm:text-lg leading-relaxed">
          {article.excerpt}
        </p>

        <p className="mt-4 font-mono text-xs text-[var(--text)]">
          Written by <Link href="/founder" className="text-[var(--ht-blue)] hover:underline">{article.author}</Link>
        </p>
      </header>

      <div className="my-8 relative aspect-[16/9] w-full overflow-hidden border border-line bg-[var(--surface)]">
        <Image
          src={article.coverImage}
          alt={article.altText}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 880px"
          className="object-cover"
        />
      </div>

      <div className="space-y-5 text-sm sm:text-base leading-relaxed">
        {renderMarkdownBlocks(article.content)}
      </div>

      <section className="mt-16 border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 sm:p-8">
        <span className="label text-xs text-[var(--ht-blue)]">Discuss This Architecture</span>
        <h2 className="mt-2" style={{ fontSize: "var(--step-3)", fontWeight: 500 }}>
          Building something with similar constraints?
        </h2>
        <ClosingBrief
          directEmail={process.env.CONTACT_TO_EMAIL || "haftechhq@gmail.com"}
          whatsappNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}
        />
      </section>
    </article>
  );
}
