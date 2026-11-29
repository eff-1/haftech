"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { SectionStrip } from "@/components/ui/SectionStrip";

const PHILOSOPHY_PILLARS = [
  {
    id: "product",
    num: "01",
    badge: "01 // PRODUCT ARCHITECTURE",
    caption: "01 // FULL-STACK SPECIFICATION",
    title: "Product Engineering",
    text: "Software engineered from database schema to interface runtime, eliminating architectural fragility and hidden technical debt.",
  },
  {
    id: "systems",
    num: "02",
    badge: "02 // DISTRIBUTED BACKENDS",
    caption: "02 // EVENT QUEUE & PERSISTENCE",
    title: "Systems & Infrastructure",
    text: "Resilient API routing, reliable queue workers, and automated continuous deployment built for predictable throughput and low latency.",
  },
  {
    id: "experience",
    num: "03",
    badge: "03 // FRONTEND RUNTIMES",
    caption: "03 // SUB-SECOND CORE WEB VITALS",
    title: "Digital Experiences",
    text: "Accessible, responsive digital interfaces crafted with precision editorial typography, hardware-accelerated motion, and verifiable Core Web Vitals.",
  },
  {
    id: "automation",
    num: "04",
    badge: "04 // INTELLIGENT AUTOMATION",
    caption: "04 // AUTONOMOUS PIPELINES & HUMAN GATES",
    title: "Workflow & AI Systems",
    text: "Event-driven automation pipelines, reliable webhook orchestration, and human-verified AI workflows built to remove operational bottlenecks.",
  },
];

function PillarDiagram({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 320 210" className="w-full max-w-[300px] h-auto" fill="none">
        {/* Layer 1 Top UI */}
        <polygon
          points="160,22 276,68 160,114 44,68"
          stroke="var(--ht-blue)"
          strokeWidth="1.6"
          fill="var(--bg)"
        />
        <line x1="160" y1="22" x2="160" y2="114" stroke="var(--ht-blue)" strokeDasharray="2 3" opacity="0.55" />
        {/* Layer 2 Mid API / Logic */}
        <polygon
          points="160,62 276,108 160,154 44,108"
          stroke="var(--text-2)"
          strokeWidth="1.3"
          fill="var(--surface)"
          opacity="0.9"
        />
        {/* Layer 3 Bottom Database */}
        <polygon
          points="160,102 276,148 160,194 44,148"
          stroke="var(--line)"
          strokeWidth="1.6"
          fill="var(--bg)"
        />
        {/* Vertical coordinate connectors */}
        <line x1="44" y1="68" x2="44" y2="148" stroke="var(--ht-blue)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="276" y1="68" x2="276" y2="148" stroke="var(--ht-blue)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="160" y1="114" x2="160" y2="194" stroke="var(--ht-blue)" strokeWidth="1.6" />
        <circle cx="160" cy="114" r="3.5" fill="var(--ht-blue)" />
      </svg>
    );
  }

  if (index === 1) {
    return (
      <svg viewBox="0 0 320 210" className="w-full max-w-[300px] h-auto" fill="none">
        {/* Gateway Node */}
        <circle cx="52" cy="105" r="17" stroke="var(--ht-blue)" strokeWidth="1.6" fill="var(--bg)" />
        <text x="52" y="108" fill="var(--ht-blue)" fontSize="9" fontFamily="var(--font-mono)" textAnchor="middle">GW</text>
        {/* Routing Lines */}
        <path d="M69,105 C106,105 106,56 146,56" stroke="var(--ht-blue)" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M69,105 C106,105 106,154 146,154" stroke="var(--ht-blue)" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* Worker Nodes */}
        <rect x="146" y="40" width="66" height="32" rx="2" stroke="var(--text)" strokeWidth="1.2" fill="var(--surface)" />
        <text x="179" y="59" fill="var(--text)" fontSize="9" fontFamily="var(--font-mono)" textAnchor="middle">WORKER A</text>
        <rect x="146" y="138" width="66" height="32" rx="2" stroke="var(--text)" strokeWidth="1.2" fill="var(--surface)" />
        <text x="179" y="157" fill="var(--text)" fontSize="9" fontFamily="var(--font-mono)" textAnchor="middle">WORKER B</text>
        {/* Persistence Hub */}
        <path d="M212,56 C236,56 236,105 254,105" stroke="var(--line)" strokeWidth="1.6" />
        <path d="M212,154 C236,154 236,105 254,105" stroke="var(--line)" strokeWidth="1.6" />
        <circle cx="272" cy="105" r="20" stroke="var(--ht-blue)" strokeWidth="2" fill="var(--bg)" />
        <text x="272" y="108" fill="var(--ht-blue)" fontSize="8" fontFamily="var(--font-mono)" textAnchor="middle">DB/CACHE</text>
      </svg>
    );
  }

  if (index === 2) {
    return (
      <svg viewBox="0 0 320 210" className="w-full max-w-[300px] h-auto" fill="none">
        {/* Browser Slab Frame */}
        <rect x="34" y="24" width="252" height="162" rx="4" stroke="var(--ht-blue)" strokeWidth="1.6" fill="var(--surface)" />
        <line x1="34" y1="50" x2="286" y2="50" stroke="var(--line)" strokeWidth="1" />
        <circle cx="50" cy="37" r="3" fill="var(--ht-blue)" />
        <circle cx="62" cy="37" r="3" fill="var(--text-2)" opacity="0.6" />
        <circle cx="74" cy="37" r="3" fill="var(--line)" />
        {/* Tactile Wireframe Elements */}
        <rect x="50" y="66" width="88" height="10" rx="1" fill="var(--ht-blue)" opacity="0.85" />
        <rect x="50" y="84" width="132" height="6" rx="1" fill="var(--line)" />
        <rect x="50" y="96" width="106" height="6" rx="1" fill="var(--line)" />
        {/* 60fps Gauge Box */}
        <rect x="200" y="66" width="70" height="44" rx="2" stroke="var(--line)" fill="var(--bg)" />
        <text x="235" y="85" fill="var(--ht-blue)" fontSize="12" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">60fps</text>
        <text x="235" y="100" fill="var(--text-2)" fontSize="8" fontFamily="var(--font-mono)" textAnchor="middle">VITALS // AA</text>
        {/* Cursor Indicator */}
        <polygon points="140,122 149,142 156,135 166,144 170,140 160,131 168,127" fill="var(--ht-blue)" />
      </svg>
    );
  }

  // Slot 3: 04 // Intelligent Automation (Event Trigger -> AI Agent -> Human Gate -> Action)
  return (
    <svg viewBox="0 0 320 210" className="w-full max-w-[300px] h-auto" fill="none">
      {/* Trigger Node */}
      <rect x="24" y="86" width="56" height="38" rx="2" stroke="var(--text)" strokeWidth="1.2" fill="var(--surface)" />
      <text x="52" y="108" fill="var(--text)" fontSize="8" fontFamily="var(--font-mono)" textAnchor="middle">EVENT</text>

      {/* Connector 1 */}
      <line x1="80" y1="105" x2="112" y2="105" stroke="var(--ht-blue)" strokeWidth="1.5" strokeDasharray="3 3" />

      {/* AI Processing Diamond / Core */}
      <polygon points="154,56 196,105 154,154 112,105" stroke="var(--ht-blue)" strokeWidth="1.8" fill="var(--bg)" />
      <text x="154" y="102" fill="var(--ht-blue)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">AI</text>
      <text x="154" y="114" fill="var(--text-2)" fontSize="7" fontFamily="var(--font-mono)" textAnchor="middle">VERIFY</text>

      {/* Human Approval Gate Loop */}
      <path d="M154,56 L154,32 L252,32 L252,72" stroke="var(--text-2)" strokeWidth="1.1" strokeDasharray="3 3" />
      <rect x="176" y="21" width="58" height="20" rx="2" stroke="var(--line)" fill="var(--surface)" />
      <text x="205" y="34" fill="var(--text-2)" fontSize="7" fontFamily="var(--font-mono)" textAnchor="middle">HUMAN GATE</text>

      {/* Connector 2 */}
      <line x1="196" y1="105" x2="228" y2="105" stroke="var(--ht-blue)" strokeWidth="1.5" />

      {/* Dispatch Output */}
      <rect x="228" y="84" width="68" height="42" rx="2" stroke="var(--ht-blue)" strokeWidth="1.6" fill="var(--bg)" />
      <text x="262" y="102" fill="var(--ht-blue)" fontSize="8" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">DISPATCH</text>
      <text x="262" y="114" fill="var(--text-2)" fontSize="7" fontFamily="var(--font-mono)" textAnchor="middle">AUDIT LOG</text>
    </svg>
  );
}

export function Philosophy() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showDiagram, setShowDiagram] = useState(false);
  const showDiagramRef = useRef(false);
  const containerRef = useRef<HTMLElement | null>(null);
  const paraRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const handleScroll = () => {
      const section = containerRef.current;
      if (!section) return;
      const sRect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const isDesktop = window.innerWidth >= 1024;

      // Reversible threshold with hysteresis tied to Pillar 01 so the user
      // has plenty of scroll dwell time to read the intro before it transitions,
      // and scrolling back up cleanly brings the intro headline back.
      const firstPillar = paraRefs.current[0];
      if (firstPillar) {
        const firstTop = firstPillar.getBoundingClientRect().top;
        const enterThreshold = isDesktop ? vh * 0.48 : vh * 0.62;
        const exitThreshold = isDesktop ? vh * 0.56 : vh * 0.7;

        if (!showDiagramRef.current && firstTop < enterThreshold) {
          showDiagramRef.current = true;
          setShowDiagram(true);
        } else if (showDiagramRef.current && firstTop > exitThreshold) {
          showDiagramRef.current = false;
          setShowDiagram(false);
        }
      }

      if (sRect.bottom < 0 || sRect.top > vh) return;

      const vCenter = isDesktop ? vh * 0.5 : vh * 0.62;
      let minDistance = Infinity;
      let closestIdx = 0;

      paraRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const elCenter = rect.top + rect.height * 0.5;
        const dist = Math.abs(elCenter - vCenter);

        if (dist < minDistance) {
          minDistance = dist;
          closestIdx = idx;
        }

        const factor = Math.min(1, dist / (vh * 0.45));
        const opacity = 1 - factor * 0.55;
        const scale = 1 - factor * 0.02;

        el.style.opacity = `${opacity}`;
        el.style.transform = `scale(${scale})`;
      });

      setActiveIndex(closestIdx);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(handleScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    handleScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  return (
    <section
      ref={containerRef}
      className="relative border-b border-line bg-[var(--bg)] py-16 sm:py-24"
      aria-labelledby="philosophy-heading"
    >
      <div className="wrap relative z-10 w-full">
        <SectionStrip n="01" name="Studio · Philosophy" />

        <div className="mt-6 lg:mt-4 grid gap-8 lg:grid-cols-12 lg:gap-16 items-start">
          {/* LEFT COLUMN (Desktop) / TOP STICKY STAGE (Mobile):
              Shows the Intro Headline with generous reading runway, then smoothly
              swaps to the centered dynamic 4-pillar diagram — and reverses on scroll up */}
          <div className="lg:col-span-6 sticky top-14 lg:top-0 lg:h-[92vh] z-20 flex items-center justify-center bg-[var(--bg)]/95 backdrop-blur-xs lg:bg-transparent lg:backdrop-blur-none py-3 lg:py-0">
            <div className="relative w-full min-h-[215px] sm:min-h-[260px] lg:min-h-[420px] flex items-center justify-center">
              {/* Intro Headline — visible until Pillar 01 enters reading zone; returns on scroll up */}
              <div
                className={
                  reducedMotion
                    ? "w-full mb-6"
                    : "absolute inset-0 flex flex-col justify-center"
                }
                style={
                  reducedMotion
                    ? undefined
                    : {
                        opacity: showDiagram ? 0 : 1,
                        transform: showDiagram ? "translateY(-20px)" : "translateY(0)",
                        transition:
                          "opacity 500ms cubic-bezier(0.22, 1, 0.36, 1), transform 540ms cubic-bezier(0.22, 1, 0.36, 1)",
                        pointerEvents: showDiagram ? "none" : "auto",
                      }
                }
                aria-hidden={!reducedMotion && showDiagram}
              >
                <h2
                  id="philosophy-heading"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(1.75rem, 1.35rem + 2.4vw, 3.6rem)",
                    fontWeight: 600,
                    lineHeight: 1.08,
                    letterSpacing: "-0.02em",
                    color: "var(--text)",
                    maxWidth: "16ch",
                  }}
                >
                  We don&apos;t just build interfaces. We engineer the systems behind them.
                </h2>
                <p className="mt-4 sm:mt-5 font-mono text-[11px] sm:text-xs uppercase tracking-widest text-[var(--text-2)]">
                  Scroll to inspect our 4 engineering pillars ↓
                </p>
              </div>

              {/* Dynamic Architectural Diagram Stage — centered mid-left on desktop, sticky top on mobile */}
              <div
                className="w-full"
                style={
                  reducedMotion
                    ? undefined
                    : {
                        opacity: showDiagram ? 1 : 0,
                        transform: showDiagram
                          ? "scale(1) translateY(0)"
                          : "scale(0.96) translateY(18px)",
                        transition:
                          "opacity 500ms cubic-bezier(0.22, 1, 0.36, 1), transform 540ms cubic-bezier(0.22, 1, 0.36, 1)",
                        pointerEvents: showDiagram ? "auto" : "none",
                      }
                }
                aria-hidden={!reducedMotion && !showDiagram}
              >
                <div className="relative h-60 sm:h-72 lg:h-[380px] w-full border border-line bg-surface/90 p-5 sm:p-6 shadow-xs overflow-hidden flex items-center justify-center">
                  {/* Subtle Corner Registration Marks */}
                  <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--ht-blue)]" />
                  <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[var(--ht-blue)]" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[var(--ht-blue)]" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[var(--ht-blue)]" />

                  {/* Drafting grid background */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-25"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)",
                      backgroundSize: "24px 24px",
                    }}
                    aria-hidden="true"
                  />

                  {/* Top-left live step counter */}
                  <div className="absolute top-3.5 left-4 right-4 z-20 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-[var(--text-2)]">
                    <span style={{ color: "var(--ht-blue)", fontWeight: 600 }}>
                      {PHILOSOPHY_PILLARS[activeIndex]?.num} / 04
                    </span>
                    <span>{PHILOSOPHY_PILLARS[activeIndex]?.title}</span>
                  </div>

                  {/* 4 Crossfading Dynamic Architectural SVGs */}
                  {PHILOSOPHY_PILLARS.map((pillar, idx) => {
                    const isCurrent = idx === activeIndex || (reducedMotion && idx === 0);
                    return (
                      <div
                        key={pillar.id}
                        className="absolute inset-0 flex flex-col items-center justify-center px-6 pt-6 transition-all duration-350 pointer-events-none"
                        style={{
                          opacity: isCurrent ? 1 : 0,
                          transform: isCurrent ? "scale(1) translateY(0)" : "scale(0.95) translateY(8px)",
                        }}
                        aria-hidden={!isCurrent}
                      >
                        <PillarDiagram index={idx} />
                        <span className="font-mono text-[10px] tracking-widest text-[var(--ht-blue)] uppercase mt-3">
                          {pillar.caption}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: 4 Pillars with generous top reading runway before Pillar 01 */}
          <div className="lg:col-span-5 lg:col-start-8 space-y-24 sm:space-y-32 lg:space-y-48 pt-[34svh] sm:pt-[40svh] lg:pt-[62vh] pb-12 lg:pb-[22vh]">
            {PHILOSOPHY_PILLARS.map((p, idx) => (
              <div
                key={p.id}
                ref={(el) => {
                  paraRefs.current[idx] = el;
                }}
                className="transition-all duration-300 ease-out will-change-transform"
                style={{
                  opacity: 1,
                  transform: "scale(1)",
                }}
              >
                <span className="font-mono text-xs text-[var(--ht-blue)] tracking-wider uppercase block mb-3 font-semibold">
                  {p.badge}
                </span>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "var(--step-3)",
                    fontWeight: 600,
                    lineHeight: 1.15,
                    color: "var(--text)",
                    marginBottom: "0.75rem",
                  }}
                >
                  {p.title}
                </h3>
                <p
                  className="text-base sm:text-lg leading-relaxed text-[var(--text)] font-sans"
                  style={{ maxWidth: "36ch" }}
                >
                  {p.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
