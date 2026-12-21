"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { SHOWCASE_PROJECTS } from "./showcaseData";
import { ShowcaseIntro } from "./ShowcaseIntro";
import { CurvedCylinderStage } from "./CurvedCylinderStage";
import {
  ActiveProjectHeader,
  ActiveProjectInformation,
} from "./ActiveProjectInformation";

export function ProjectShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const projects = SHOWCASE_PROJECTS;
  const total = projects.length;
  const angleStep = (Math.PI * 2) / total;
  const maxAngle = (total - 1) * angleStep;

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  const runwayRef = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef(0);
  const progressFillRef = useRef<HTMLDivElement | null>(null);

  const syncFromAngle = useCallback(
    (nextAngle: number) => {
      const clamped = Math.max(0, Math.min(maxAngle, nextAngle));
      angleRef.current = clamped;

      const progress = maxAngle > 0 ? clamped / maxAngle : 0;
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${Math.max(0.04, progress).toFixed(4)})`;
      }

      const nextIdx = Math.round(progress * (total - 1));
      if (nextIdx !== activeIndexRef.current) {
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }
    },
    [maxAngle, total]
  );

  // Unified Mobile + Desktop native CSS sticky vertical-to-rotational cylinder scrub
  // (Both vertical scrolling AND horizontal dragging orbit smoothly on mobile and desktop)
  useEffect(() => {
    if (prefersReducedMotion) return;
    if (typeof window === "undefined") return;

    let rafId = 0;

    const updateFromScroll = () => {
      const runway = runwayRef.current;
      if (!runway) return;

      const rect = runway.getBoundingClientRect();
      const maxScroll = Math.max(1, rect.height - window.innerHeight);
      const scrolled = Math.max(0, Math.min(maxScroll, -rect.top));
      const progress = scrolled / maxScroll;

      syncFromAngle(progress * maxAngle);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateFromScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateFromScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [prefersReducedMotion, maxAngle, syncFromAngle]);

  // Authoritative navigation: syncs directly with the sticky scroll runway on both mobile & desktop
  const navigateToIndex = useCallback(
    (targetIdx: number) => {
      const wrappedIdx = ((targetIdx % total) + total) % total;
      const targetProgress = total > 1 ? wrappedIdx / (total - 1) : 0;

      const runway = runwayRef.current;
      if (runway && !prefersReducedMotion) {
        const rect = runway.getBoundingClientRect();
        const runwayTop = window.scrollY + rect.top;
        const maxScroll = Math.max(1, rect.height - window.innerHeight);
        const targetY = runwayTop + targetProgress * maxScroll;
        window.scrollTo({ top: targetY, behavior: "smooth" });
      } else {
        syncFromAngle(wrappedIdx * angleStep);
      }
    },
    [total, angleStep, prefersReducedMotion, syncFromAngle]
  );

  const handlePrev = useCallback(() => {
    navigateToIndex(activeIndexRef.current - 1);
  }, [navigateToIndex]);

  const handleNext = useCallback(() => {
    navigateToIndex(activeIndexRef.current + 1);
  }, [navigateToIndex]);

  // Continuous horizontal pointer/touch drag translates seamlessly into runway orbit scroll
  const handleDragDelta = useCallback(
    (deltaRad: number) => {
      const runway = runwayRef.current;
      if (runway && !prefersReducedMotion) {
        const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
        const deltaY = maxAngle > 0 ? (deltaRad / maxAngle) * maxScroll : 0;
        window.scrollBy({ top: deltaY, behavior: "instant" as ScrollBehavior });
      } else {
        syncFromAngle(angleRef.current + deltaRad);
      }
    },
    [maxAngle, prefersReducedMotion, syncFromAngle]
  );

  // Snap gently to nearest curved panel on horizontal drag release (mobile/touch)
  const handleDragEnd = useCallback(() => {
    if (window.innerWidth < 1024 && !prefersReducedMotion) {
      const nearest = Math.round(angleRef.current / angleStep);
      navigateToIndex(nearest);
    }
  }, [angleStep, prefersReducedMotion, navigateToIndex]);

  // Keyboard accessibility
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  const activeProject = projects[activeIndex] || projects[0];

  return (
    <section
      id="selected-work"
      aria-labelledby="showcase-h2"
      aria-roledescription="3D curved cylindrical sector showcase"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      className="relative z-30 bg-[var(--bg)] text-[var(--text)] border-b border-line overflow-x-clip focus:outline-none"
    >
      {/* 03 Section Introduction */}
      <ShowcaseIntro totalProjects={total} />

      {/* Sticky 3D Curved Cylinder Showcase Runway (Unified Mobile + Desktop vertical scroll & horizontal drag) */}
      <div
        ref={runwayRef}
        className={
          prefersReducedMotion
            ? "relative w-full"
            : "relative w-full h-[270svh] lg:h-[340vh]"
        }
      >
        {/* Balanced One-View Framed Stage:
            Mobile: tightly grouped & centered vertically so there are no huge empty gaps and CTAs sit cleanly above the home bar
            Desktop: full-height balanced spread */}
        <div className="sticky top-0 relative w-full h-[100svh] flex flex-col justify-center gap-4 sm:gap-5 lg:justify-between lg:gap-0 overflow-hidden pt-16 pb-10 sm:pt-16 sm:pb-8 lg:pt-16 lg:pb-6">
          {/* Simple, Whisper-Light Cinema Edge-Lighting (pure ambient edge light, never heavy or solid) */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            {/* Ultra-soft feathered edge halo */}
            <div
              className="absolute inset-0 transition-all duration-700 ease-out"
              style={{
                boxShadow: `inset 2px 0 28px ${activeProject.accent}1a, inset -2px 0 28px ${activeProject.accent}1a`,
              }}
            />

            {/* Left razor-thin gliding edge light */}
            <div
              className="orbit-edge-beam absolute left-0 top-[20%] h-[60%] w-[2px] transition-colors duration-700"
              style={{
                background: `linear-gradient(180deg, transparent 0%, ${activeProject.accent}aa 35%, ${activeProject.accent}aa 65%, transparent 100%)`,
                boxShadow: `0 0 14px 2px ${activeProject.accent}38`,
              }}
            />

            {/* Right razor-thin counter-gliding edge light */}
            <div
              className="orbit-edge-beam-alt absolute right-0 top-[20%] h-[60%] w-[2px] transition-colors duration-700"
              style={{
                background: `linear-gradient(180deg, transparent 0%, ${activeProject.accent}aa 35%, ${activeProject.accent}aa 65%, transparent 100%)`,
                boxShadow: `0 0 14px 2px ${activeProject.accent}38`,
              }}
            />

            {/* Warm top-right corner glow + delicate rotating spiral contour */}
            <div
              className="absolute -right-[10%] top-[10%] w-[44vw] max-w-[520px] h-[42vh] max-h-[420px] transition-all duration-700 ease-out"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(217, 152, 95, 0.2) 0%, rgba(217, 152, 95, 0.06) 48%, transparent 74%)",
                borderRadius: "42% 58% 47% 53% / 55% 38% 62% 45%",
                filter: "blur(58px)",
                transform: `translateY(${(activeIndex % 2) * 14 - 7}px)`,
              }}
            />

            <svg
              viewBox="0 0 800 500"
              className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[1000px] h-auto opacity-30 transition-transform duration-700 ease-out"
              style={{
                transform: `translate(-50%, -50%) rotate(${activeIndex * 9 - 6}deg)`,
              }}
              fill="none"
            >
              <path
                d="M174,142 C248,66 392,52 514,96 C622,135 712,216 686,306 C660,396 534,442 402,428 C264,414 128,374 108,284 C94,220 124,194 174,142 Z"
                stroke={activeProject.accent}
                strokeOpacity="0.34"
                strokeWidth="1.2"
                strokeDasharray="6 8"
              />
              <path
                d="M224,174 C310,112 462,108 564,164 C644,208 666,294 606,348 C536,410 356,412 248,358 C154,312 152,226 224,174 Z"
                stroke={activeProject.accent}
                strokeOpacity="0.2"
                strokeWidth="1"
              />
            </svg>
          </div>

          {/* TOP: Active Sector Pill + Flagship Case Name (Above the 3D Orbit) */}
          <div className="relative z-10 w-full shrink-0">
            <ActiveProjectHeader project={activeProject} />
          </div>

          {/* CENTER: Curved Three.js WebGL Cylinder + Edge Circular Arrows */}
          <div className="relative w-full flex items-center justify-center lg:flex-1 my-0 lg:my-2">
            <CurvedCylinderStage
              projects={projects}
              angleRef={angleRef}
              activeIndex={activeIndex}
              onSelectIndex={navigateToIndex}
              onDragDelta={handleDragDelta}
              onDragEnd={handleDragEnd}
            />

            {/* Left Edge Circular Chevron Button */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous sector case"
              className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 bg-[var(--surface)]/90 border border-line text-[var(--text)] hover:border-[var(--ht-blue)] hover:text-[var(--ht-blue)] transition-colors cursor-pointer backdrop-blur-xs shadow-xs focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
              style={{ borderRadius: "9999px" }}
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Right Edge Circular Chevron Button */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next sector case"
              className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 bg-[var(--surface)]/90 border border-line text-[var(--text)] hover:border-[var(--ht-blue)] hover:text-[var(--ht-blue)] transition-colors cursor-pointer backdrop-blur-xs shadow-xs focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
              style={{ borderRadius: "9999px" }}
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* BOTTOM: About Description + Links + Subtle Right-Aligned Next Cue */}
          <div className="relative z-10 w-full shrink-0 pb-2">
            <ActiveProjectInformation project={activeProject} />

            {/* Subtle right-aligned Next trigger (desktop) */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next"
              className="hidden lg:inline-flex items-center font-mono text-xs tracking-wider text-[var(--text-2)] hover:text-[var(--text)] transition-colors cursor-pointer absolute right-8 top-1/2 -translate-y-1/2 px-2 py-2 focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
              style={{ minHeight: 44 }}
            >
              Next
            </button>
          </div>

          {/* Full-Width Minimal Bottom Progress Bar */}
          <div
            className="absolute bottom-0 left-0 right-0 h-[3px] bg-line overflow-hidden"
            aria-hidden="true"
          >
            <div
              ref={progressFillRef}
              className="h-full w-full origin-left transition-colors duration-500"
              style={{
                backgroundColor: activeProject.accent,
                transform: `scaleX(${Math.max(0.04, total > 1 ? activeIndex / (total - 1) : 1)})`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
