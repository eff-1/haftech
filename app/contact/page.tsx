import type { Metadata } from "next";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { ContactForm } from "@/components/sections/ContactForm";
import { JsonLd, getBreadcrumbJsonLd, getContactPageJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, getSiteUrl } from "@/lib/seo";

const siteUrl = getSiteUrl();

export const metadata: Metadata = buildMetadata({
  title: "Contact & Book a Technical Discovery Call",
  description:
    "Start a software project, book a 15–45 min discovery call, or send technical scoping specifications to HafTech in Lagos, Nigeria.",
  path: "/contact",
});

export default function ContactPage() {
  const directEmail =
    (process.env.CONTACT_TO_EMAIL || "haftechhq@gmail.com")
      .split(",")[0]
      ?.trim() || "haftechhq@gmail.com";

  return (
    <div className="wrap section">
      <JsonLd data={getContactPageJsonLd(siteUrl)} />
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", url: siteUrl },
          { name: "Contact", url: `${siteUrl}/contact` },
        ])}
      />
      <SectionStrip n="01" name="Engagements · Contact" />

      <div className="grid gap-12 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5">
          <h1 style={{ fontSize: "var(--step-5)", fontWeight: 500, lineHeight: 1.05 }}>
            Have something worth building?
          </h1>
          <p className="mt-4 text-[var(--text-2)]" style={{ fontSize: "var(--step-1)" }}>
            We work with founders and technical leaders who need software engineered with craft,
            durability, and operational discipline.
          </p>

          <div className="mt-8 border-t border-line pt-6 space-y-6">
            <div>
              <p className="label text-xs mb-1">Direct Engineering Inbox</p>
              <a
                href={`mailto:${directEmail}`}
                className="text-base font-medium text-[var(--text)] hover:text-[var(--accent)] underline"
              >
                {directEmail}
              </a>
            </div>

            <div>
              <p className="label text-xs mb-1">Fast Connection</p>
              <a
                href={`https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348128653553").replace(/[^\d]/g, "")}?text=${encodeURIComponent("Hi HafTech, I'd like to discuss a software project with your team.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[var(--ht-blue)] pl-7 pr-8 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#25374d] transition-colors no-underline shadow-sm"
                style={{
                  color: "#f7f5f0",
                  clipPath: "polygon(0% 0%, 92% 0%, 100% 50%, 92% 100%, 0% 100%, 6% 50%)",
                }}
              >
                Send a text on WhatsApp ↗
              </a>
            </div>

            <div>
              <p className="label text-xs mb-1">Response Expectations</p>
              <p className="text-xs text-[var(--text-2)] leading-relaxed">
                Initial replies include technical review and clarification questions. We do not
                send automated sales decks or inflated estimates.
              </p>
            </div>

            <div>
              <p className="label text-xs mb-1">What to Include</p>
              <ul className="text-xs text-[var(--text-2)] space-y-1" style={{ paddingLeft: "1.1em" }}>
                <li>Summary of the problem or opportunity</li>
                <li>Known constraints (timeline, existing stack)</li>
                <li>Target milestone or deliverable format</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

