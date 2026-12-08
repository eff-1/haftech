import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SERVICE_LANDINGS, getServiceLanding } from "@/content/services-catalog";
import { getProjectsAsync, getSiteContentAsync } from "@/lib/content";
import { resolveProjectImage } from "@/lib/projectImages";
import { buildMetadata, getSiteUrl } from "@/lib/seo";
import {
  JsonLd,
  getBreadcrumbJsonLd,
  getFaqJsonLd,
  getServiceJsonLd,
} from "@/components/seo/JsonLd";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { StatusTag } from "@/components/ui/StatusTag";
import { ClosingBrief } from "@/components/sections/ClosingBrief";

export async function generateStaticParams() {
  return SERVICE_LANDINGS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceLanding(slug);
  if (!service) return { title: "Service Not Found" };

  const cms = await getSiteContentAsync();
  const override = cms.serviceOverrides?.[slug];

  return buildMetadata({
    title: override?.seoTitle || service.seoTitle,
    description: override?.seoDescription || override?.summary || service.seoDescription,
    path: `/services/${service.slug}`,
    keywords: [
      service.title,
      `${service.title} Nigeria`,
      `${service.title} Lagos`,
      "HafTech",
      ...service.technologies,
    ],
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceLanding(slug);
  if (!service) notFound();

  const siteUrl = getSiteUrl();
  const [allProjects, cms] = await Promise.all([
    getProjectsAsync(),
    getSiteContentAsync(),
  ]);

  const override = cms.serviceOverrides?.[slug];
  const title = override?.title || service.title;
  const summary = override?.summary || service.overview;
  const faqs = override?.faqs && override.faqs.length > 0 ? override.faqs : service.faqs;

  const relatedProjects = allProjects.filter((p) =>
    service.relatedProjectSlugs.includes(p.slug)
  );
  const otherServices = SERVICE_LANDINGS.filter((s) => s.slug !== slug);
  const faqJsonLd = getFaqJsonLd(faqs);

  return (
    <article className="wrap section">
      <JsonLd data={getServiceJsonLd(service, siteUrl)} />
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", url: siteUrl },
          { name: "Services", url: `${siteUrl}/services` },
          { name: title, url: `${siteUrl}/services/${service.slug}` },
        ])}
      />
      {faqJsonLd && <JsonLd data={faqJsonLd} />}

      <Breadcrumbs
        items={[
          { label: "Services", href: "/services" },
          { label: title },
        ]}
      />
      <SectionStrip n="01" name={`Service · ${service.navTitle}`} />

      <header className="max-w-3xl">
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--ht-blue)]">
          Nigeria (Lagos) &amp; Global Remote Engineering
        </span>
        <h1
          className="mt-3"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--step-5)",
            fontWeight: 500,
            lineHeight: 1.06,
          }}
        >
          {service.headline}
        </h1>
        <p className="mt-5 text-[var(--text-2)] leading-relaxed" style={{ fontSize: "var(--step-1)" }}>
          {summary}
        </p>
        <p className="mt-3 font-mono text-xs uppercase tracking-wider text-[var(--text-2)]">
          Built for: <span className="text-[var(--text)] font-medium">{service.audience}</span>
        </p>
      </header>

      {/* Problems Addressed & Core Stack */}
      <div className="mt-14 grid gap-8 lg:grid-cols-12">
        <section className="lg:col-span-7 border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 sm:p-8">
          <h2 className="label text-xs text-[var(--ht-blue)] mb-4">
            Specific Engineering Problems We Solve
          </h2>
          <ul className="space-y-3 text-sm text-[var(--text)] leading-relaxed" style={{ paddingLeft: "1.2em" }}>
            {service.problemsSolved.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-5 border border-line bg-[var(--surface)] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h2 className="label text-xs mb-4">Technologies &amp; Patterns</h2>
            <div className="flex flex-wrap gap-2">
              {service.technologies.map((tech) => (
                <span
                  key={tech}
                  className="label text-[11px] border border-line px-2.5 py-1 bg-[var(--bg)] text-[var(--text)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-line">
            <h3 className="label text-[11px] text-[var(--ht-blue)] mb-2">Delivery Process</h3>
            <p className="text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
              {service.approachSummary}
            </p>
            <Link
              href="/approach"
              className="mt-3 inline-flex items-center font-mono text-xs text-[var(--ht-blue)] hover:underline no-underline"
            >
              Inspect our 4-stage methodology →
            </Link>
          </div>
        </section>
      </div>

      {/* Relevant Portfolio Examples */}
      {relatedProjects.length > 0 && (
        <section className="mt-16 pt-12 border-t border-line">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
            <div>
              <span className="label text-xs">Verified Evidence</span>
              <h2 className="mt-1" style={{ fontSize: "var(--step-4)", fontWeight: 500 }}>
                Related Systems Built by HafTech
              </h2>
            </div>
            <Link href="/work" className="label text-xs text-[var(--ht-blue)] hover:underline no-underline">
              Explore all work →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {relatedProjects.map((p) => {
              const img = resolveProjectImage(p);
              const route = p.type === "work" ? `/work/${p.slug}` : `/projects/${p.slug}`;
              return (
                <article
                  key={p.slug}
                  className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <Link
                      href={route}
                      className="block relative aspect-[16/10] w-full overflow-hidden border border-line bg-[var(--bg)] mb-4"
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 45vw"
                        className="object-cover hover:scale-[1.03] transition-transform duration-500"
                      />
                    </Link>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="label text-[10px]">{p.category}</span>
                      <StatusTag status={p.status} />
                    </div>
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: "var(--step-2)", fontWeight: 500 }}>
                      <Link href={route} className="hover:text-[var(--accent)] no-underline text-[var(--text)]">
                        {p.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
                      {p.summary}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-line flex items-center justify-between">
                    <Link href={route} className="label text-xs font-semibold text-[var(--ht-blue)] hover:underline no-underline">
                      Read technical case →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* FAQs */}
      {faqs.length > 0 && (
        <section className="mt-16 pt-12 border-t border-line">
          <span className="label text-xs">Common Questions</span>
          <h2 className="mt-1 mb-6" style={{ fontSize: "var(--step-4)", fontWeight: 500 }}>
            Frequently Asked Questions
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {faqs.map((faq) => (
              <div key={faq.question} className="border border-line bg-[var(--surface)] p-5 sm:p-6">
                <h3 className="text-base font-medium text-[var(--text)]" style={{ fontFamily: "var(--font-display)" }}>
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Explore Adjacent Capabilities + Lagos Hub */}
      <section className="mt-16 pt-12 border-t border-line">
        <span className="label text-xs">Related Capabilities</span>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {otherServices.map((s) => (
            <Link
              key={s.slug}
              href={`/services/${s.slug}`}
              className="border border-line bg-[var(--surface)] px-4 py-3.5 hover:border-[var(--ht-blue)] transition-colors no-underline flex items-center justify-between"
            >
              <span className="font-mono text-xs font-medium text-[var(--text)]">{s.navTitle}</span>
              <span className="text-xs text-[var(--ht-blue)]">→</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Conversion CTA */}
      <section className="mt-16 border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 sm:p-10">
        <span className="label text-xs text-[var(--ht-blue)]">Start Scoping</span>
        <h2 className="mt-2" style={{ fontSize: "var(--step-4)", fontWeight: 500 }}>
          Need {title.toLowerCase()} engineered properly?
        </h2>
        <p className="mt-2 text-sm text-[var(--text-2)] max-w-2xl">
          Book a technical call or start a guided project brief directly with HafTech engineering leadership.
        </p>
        <ClosingBrief
          directEmail={process.env.CONTACT_TO_EMAIL || "haftechhq@gmail.com"}
          whatsappNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}
        />
      </section>
    </article>
  );
}
