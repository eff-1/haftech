import type { Metadata } from "next";
import Link from "next/link";
import { SectionStrip } from "@/components/ui/SectionStrip";

export const metadata: Metadata = {
  title: "404 — Page Not Found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="wrap section max-w-3xl">
      <SectionStrip n="404" name="Route Not Found" />
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "var(--step-5)",
          fontWeight: 500,
          lineHeight: 1.08,
        }}
      >
        This page could not be found.
      </h1>
      <p className="mt-4 text-sm sm:text-base text-[var(--text-2)] leading-relaxed max-w-xl">
        The URL you requested may have moved or does not exist. Explore HafTech&apos;s engineering
        capabilities, client work, or insights below.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn text-xs font-mono uppercase tracking-wider" style={{ textDecoration: "none" }}>
          Back to Home →
        </Link>
        <Link href="/services" className="btn btn-secondary text-xs font-mono uppercase tracking-wider" style={{ textDecoration: "none" }}>
          Explore Services
        </Link>
        <Link href="/work" className="btn btn-secondary text-xs font-mono uppercase tracking-wider" style={{ textDecoration: "none" }}>
          View Work
        </Link>
        <Link href="/insights" className="btn btn-secondary text-xs font-mono uppercase tracking-wider" style={{ textDecoration: "none" }}>
          Insights
        </Link>
      </div>
    </section>
  );
}

