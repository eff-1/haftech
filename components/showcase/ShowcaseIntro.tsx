"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "@/components/motion/useReducedMotion";

export function ShowcaseIntro({ totalProjects }: { totalProjects: number }) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (typeof window === "undefined") return;
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (!isDesktop) return;

    const root = rootRef.current;
    if (!root) return;

    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled || !root) return;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: "top 82%",
              once: true,
            },
          });

          tl.from("[data-intro-id]", {
            opacity: 0,
            y: 12,
            duration: 0.5,
            ease: "power3.out",
          }).from(
            "[data-intro-line]",
            {
              yPercent: 105,
              opacity: 0,
              duration: 0.72,
              ease: "power3.out",
            },
            "-=0.25"
          );
        }, root);
      }
    );

    return () => {
      cancelled = true;
      if (ctx) ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={rootRef} className="wrap relative z-10 pt-10 sm:pt-14 pb-2">
      {/* Section Strip — Bold & Unmistakable */}
      <div
        data-intro-id
        className="mb-4 flex items-center justify-between border-b border-line pb-3"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs sm:text-sm font-bold text-[var(--ht-blue)]">03</span>
          <span className="h-3.5 w-px bg-line" />
          <span className="font-mono text-xs sm:text-sm font-bold tracking-wider text-[var(--text)] uppercase">
            Selected Sectors
          </span>
        </div>
        <span className="font-mono text-xs sm:text-sm font-bold tracking-wider text-[var(--text)] uppercase">
          {String(totalProjects).padStart(2, "0")} Flagship Cases
        </span>
      </div>

      <h2
        id="showcase-h2"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(1.75rem, 3.4vw, 2.75rem)",
          lineHeight: 1.06,
          fontWeight: 600,
          letterSpacing: "-0.025em",
        }}
        className="text-[var(--text)]"
      >
        <span className="block overflow-hidden">
          <span data-intro-line className="block">
            One Flagship Project, Per Sector.
          </span>
        </span>
      </h2>
    </div>
  );
}

