"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";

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
  // 01 // FULL-STACK PRODUCT ENGINEERING: Animated UI -> Typed API -> Database Persistence Roundtrip
  if (index === 0) {
    return (
      <svg viewBox="0 0 360 225" className="w-full max-w-[330px] h-auto" fill="none">
        <defs>
          <linearGradient id="phil-grad-1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--ht-blue)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--ht-blue-hl)" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {/* Top Tier: Interface Runtime (Browser DOM) */}
        <polygon points="180,18 308,60 180,102 52,60" fill="url(#phil-grad-1)" stroke="var(--ht-blue)" strokeWidth="1.5" />
        <polygon points="180,26 286,60 180,94 74,60" fill="var(--surface)" fillOpacity="0.82" stroke="var(--ht-blue-hl)" strokeWidth="0.9" strokeDasharray="3 3" />
        <text x="180" y="55" fill="var(--ht-blue)" fontSize="8.5" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">UI RUNTIME</text>
        <text x="180" y="67" fill="var(--text-2)" fontSize="7" fontFamily="var(--font-mono)" textAnchor="middle">CLIENT STATE · SSR</text>

        {/* Middle Tier: Domain API & Contract */}
        <polygon points="180,68 308,110 180,152 52,110" fill="var(--surface)" fillOpacity="0.92" stroke="var(--text-2)" strokeWidth="1.2" />
        <text x="180" y="106" fill="var(--text)" fontSize="8.5" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">API &amp; SCHEMA</text>
        <text x="180" y="118" fill="var(--ht-blue)" fontSize="7" fontFamily="var(--font-mono)" textAnchor="middle">ZOD VALIDATED</text>

        {/* Bottom Tier: Relational Database */}
        <polygon points="180,118 308,160 180,202 52,160" fill="url(#phil-grad-1)" stroke="var(--ht-blue)" strokeWidth="1.5" />
        {/* 3 Database Table Bars pulsing smoothly */}
        <rect x="136" y="152" width="24" height="7" rx="1" fill="var(--ht-blue)" opacity="0.28">
          <animate attributeName="opacity" values="0.25;0.85;0.25" dur="2.2s" repeatCount="indefinite" begin="0s" />
        </rect>
        <rect x="168" y="152" width="24" height="7" rx="1" fill="var(--ht-blue)" opacity="0.28">
          <animate attributeName="opacity" values="0.25;0.85;0.25" dur="2.2s" repeatCount="indefinite" begin="0.4s" />
        </rect>
        <rect x="200" y="152" width="24" height="7" rx="1" fill="var(--ht-blue)" opacity="0.28">
          <animate attributeName="opacity" values="0.25;0.85;0.25" dur="2.2s" repeatCount="indefinite" begin="0.8s" />
        </rect>
        <text x="180" y="175" fill="var(--ht-blue)" fontSize="8" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">ACID POSTGRES</text>

        {/* Vertical Architecture Guide Rails */}
        <line x1="52" y1="60" x2="52" y2="160" stroke="var(--ht-blue-hl)" strokeWidth="1" strokeDasharray="3 4" className="diagram-dash-slow" />
        <line x1="308" y1="60" x2="308" y2="160" stroke="var(--ht-blue-hl)" strokeWidth="1" strokeDasharray="3 4" className="diagram-dash-slow" />

        {/* Central Request Down & Verified Response Up Buses */}
        <line x1="164" y1="74" x2="164" y2="148" stroke="var(--ht-blue)" strokeWidth="1.4" strokeDasharray="4 3" className="diagram-dash-flow" />
        <line x1="196" y1="148" x2="196" y2="74" stroke="var(--ht-blue-hl)" strokeWidth="1.4" strokeDasharray="4 3" />

        {/* Traveling Request Packet (UI -> API -> DB) */}
        <circle r="4" fill="var(--ht-blue)">
          <animateMotion dur="2.2s" repeatCount="indefinite" path="M164,74 L164,148" />
        </circle>
        {/* Traveling Verified Response Packet (DB -> API -> UI) */}
        <circle r="3.5" fill="var(--ht-blue-hl)">
          <animateMotion dur="2.2s" begin="1.1s" repeatCount="indefinite" path="M196,148 L196,74" />
        </circle>
      </svg>
    );
  }

  // 02 // DISTRIBUTED BACKENDS: Live Multi-Worker Queue Dispatch + Cache Sync
  if (index === 1) {
    return (
      <svg viewBox="0 0 360 225" className="w-full max-w-[330px] h-auto" fill="none">
        {/* Animated Traffic Curves */}
        <path d="M68,112 C112,112 112,56 154,56" stroke="var(--ht-blue)" strokeWidth="1.6" strokeDasharray="5 4" className="diagram-dash-flow" />
        <path d="M68,112 C112,112 112,168 154,168" stroke="var(--ht-blue-hl)" strokeWidth="1.6" strokeDasharray="5 4" className="diagram-dash-flow" />
        <path d="M234,56 C264,56 266,112 290,112" stroke="var(--ht-blue)" strokeWidth="1.4" strokeDasharray="4 4" className="diagram-dash-flow" />
        <path d="M234,168 C264,168 266,112 290,112" stroke="var(--ht-blue-hl)" strokeWidth="1.4" strokeDasharray="4 4" className="diagram-dash-flow" />

        {/* Gateway Node with Expanding Pulse Ring */}
        <circle cx="48" cy="112" r="22" stroke="var(--ht-blue)" strokeWidth="1" opacity="0.25">
          <animate attributeName="r" values="20;29;20" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.35;0;0.35" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <circle cx="48" cy="112" r="20" stroke="var(--ht-blue)" strokeWidth="1.6" fill="var(--surface)" />
        <text x="48" y="110" fill="var(--ht-blue)" fontSize="8.5" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">API</text>
        <text x="48" y="121" fill="var(--text-2)" fontSize="6.5" fontFamily="var(--font-mono)" textAnchor="middle">GW</text>

        {/* Worker A + Live Activity Bar */}
        <rect x="154" y="34" width="80" height="44" rx="3" stroke="var(--ht-blue)" strokeWidth="1.3" fill="var(--surface)" />
        <text x="194" y="52" fill="var(--text)" fontSize="8.5" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">QUEUE W1</text>
        <rect x="166" y="61" width="56" height="4" rx="2" fill="var(--line)" />
        <rect x="166" y="61" width="20" height="4" rx="2" fill="var(--ht-blue)">
          <animate attributeName="width" values="12;56;12" dur="1.8s" repeatCount="indefinite" />
        </rect>

        {/* Worker B + Live Activity Bar */}
        <rect x="154" y="146" width="80" height="44" rx="3" stroke="var(--text-2)" strokeWidth="1.2" fill="var(--surface)" />
        <text x="194" y="164" fill="var(--text)" fontSize="8.5" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">WORKER W2</text>
        <rect x="166" y="173" width="56" height="4" rx="2" fill="var(--line)" />
        <rect x="166" y="173" width="20" height="4" rx="2" fill="var(--ht-blue-hl)">
          <animate attributeName="width" values="18;56;18" dur="2.1s" begin="0.5s" repeatCount="indefinite" />
        </rect>

        {/* Redis / Cache + DB Cluster */}
        <rect x="290" y="84" width="52" height="56" rx="4" stroke="var(--ht-blue)" strokeWidth="1.7" fill="var(--surface)" />
        <ellipse cx="316" cy="99" rx="16" ry="5" stroke="var(--ht-blue)" strokeWidth="1.2" fill="var(--bg)" />
        <path d="M300,99 v16 c0,3 7,5 16,5 s16,-2 16,-5 v-16" stroke="var(--ht-blue)" strokeWidth="1.2" />
        <text x="316" y="132" fill="var(--ht-blue)" fontSize="7" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">CLUSTER</text>

        {/* Traveling Packets Along Both Pipes */}
        <circle r="3.8" fill="var(--ht-blue)">
          <animateMotion dur="2s" repeatCount="indefinite" path="M68,112 C112,112 112,56 154,56 L234,56 C264,56 266,112 290,112" />
        </circle>
        <circle r="3.8" fill="var(--ht-blue-hl)">
          <animateMotion dur="2.3s" begin="0.8s" repeatCount="indefinite" path="M68,112 C112,112 112,168 154,168 L234,168 C264,168 266,112 290,112" />
        </circle>
      </svg>
    );
  }

  // 03 // DIGITAL EXPERIENCES: Interactive 60fps Viewport, Animated Cursor Click & Live Vitals Waveform
  if (index === 2) {
    return (
      <svg viewBox="0 0 360 225" className="w-full max-w-[330px] h-auto" fill="none">
        {/* Browser Frame */}
        <rect x="26" y="20" width="308" height="184" rx="6" stroke="var(--ht-blue)" strokeWidth="1.6" fill="var(--surface)" />
        <line x1="26" y1="44" x2="334" y2="44" stroke="var(--line)" strokeWidth="1" />
        <circle cx="44" cy="32" r="3" fill="var(--ht-blue)" />
        <circle cx="56" cy="32" r="3" fill="var(--ht-blue-hl)" opacity="0.7" />
        <circle cx="68" cy="32" r="3" fill="var(--line)" />
        <text x="318" y="35" fill="var(--text-2)" fontSize="7" fontFamily="var(--font-mono)" textAnchor="end">LCP 0.4s · CLS 0.00</text>

        {/* Animated Responsive UI Blocks */}
        <rect x="44" y="60" width="120" height="10" rx="2" fill="var(--ht-blue)" opacity="0.88" />
        <rect x="44" y="78" width="150" height="6" rx="1.5" fill="var(--line)" />
        <rect x="44" y="90" width="118" height="6" rx="1.5" fill="var(--line)" />

        {/* Interactive Target CTA Button */}
        <rect x="44" y="110" width="76" height="24" rx="3" fill="var(--ht-blue)" fillOpacity="0.14" stroke="var(--ht-blue)" strokeWidth="1.2">
          <animate attributeName="fill-opacity" values="0.12;0.32;0.12" dur="2.6s" repeatCount="indefinite" />
        </rect>
        <text x="82" y="125" fill="var(--ht-blue)" fontSize="7.5" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">LAUNCH ↗</text>

        {/* Click Ripple at CTA */}
        <circle cx="90" cy="124" r="4" stroke="var(--ht-blue)" strokeWidth="1.2" opacity="0">
          <animate attributeName="r" values="3;16" dur="2.6s" begin="1.1s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.7;0" dur="2.6s" begin="1.1s" repeatCount="indefinite" />
        </circle>

        {/* Right Telemetry Card + Live 60fps Frame Wave */}
        <rect x="212" y="58" width="104" height="82" rx="4" stroke="var(--line)" fill="var(--bg)" />
        <text x="264" y="76" fill="var(--ht-blue)" fontSize="13" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">60 / 120Hz</text>
        <text x="264" y="89" fill="var(--text-2)" fontSize="7" fontFamily="var(--font-mono)" textAnchor="middle">HARDWARE MOTION</text>
        <path
          d="M222,118 Q232,102 242,118 T262,118 T282,118 T304,118"
          stroke="var(--ht-blue)"
          strokeWidth="1.6"
          strokeDasharray="6 3"
          className="diagram-dash-flow"
        />

        {/* Bottom Progress Rail inside Browser */}
        <rect x="44" y="164" width="272" height="5" rx="2.5" fill="var(--line)" />
        <rect x="44" y="164" width="90" height="5" rx="2.5" fill="var(--ht-blue)">
          <animate attributeName="width" values="60;272;60" dur="3.4s" repeatCount="indefinite" />
        </rect>

        {/* Animated Gliding Cursor */}
        <g>
          <polygon points="0,0 7,18 12,12 20,19 23,16 15,9 21,6" fill="var(--ht-blue)" stroke="var(--surface)" strokeWidth="1" />
          <animateMotion dur="2.6s" repeatCount="indefinite" path="M168,154 Q130,136 90,122 Q130,136 168,154" />
        </g>
      </svg>
    );
  }

  // Slot 3: 04 // WORKFLOW & AI SYSTEMS: Webhook -> AI Reasoning Ring -> Human Gate -> Synchronized Outputs
  return (
    <svg viewBox="0 0 360 225" className="w-full max-w-[330px] h-auto" fill="none">
      {/* Connectors with continuous flow */}
      <line x1="76" y1="120" x2="128" y2="120" stroke="var(--ht-blue)" strokeWidth="1.5" strokeDasharray="4 3" className="diagram-dash-flow" />
      <path d="M164,86 L164,38 L296,38 L296,100" stroke="var(--ht-blue-hl)" strokeWidth="1.3" strokeDasharray="4 3" className="diagram-dash-flow" />
      <line x1="202" y1="120" x2="254" y2="120" stroke="var(--ht-blue)" strokeWidth="1.5" strokeDasharray="4 3" className="diagram-dash-flow" />
      <path d="M202,120 C228,120 228,175 254,175" stroke="var(--ht-blue-hl)" strokeWidth="1.3" strokeDasharray="4 3" className="diagram-dash-flow" />

      {/* Event Source Node */}
      <rect x="20" y="98" width="56" height="44" rx="3" stroke="var(--text)" strokeWidth="1.2" fill="var(--surface)" />
      <text x="48" y="117" fill="var(--ht-blue)" fontSize="8" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">EVENT</text>
      <text x="48" y="129" fill="var(--text-2)" fontSize="6.5" fontFamily="var(--font-mono)" textAnchor="middle">WEBHOOK</text>

      {/* AI Core with Rotating Dashed Orbit Ring */}
      <circle cx="164" cy="120" r="37" stroke="var(--ht-blue-hl)" strokeWidth="1.1" strokeDasharray="5 5">
        <animateTransform attributeName="transform" type="rotate" from="0 164 120" to="360 164 120" dur="10s" repeatCount="indefinite" />
      </circle>
      <polygon points="164,86 198,120 164,154 130,120" stroke="var(--ht-blue)" strokeWidth="1.7" fill="var(--surface)" />
      <text x="164" y="117" fill="var(--ht-blue)" fontSize="9.5" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">AI</text>
      <text x="164" y="129" fill="var(--text-2)" fontSize="6.8" fontFamily="var(--font-mono)" textAnchor="middle">AGENT</text>

      {/* Human Verification Gate */}
      <rect x="176" y="24" width="76" height="26" rx="3" stroke="var(--ht-blue)" strokeWidth="1.3" fill="var(--surface)" />
      <text x="214" y="40" fill="var(--ht-blue)" fontSize="7.2" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">HUMAN GATE ✓</text>

      {/* Output 1: Dispatch */}
      <rect x="254" y="100" width="84" height="38" rx="3" stroke="var(--ht-blue)" strokeWidth="1.5" fill="var(--surface)" />
      <text x="296" y="117" fill="var(--ht-blue)" fontSize="8" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">DISPATCH</text>
      <text x="296" y="129" fill="var(--text-2)" fontSize="6.5" fontFamily="var(--font-mono)" textAnchor="middle">AUTOMATED</text>

      {/* Output 2: Immutable Audit Log */}
      <rect x="254" y="156" width="84" height="38" rx="3" stroke="var(--line)" strokeWidth="1.3" fill="var(--surface)" />
      <text x="296" y="173" fill="var(--text)" fontSize="8" fontFamily="var(--font-mono)" fontWeight="bold" textAnchor="middle">AUDIT LOG</text>
      <text x="296" y="185" fill="var(--text-2)" fontSize="6.5" fontFamily="var(--font-mono)" textAnchor="middle">VERIFIED</text>

      {/* Traveling Signal Through AI -> Human Gate -> Dispatch */}
      <circle r="3.8" fill="var(--ht-blue)">
        <animateMotion dur="2.8s" repeatCount="indefinite" path="M76,120 L164,120 L164,38 L296,38 L296,100" />
      </circle>
      <circle r="3.2" fill="var(--ht-blue-hl)">
        <animateMotion dur="2.2s" begin="1.1s" repeatCount="indefinite" path="M202,120 C228,120 228,175 254,175" />
      </circle>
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

      // If the user has scrolled above the section, always reset so the headline is ready cleanly
      if (sRect.top > vh * 0.45) {
        if (showDiagramRef.current) {
          showDiagramRef.current = false;
          setShowDiagram(false);
        }
        return;
      }

      // Reversible threshold with hysteresis tied to Pillar 01 so the user
      // has plenty of scroll dwell time to read the intro before it transitions,
      // and scrolling back up cleanly brings the intro headline back.
      const firstPillar = paraRefs.current[0];
      if (firstPillar) {
        const firstTop = firstPillar.getBoundingClientRect().top;
        const enterThreshold = isDesktop ? vh * 0.44 : vh * 0.56;
        const exitThreshold = isDesktop ? vh * 0.52 : vh * 0.64;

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
      className="relative border-b border-line bg-[var(--bg)]/85 py-16 sm:py-24 overflow-x-clip"
      aria-labelledby="philosophy-heading"
    >
      {/* Bounded Organic Amoeba Shapes — strictly clipped inside section borders */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 600 600"
          className="ambient-curve-drift absolute -right-16 top-16 w-[250px] sm:w-[400px] h-auto opacity-[0.085]"
          fill="none"
        >
          <path
            d="M440,32 C542,78 588,214 552,332 C516,450 384,548 258,524 C146,502 64,412 88,296 C112,182 192,164 268,94 C332,34 374,-2 440,32 Z"
            fill="var(--ht-blue)"
          />
          <path
            d="M360,82 C464,122 508,248 470,356 C432,464 316,526 212,492 C118,460 72,354 114,254 C150,170 256,42 360,82 Z"
            stroke="var(--ht-blue-hl)"
            strokeWidth="1.5"
          />
        </svg>
        <svg
          viewBox="0 0 600 600"
          className="ambient-curve-drift absolute -left-20 bottom-12 w-[230px] sm:w-[340px] h-auto opacity-[0.075]"
          fill="none"
        >
          <path
            d="M140,68 C264,22 412,92 486,214 C554,326 522,478 394,524 C266,570 118,504 72,380 C26,256 36,106 140,68 Z"
            fill="var(--ht-blue)"
          />
        </svg>
      </div>

      <div className="wrap relative z-10 w-full">
        <RevealOnScroll>
          <SectionStrip n="01" name="Studio · Philosophy" />
        </RevealOnScroll>

        <div className="mt-6 lg:mt-4 grid gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-16 items-start">
          {/* LEFT COLUMN (Desktop) / TOP STICKY STAGE (Mobile):
              Shows the Intro Headline with generous reading runway, then smoothly
              swaps to the centered dynamic 4-pillar diagram — and reverses on scroll up */}
          <div className="lg:col-span-6 sticky top-14 lg:top-0 lg:h-[92vh] z-20 flex items-center justify-center bg-[var(--bg)]/82 backdrop-blur-md lg:bg-transparent lg:backdrop-blur-none py-2 lg:py-0">
            <div className="relative w-full min-h-[195px] sm:min-h-[235px] lg:min-h-[420px] flex items-center justify-center">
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
                {/* Sculpted asymmetric chamfered architectural frame (varied big + small corner cuts) */}
                <div
                  className="relative mx-auto w-full max-w-[290px] sm:max-w-[365px] lg:max-w-none h-52 sm:h-60 lg:h-[405px]"
                  style={{
                    filter:
                      "drop-shadow(0 14px 28px rgba(52, 76, 104, 0.11)) drop-shadow(0 2px 6px rgba(22, 24, 20, 0.05))",
                  }}
                >
                  {/* Layered subtle slate-navy shadow plate offset slightly behind cut */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 bg-[var(--ht-blue)]/[0.08]"
                    style={{
                      clipPath:
                        "polygon(0% 10px, 10px 0%, 82% 0%, 100% 22%, 100% 80%, 92% 100%, 13% 100%, 0% 87%)",
                    }}
                  />

                  <div
                    className="relative h-full w-full bg-[var(--surface)] p-4 sm:p-5 lg:p-6 overflow-hidden flex items-center justify-center"
                    style={{
                      clipPath:
                        "polygon(0% 10px, 10px 0%, 82% 0%, 100% 22%, 100% 80%, 92% 100%, 13% 100%, 0% 87%)",
                    }}
                  >
                    {/* Precision Perimeter Stroke & Cut Registration Marks */}
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                    >
                      <polygon
                        points="0.4,4.2 3.6,0.4 81.8,0.4 99.6,22.2 99.6,79.8 91.8,99.6 13.2,99.6 0.4,86.8"
                        fill="none"
                        stroke="var(--ht-blue)"
                        strokeOpacity="0.42"
                        strokeWidth="0.65"
                      />
                      {/* Highlight accents on the large top-right cut and small bottom-left cut */}
                      <line
                        x1="81.8"
                        y1="0.4"
                        x2="99.6"
                        y2="22.2"
                        stroke="var(--ht-blue)"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="0.4"
                        y1="86.8"
                        x2="13.2"
                        y2="99.6"
                        stroke="var(--ht-blue)"
                        strokeWidth="1.2"
                      />
                    </svg>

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

                    {/* Top live step counter — generous right padding so text clears the top-right chamfer */}
                    <div className="absolute top-3 lg:top-4 left-4 lg:left-5 right-20 sm:right-28 lg:right-32 z-20 flex items-center justify-between gap-2 font-mono text-[10px] lg:text-[11px] uppercase tracking-widest text-[var(--text-2)]">
                      <span className="shrink-0 whitespace-nowrap" style={{ color: "var(--ht-blue)", fontWeight: 700 }}>
                        {PHILOSOPHY_PILLARS[activeIndex]?.num} / 04
                      </span>
                      <span className="truncate text-right">{PHILOSOPHY_PILLARS[activeIndex]?.title}</span>
                    </div>

                    {/* 4 Crossfading Dynamic Architectural Motion Loops */}
                    {PHILOSOPHY_PILLARS.map((pillar, idx) => {
                      const isCurrent = idx === activeIndex || (reducedMotion && idx === 0);
                      return (
                        <div
                          key={pillar.id}
                          className="absolute inset-0 flex flex-col items-center justify-center px-5 sm:px-6 pt-7 pb-4 transition-all duration-350 pointer-events-none"
                          style={{
                            opacity: isCurrent ? 1 : 0,
                            transform: isCurrent ? "scale(1) translateY(0)" : "scale(0.95) translateY(8px)",
                          }}
                          aria-hidden={!isCurrent}
                        >
                          <PillarDiagram index={idx} />
                          <span className="font-mono text-[8.5px] sm:text-[10px] tracking-wider lg:tracking-widest text-[var(--ht-blue)] uppercase mt-1.5 lg:mt-2 text-center truncate max-w-full">
                            {pillar.caption}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: 4 Pillars with generous top reading runway before Pillar 01 */}
          <div className="lg:col-span-5 lg:col-start-8 space-y-24 sm:space-y-32 lg:space-y-48 pt-[46svh] sm:pt-[52svh] lg:pt-[74vh] pb-12 lg:pb-[22vh]">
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
