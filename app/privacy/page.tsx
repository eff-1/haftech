import type { Metadata } from "next";
import Link from "next/link";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy & Consent Controls",
  description:
    "Privacy practices for HafTech Studio: aggregated telemetry without raw IP storage, optional consent-controlled GA4 analytics, and zero third-party data brokering.",
  path: "/privacy",
});

export default function PrivacyPage() {
  const directEmail = process.env.CONTACT_TO_EMAIL || "haftechhq@gmail.com";

  return (
    <article className="wrap section max-w-3xl">
      <SectionStrip n="01" name="Legal · Privacy Policy" />

      <h1 style={{ fontSize: "var(--step-5)", fontWeight: 500, lineHeight: 1.05 }}>
        Privacy & Data Transparency
      </h1>
      <p className="mt-3 label text-xs text-[var(--text-2)]">
        Last updated: December 2026 · Plain language summary
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-[var(--text)]">
        <section>
          <h2 className="label text-xs mb-2">1. Our Core Principle</h2>
          <p>
            HafTech operates with engineering minimalism. We collect only what is strictly necessary
            to respond to your project enquiries and understand aggregated site traffic. We never sell,
            broker, or share visitor records with third-party ad networks.
          </p>
        </section>

        <section>
          <h2 className="label text-xs mb-2">2. Aggregated Analytics &amp; Optional Consent</h2>
          <p>
            HafTech records anonymized first-party pageview telemetry using a rotating daily hash
            (we never store raw IP addresses). Optional third-party Google Analytics 4 measurement only
            loads if you explicitly accept analytics cookies via our consent notice, and you may
            withdraw consent or browse with Do-Not-Track enabled at any time.
          </p>
        </section>

        <section>
          <h2 className="label text-xs mb-2">3. Contact Form Submissions</h2>
          <p>
            When you submit a project enquiry via our contact form, the information you provide
            (your name, email address, and project description) is transmitted directly to our studio
            inbox over encrypted channels. We do not store enquiries in public databases. We use your
            contact details solely to communicate regarding your request.
          </p>
        </section>

        <section>
          <h2 className="label text-xs mb-2">4. Server Diagnostics & Security</h2>
          <p>
            Standard web hosting infrastructure (edge routing) processes HTTP headers and transient IP
            addresses to guard against denial-of-service abuse and enforce rate limits. These transient
            records are purged automatically.
          </p>
        </section>

        <section>
          <h2 className="label text-xs mb-2">5. Your Inquiries & Deletion</h2>
          <p>
            You may request a copy or deletion of any correspondence at any time by reaching out
            directly to{" "}
            <a href={`mailto:${directEmail}`} className="underline text-[var(--accent)]">
              {directEmail}
            </a>
            .
          </p>
        </section>

        <div className="pt-6 border-t border-line">
          <Link href="/" className="label text-xs text-[var(--accent)] hover:underline">
            ← Return to homepage
          </Link>
        </div>
      </div>
    </article>
  );
}

