import type { Metadata } from "next";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { MethodologyScroll } from "@/components/sections/MethodologyScroll";
import { buildMetadata, getSiteUrl } from "@/lib/seo";
import { JsonLd, getBreadcrumbJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildMetadata({
  title: "Engineering Approach & Delivery Process",
  description:
    "Four inspectable software delivery stages at HafTech: Discover, Architect, Engineer, and Deliver — built for Nigerian and remote global teams.",
  path: "/approach",
});

export default function ApproachPage() {
  const siteUrl = getSiteUrl();

  return (
    <div className="wrap section">
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", url: siteUrl },
          { name: "Approach", url: `${siteUrl}/approach` },
        ])}
      />
      <SectionStrip n="01" name="Engineering Methodology" />

      <div className="max-w-3xl">
        <h1 style={{ fontSize: "var(--step-5)", fontWeight: 500 }}>
          How engagements are run.
        </h1>
        <p className="mt-4 text-[var(--text-2)]" style={{ fontSize: "var(--step-1)" }}>
          Four disciplined stages. No speculative build phases, no opaque progress reports. Each
          stage terminates in a concrete, inspectable artifact or running build.
        </p>
      </div>

      <MethodologyScroll />
    </div>
  );
}

