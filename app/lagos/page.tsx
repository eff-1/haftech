import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getProjectsAsync } from "@/lib/content";
import { resolveProjectImage } from "@/lib/projectImages";
import { buildMetadata, getSiteUrl } from "@/lib/seo";
import { SERVICE_LANDINGS } from "@/content/services-catalog";
import { JsonLd, getBreadcrumbJsonLd, getFaqJsonLd } from "@/components/seo/JsonLd";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { StatusTag } from "@/components/ui/StatusTag";
import { ClosingBrief } from "@/components/sections/ClosingBrief";

export const metadata: Metadata = buildMetadata({
  title: "Software & Web Development Company in Lagos, Nigeria",
  description:
    "HafTech is a software development company in Lagos, Nigeria building custom software, web applications, SaaS platforms, Paystack/Flutterwave systems, and WhatsApp automation.",
  path: "/lagos",
  keywords: [
    "software development company in Lagos",
    "software development company in Nigeria",
    "web development company in Nigeria",
    "website development in Lagos",
    "software developers in Lagos",
    "HafTech Nigeria",
  ],
});

const LAGOS_FAQS = [
  {
    question: "How do businesses in Lagos start a software project with HafTech?",
    answer:
      "Every engagement begins with a Discover session (either via technical call or project brief) to define business goals, local integrations (such as Paystack, Flutterwave, or WhatsApp ordering), timeline, and scope before any build begins.",
  },
  {
    question: "Do you build mobile-friendly systems optimized for Nigerian data speeds?",
    answer:
      "Yes. All interfaces prioritize lightweight bundles, next-gen WebP media, server-rendered routes, and reliable retry/webhook handling so customers across Nigerian mobile networks experience fast load times and reliable checkouts.",
  },
  {
    question: "Can HafTech collaborate with international partners alongside Nigerian operations?",
    answer:
      "Yes. Operating from Nigeria (WAT / UTC+1) puts HafTech in the same daytime working window as European teams (like Kranich Immobilien in Germany) while collaborating asynchronously with North American founders.",
  },
];

export default async function LagosPage() {
  const siteUrl = getSiteUrl();
  const projects = await getProjectsAsync();
  const nigerianCases = projects.filter((p) =>
    ["deen-drip", "blessing-poultries", "raws-apparel", "realtyintel", "wahalacheck"].includes(p.slug)
  );
  const faqLd = getFaqJsonLd(LAGOS_FAQS);

  return (
    <article className="wrap section">
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", url: siteUrl },
          { name: "Nigeria & Lagos Studio", url: `${siteUrl}/lagos` },
        ])}
      />
      {faqLd && <JsonLd data={faqLd} />}

      <Breadcrumbs items={[{ label: "Nigeria & Lagos Studio" }]} />
      <SectionStrip n="01" name="Lagos · Nigeria · Global Remote" />

      <header className="max-w-3xl">
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--ht-blue)]">
          Software Engineering Studio in Nigeria (WAT / UTC+1)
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
          Software &amp; web development engineered for Lagos, Nigeria and remote global teams.
        </h1>
        <p className="mt-5 text-[var(--text-2)] leading-relaxed" style={{ fontSize: "var(--step-1)" }}>
          Led by Faruq Ariyo, HafTech partners with Nigerian founders, real-estate agencies, commerce brands,
          and international companies to engineer reliable software systems — from custom internal tools and
          SaaS applications to Paystack/Flutterwave storefronts and WhatsApp automation workflows.
        </p>
      </header>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        <div className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6">
          <p className="label text-xs text-[var(--ht-blue)]">Local Infrastructure Context</p>
          <h2 className="mt-2 text-lg font-medium" style={{ fontFamily: "var(--font-display)" }}>
            Nigerian Payments &amp; Commerce
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
            Production architecture for Paystack, Flutterwave, Cloudinary CDN media compression, and direct prefilled WhatsApp checkout inquiries.
          </p>
        </div>

        <div className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6">
          <p className="label text-xs text-[var(--ht-blue)]">Network Resilience</p>
          <h2 className="mt-2 text-lg font-medium" style={{ fontFamily: "var(--font-display)" }}>
            Built for Mobile Bandwidth
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
            Clean Next.js server rendering, optimized WebP assets, and idempotent API boundaries designed to stay responsive even on fluctuating mobile connections.
          </p>
        </div>

        <div className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6">
          <p className="label text-xs text-[var(--ht-blue)]">Remote Execution</p>
          <h2 className="mt-2 text-lg font-medium" style={{ fontFamily: "var(--font-display)" }}>
            WAT / European Timezone Sync
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
            Direct async documentation, inspectable staging previews every stage, and seamless remote collaboration across Nigeria, UK, Europe, and North America.
          </p>
        </div>
      </div>

      {/* Nigerian Sector Builds */}
      <section className="mt-16 pt-12 border-t border-line">
        <span className="label text-xs">Local Market Delivery</span>
        <h2 className="mt-1 mb-8" style={{ fontSize: "var(--step-4)", fontWeight: 500 }}>
          Nigerian Systems &amp; Commercial Deployments
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {nigerianCases.map((p) => {
            const img = resolveProjectImage(p);
            const route = p.type === "work" ? `/work/${p.slug}` : `/projects/${p.slug}`;
            return (
              <article
                key={p.slug}
                className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col justify-between"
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
                  <div className="flex items-center justify-between gap-2 mb-2">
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
                <div className="mt-5 pt-3 border-t border-line">
                  <Link href={route} className="label text-xs font-semibold text-[var(--ht-blue)] hover:underline no-underline">
                    View project breakdown →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Core Services Links */}
      <section className="mt-16 pt-12 border-t border-line">
        <span className="label text-xs">Dedicated Service Practice</span>
        <h2 className="mt-1 mb-6" style={{ fontSize: "var(--step-4)", fontWeight: 500 }}>
          Explore Specialized Engineering Services
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_LANDINGS.map((s) => (
            <Link
              key={s.slug}
              href={`/services/${s.slug}`}
              className="border border-line bg-[var(--surface)] p-4 hover:border-[var(--ht-blue)] transition-colors no-underline"
            >
              <p className="font-mono text-xs font-semibold text-[var(--ht-blue)]">{s.navTitle}</p>
              <p className="mt-1.5 text-xs text-[var(--text-2)] line-clamp-2">{s.headline}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="mt-16 pt-12 border-t border-line">
        <span className="label text-xs">Frequently Asked Questions</span>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {LAGOS_FAQS.map((faq) => (
            <div key={faq.question} className="border border-line bg-[var(--surface)] p-5">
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

      {/* Direct Booking CTA */}
      <section className="mt-16 border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 sm:p-10">
        <span className="label text-xs text-[var(--ht-blue)]">Start a Conversation</span>
        <h2 className="mt-2" style={{ fontSize: "var(--step-4)", fontWeight: 500 }}>
          Planning software in Lagos or building a remote product?
        </h2>
        <p className="mt-2 text-sm text-[var(--text-2)] max-w-2xl">
          Book a discovery session or submit a brief directly.
        </p>
        <ClosingBrief
          directEmail={process.env.CONTACT_TO_EMAIL || "haftechhq@gmail.com"}
          whatsappNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}
        />
      </section>
    </article>
  );
}
