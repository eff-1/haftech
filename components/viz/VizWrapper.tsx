"use client";
import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { layersCaption } from "@/content/copy";

// 8 Verified Architectural Tiers matching V2 Spec
const FALLBACK_LAYERS = [
  { num: "01", name: "User Interface", role: "Presentation & Client State" },
  { num: "02", name: "CDN / Edge", role: "Global Anycast & Static Delivery" },
  { num: "03", name: "Routing & Gateway", role: "Reverse Proxy & Rate Defense" },
  { num: "04", name: "Identity & RBAC", role: "Session Lifecycle & Access Control" },
  { num: "05", name: "Domain Logic", role: "Business Rules & Workflows" },
  { num: "06", name: "Asynchronous Workers", role: "Background Processing & Retries" },
  { num: "07", name: "Database & Cache", role: "ACID Persistence & Integrity" },
  { num: "08", name: "External Integrations", role: "Third-Party APIs & Webhooks" },
];

function StaticFallback() {
  return (
    <div className="relative border border-line bg-[var(--surface)] p-5 sm:p-6 lg:p-8 text-[var(--text)] shadow-xs">
      <div className="border-b border-line pb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--ht-blue)] font-semibold">
            Interactive System Model
          </span>
          <p className="text-sm text-[var(--text-2)] mt-1">
            Loading architectural runtime explorer...
          </p>
        </div>
        <span className="font-mono text-xs text-[var(--ht-ivory)] bg-[var(--ht-blue)] px-3.5 py-2">
          ▶ Trace a request
        </span>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-2">
          {FALLBACK_LAYERS.map((l) => (
            <div
              key={l.name}
              className="flex items-center justify-between border border-line bg-[var(--bg)]/60 px-4 py-2.5"
            >
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--text)] font-medium">
                <span className="text-[var(--ht-blue)] mr-2">{l.num}</span>
                {l.name}
              </span>
              <span className="hidden sm:inline font-mono text-[11px] uppercase text-[var(--text-2)]">
                {l.role}
              </span>
            </div>
          ))}
        </div>
        <div className="lg:col-span-5 border border-line bg-[var(--bg)]/60 p-5">
          <span className="font-mono text-xs text-[var(--ht-blue)] uppercase font-semibold">
            Tier 01 · Presentation & Client State
          </span>
          <h3 className="font-display text-xl text-[var(--text)] mt-2">User Interface</h3>
          <p className="text-sm text-[var(--text-2)] mt-3">
            Semantic HTML, accessible ARIA patterns, and client state orchestration.
          </p>
        </div>
      </div>
      <p className="font-mono mt-6 text-xs text-[var(--text-2)]">{layersCaption}</p>
    </div>
  );
}

const DynamicExplorer = dynamic(
  () =>
    import("@/components/viz/ArchitectureExplorer").then((mod) => mod.ArchitectureExplorer),
  {
    ssr: false,
    loading: () => <StaticFallback />,
  }
);

export function VizWrapper() {
  const [shouldLoad, setShouldLoad] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Load when within ~1 viewport of section
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef}>
      {shouldLoad ? <DynamicExplorer /> : <StaticFallback />}
    </div>
  );
}
