"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { HERO_STEPS, type HeroStoryStep } from "./HeroStoryData";
import {
  TORN_PAPER_OUTER,
  TORN_PAPER_INNER,
  ORGANIC_BLOB_PATH,
} from "./HeroTornPaths";
import { ScrollFrameCanvas } from "./ScrollFrameCanvas";

const emptySubscribe = () => () => {};
function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

type HeroShapeMode = "torn" | "blob";

function subscribeShapeMode() {
  return () => {};
}

function getClientShapeMode(): HeroShapeMode {
  const params = new URLSearchParams(window.location.search);
  const override = params.get("heroShape");
  if (override === "blob" || override === "torn") return override;
  return "torn";
}

function getServerShapeMode(): HeroShapeMode {
  return "torn";
}

function useHeroShapeMode(): HeroShapeMode {
  return useSyncExternalStore(
    subscribeShapeMode,
    getClientShapeMode,
    getServerShapeMode
  );
}

function CornerNotches() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -left-px z-20 h-3.5 w-3.5 border-t-2 border-l-2 border-[#38536F]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -right-px z-20 h-3.5 w-3.5 border-t-2 border-r-2 border-[#38536F]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -left-px z-20 h-3.5 w-3.5 border-b-2 border-l-2 border-[#38536F]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -right-px z-20 h-3.5 w-3.5 border-b-2 border-r-2 border-[#38536F]"
      />
    </>
  );
}

function StepHeadline({
  step,
  asH1,
  lineAttr,
}: {
  step: HeroStoryStep;
  asH1?: boolean;
  lineAttr?: boolean;
}) {
  const Tag = asH1 ? "h1" : "h2";
  return (
    <Tag
      id={asH1 ? "hero-h1" : undefined}
      style={{
        fontFamily: "var(--font-display)",
        fontSize: "clamp(2.4rem, 1.55rem + 3.4vw, 4.85rem)",
        fontWeight: 600,
        lineHeight: 1.03,
        letterSpacing: "-0.025em",
        color: "var(--text)",
      }}
    >
      {step.headlineLines.map((line, idx) => (
        <span key={idx} className="block overflow-hidden pb-1">
          <span
            {...(lineAttr ? { "data-hero-line": "true" } : {})}
            className="block will-change-transform"
          >
            {line.text}
            {line.highlight && (
              <span style={{ color: "#38536F" }}>{line.highlight}</span>
            )}
          </span>
        </span>
      ))}
    </Tag>
  );
}

function MobileStoryBlock({
  step,
  index,
  reducedMotion,
}: {
  step: HeroStoryStep;
  index: number;
  reducedMotion: boolean;
}) {
  const blockRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [inView, setInView] = useState(index === 0);
  const [loadVideo, setLoadVideo] = useState(index === 0);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const el = blockRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0].isIntersecting;
        setInView(visible);
        if (visible) {
          setLoadVideo(true);
        }
        const vid = videoRef.current;
        if (vid) {
          if (visible) {
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    const vidEl = videoRef.current;
    return () => {
      observer.disconnect();
      vidEl?.pause();
    };
  }, [reducedMotion]);

  return (
    <article ref={blockRef} className="py-7 border-t border-line first:border-t-0 first:pt-2">
      <div className="flex items-center justify-between font-mono text-xs tracking-widest uppercase text-[var(--text-2)] mb-3">
        <span>{step.tabLabel}</span>
        <span>{step.num} / 04</span>
      </div>

      <div
        style={{
          opacity: inView || reducedMotion ? 1 : 0.35,
          transform: inView || reducedMotion ? "translateY(0)" : "translateY(10px)",
          transition: reducedMotion ? "none" : "opacity 420ms ease, transform 420ms ease",
        }}
      >
        <StepHeadline step={step} asH1={index === 0} />
        <p
          className="mt-3 text-[var(--text-2)] text-base leading-relaxed font-sans"
          style={{ maxWidth: "40ch" }}
        >
          {step.support}
        </p>
      </div>

      <div className="relative mt-5 border border-line bg-[var(--surface)]">
        <CornerNotches />
        <div className="flex items-center justify-between border-b border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-2)] bg-[var(--bg)]/80">
          <span>{step.tabLabel}</span>
          <span>HAFTECH // {step.num}</span>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#161816]">
          {reducedMotion || videoFailed ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={step.posterSrc}
              alt={step.posterAlt}
              loading={index === 0 ? "eager" : "lazy"}
              className="h-full w-full object-cover"
            />
          ) : (
            <video
              ref={videoRef}
              src={loadVideo ? step.videoSrc : undefined}
              poster={step.posterSrc}
              muted
              loop
              playsInline
              autoPlay={index === 0}
              preload={index === 0 ? "metadata" : "none"}
              onError={() => setVideoFailed(true)}
              className="h-full w-full object-cover"
              aria-label={step.posterAlt}
            />
          )}
        </div>
      </div>
    </article>
  );
}

/**
 * Mobile Sticky Hero (< 1024px):
 * Clean studio off-white stage with uncropped 16:10 torn-paper scroll-scrubbed
 * video window in the center so the entire video stays visible, synced 1:1 with
 * text beats [0..0.25, 0.25..0.50, 0.50..0.75, 0.75..1.00].
 */
function MobileStickyHero({ isBlob }: { isBlob: boolean }) {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const mobileProgressRef = useRef(0);
  const frameCardRef = useRef<HTMLDivElement | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const stepIdxRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(min-width: 1024px)").matches) return;

    let rafId = 0;

    const update = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      mobileProgressRef.current = progress;

      // Exact 1:1 quartile mapping matching the 4 equal 30-frame video clips (0..29, 30..59, 60..89, 90..119)
      const next = Math.min(
        HERO_STEPS.length - 1,
        Math.floor(progress * HERO_STEPS.length - 0.0001)
      );
      const clampedNext = Math.max(0, next);

      // Subtle living 3D tilt on the torn-paper stage synchronized with scroll slice
      if (frameCardRef.current) {
        const local = progress * HERO_STEPS.length - clampedNext;
        const rotY = (local - 0.5) * 6;
        const rotX = (0.5 - local) * 3;
        frameCardRef.current.style.transform = `perspective(900px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
      }

      if (clampedNext !== stepIdxRef.current) {
        stepIdxRef.current = clampedNext;
        setStepIdx(clampedNext);
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const currentStep = HERO_STEPS[stepIdx] || HERO_STEPS[0];

  return (
    <div ref={runwayRef} className="block lg:hidden relative h-[285svh] w-full">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between pt-20 pb-7 px-5">
        {/* Subtle Architectural Blueprint Coordinate Cells positioned in clean outer gutters */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute top-[27%] right-[5%] h-10 w-16 border border-[var(--ht-blue)]/[0.12] bg-[var(--surface)]/55 flex items-center justify-center font-mono text-[8px] text-[var(--ht-blue)]/45">
            SYS.SPEC
          </div>
          <div className="absolute bottom-[21%] left-[5%] h-9 w-14 border border-[var(--ht-blue)]/[0.12] bg-[var(--surface)]/50 flex items-center justify-center font-mono text-[8px] text-[var(--ht-blue)]/45">
            REL.04
          </div>
          <div className="hidden sm:flex absolute bottom-[22%] right-[5%] h-10 w-10 border border-[var(--ht-blue)]/[0.14] bg-[var(--ht-blue)]/[0.035] items-center justify-center font-mono text-[8px] text-[var(--ht-blue)]/45">
            +99
          </div>
        </div>

        {/* Soft bounded Amoeba Accent matching Contact aesthetic */}
        <svg
          viewBox="0 0 600 600"
          className="pointer-events-none ambient-curve-drift absolute -right-24 -top-16 w-[300px] h-auto opacity-[0.09]"
          fill="none"
          aria-hidden="true"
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

        {/* Responsive ClipPaths shared for Mobile Torn Paper Stage */}
        <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
          <defs>
            <clipPath id="mob-torn-paper-outer" clipPathUnits="objectBoundingBox">
              <path d={TORN_PAPER_OUTER} />
            </clipPath>
            <clipPath id="mob-torn-paper-inner" clipPathUnits="objectBoundingBox">
              <path d={TORN_PAPER_INNER} />
            </clipPath>
            <clipPath id="mob-organic-blob" clipPathUnits="objectBoundingBox">
              <path d={ORGANIC_BLOB_PATH} />
            </clipPath>
          </defs>
        </svg>

        {/* TOP: Minimal Label + Synchronized Animated Headline */}
        <div className="relative z-10 w-full">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-2)] mb-3">
            <span className="font-semibold text-[var(--ht-blue)]">{currentStep.tabLabel}</span>
            <span>{currentStep.num} / 04</span>
          </div>

          <div className="relative min-h-[108px] sm:min-h-[120px]">
            {HERO_STEPS.map((step, idx) => {
              const isCurrent = idx === stepIdx;
              const Tag = idx === 0 ? "h1" : "h2";
              // Kinetic horizontal alignment shift across steps so mobile typography feels in motion
              const alignClass =
                idx === 1 || idx === 3 ? "text-center" : idx === 2 ? "text-right" : "text-left";
              const hiddenSlideX = idx === 1 ? -18 : idx === 2 ? 18 : 0;
              return (
                <div
                  key={step.num}
                  aria-hidden={!isCurrent}
                  className={`absolute inset-x-0 top-0 ${alignClass}`}
                  style={{
                    opacity: isCurrent ? 1 : 0,
                    transform: isCurrent
                      ? "translate3d(0, 0, 0)"
                      : idx < stepIdx
                      ? `translate3d(${hiddenSlideX}px, -14px, 0)`
                      : `translate3d(${-hiddenSlideX}px, 14px, 0)`,
                    transition:
                      "opacity 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.22, 1, 0.36, 1)",
                    pointerEvents: isCurrent ? "auto" : "none",
                  }}
                >
                  <Tag
                    id={idx === 0 ? "hero-h1-mobile" : undefined}
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "clamp(1.95rem, 1.35rem + 3.2vw, 2.55rem)",
                      fontWeight: 600,
                      lineHeight: 1.04,
                      letterSpacing: "-0.024em",
                      color: "var(--text)",
                    }}
                  >
                    {step.headlineLines.map((line, lIdx) => (
                      <span key={lIdx} className="block overflow-hidden pb-0.5">
                        <span
                          className="block"
                          style={{
                            transform: isCurrent ? "translate3d(0,0,0)" : "translate3d(0,100%,0)",
                            transition: `transform 340ms cubic-bezier(0.22, 1, 0.36, 1) ${lIdx * 55}ms`,
                          }}
                        >
                          {line.text}
                          {line.highlight && (
                            <span style={{ color: "var(--ht-blue)" }}>{line.highlight}</span>
                          )}
                        </span>
                      </span>
                    ))}
                  </Tag>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER: Taller Full Uncropped Torn-Paper Scroll-Scrubbed Video Frame */}
        <div className="relative z-10 w-full my-auto py-1">
          <div
            ref={frameCardRef}
            className={`relative mx-auto w-full max-w-[430px] ${
              isBlob ? "aspect-[16/13]" : "aspect-[16/12]"
            } will-change-transform`}
            style={{
              filter:
                "drop-shadow(0 14px 24px rgba(22, 24, 20, 0.11)) drop-shadow(0 2px 6px rgba(22, 24, 20, 0.06))",
              transition: "transform 180ms ease-out",
            }}
          >
            <div
              className="relative h-full w-full bg-[var(--bg)]"
              style={{
                clipPath: isBlob ? "url(#mob-organic-blob)" : "url(#mob-torn-paper-outer)",
              }}
            >
              <div
                className="relative h-full w-full overflow-hidden bg-[var(--bg)]"
                style={{
                  clipPath: isBlob ? "url(#mob-organic-blob)" : "url(#mob-torn-paper-inner)",
                }}
              >
                <ScrollFrameCanvas
                  progressRef={mobileProgressRef}
                  ariaLabel={currentStep.posterAlt}
                />
                {/* Soft edge feather melting cleanly into #f8f8f6 off-white */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20"
                  style={{
                    background:
                      "radial-gradient(ellipse 78% 76% at 50% 50%, rgba(var(--bg-rgb),0) 58%, rgba(var(--bg-rgb),0.42) 86%, rgba(var(--bg-rgb),0.92) 100%)",
                    boxShadow: "inset 0 0 26px 8px var(--bg)",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM: Support Text + Step 4 CTAs */}
        <div className="relative z-10 w-full">
          <p className="text-xs sm:text-sm text-[var(--text-2)] leading-relaxed max-w-[36ch]">
            {currentStep.support}
          </p>

          {stepIdx === HERO_STEPS.length - 1 ? (
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/contact"
                className="btn justify-center font-mono text-[11px] font-semibold uppercase tracking-wider px-4"
                style={{ minHeight: 44 }}
              >
                Start a project
              </Link>
              <Link
                href="/work"
                className="btn btn-secondary justify-center font-mono text-[11px] uppercase tracking-wider px-4"
                style={{ minHeight: 44 }}
              >
                See the work
              </Link>
            </div>
          ) : (
            <div className="mt-4 flex items-center justify-between border-t border-line pt-2.5 font-mono text-[10px] uppercase tracking-widest text-[var(--text-2)]">
              <span>Scroll to advance story</span>
              <span className="text-[var(--ht-blue)] font-semibold">{currentStep.tag}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function HeroScrollStory() {
  const prefersReducedMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);
  const mounted = useHasMounted();
  const shapeMode = useHeroShapeMode();
  const isBlob = shapeMode === "blob";

  const desktopPinRef = useRef<HTMLDivElement | null>(null);
  const desktopProgressRef = useRef(0);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const monolithScrollRef = useRef<HTMLDivElement | null>(null);
  const monolithTiltRef = useRef<HTMLDivElement | null>(null);
  const rightStageRef = useRef<HTMLDivElement | null>(null);
  const activeStepRef = useRef(0);

  // Desktop GSAP + ScrollTrigger pinned 4-step split-screen story
  // Uniform 4.0 timeline so each step aligns 1:1 with the 4 quartiles [0..0.25..0.50..0.75..1.00]
  useEffect(() => {
    if (!mounted || prefersReducedMotion) return;
    if (typeof window === "undefined") return;

    const pinEl = desktopPinRef.current;
    if (!pinEl) return;

    let cancelled = false;
    let mm: { revert: () => void } | null = null;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled || !pinEl) return;
        gsap.registerPlugin(ScrollTrigger);

        const matchMedia = gsap.matchMedia();
        mm = matchMedia;

        matchMedia.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
          const MONOLITH_POSES = [
            { rotateY: -10, rotateX: 3.5, rotateZ: -0.5, scale: 0.99 },
            { rotateY: 7, rotateX: -3, rotateZ: 0.5, scale: 1.0 },
            { rotateY: -8, rotateX: 3.5, rotateZ: -0.4, scale: 1.0 },
            { rotateY: 0, rotateX: 0, rotateZ: 0, scale: 1.02 },
          ];
          if (monolithScrollRef.current) {
            gsap.set(monolithScrollRef.current, MONOLITH_POSES[0]);
          }

          let removePointerListeners: (() => void) | null = null;
          if (rightStageRef.current && monolithTiltRef.current) {
            const stageEl = rightStageRef.current;
            const tiltEl = monolithTiltRef.current;
            const qRotY = gsap.quickTo(tiltEl, "rotateY", { duration: 0.65, ease: "power3.out" });
            const qRotX = gsap.quickTo(tiltEl, "rotateX", { duration: 0.65, ease: "power3.out" });

            const onMove = (e: MouseEvent) => {
              const rect = stageEl.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              qRotY(nx * 11);
              qRotX(-ny * 9);
            };
            const onLeave = () => {
              qRotY(0);
              qRotX(0);
            };
            stageEl.addEventListener("mousemove", onMove, { passive: true });
            stageEl.addEventListener("mouseleave", onLeave);
            removePointerListeners = () => {
              stageEl.removeEventListener("mousemove", onMove);
              stageEl.removeEventListener("mouseleave", onLeave);
            };
          }

          slideRefs.current.forEach((slideEl, idx) => {
            if (!slideEl) return;
            const lines = slideEl.querySelectorAll("[data-hero-line]");
            const support = slideEl.querySelector("[data-hero-support]");
            if (idx === 0) {
              gsap.set(slideEl, { autoAlpha: 1, zIndex: 2 });
              gsap.set(lines, { yPercent: 0, opacity: 1 });
              if (support) gsap.set(support, { y: 0, opacity: 1 });
            } else {
              gsap.set(slideEl, { autoAlpha: 0, zIndex: 1 });
              gsap.set(lines, { yPercent: 105, opacity: 0 });
              if (support) gsap.set(support, { y: 12, opacity: 0 });
            }
          });

          if (ctaRef.current) {
            gsap.set(ctaRef.current, { autoAlpha: 0, y: 16 });
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pinEl,
              start: "top top",
              end: "+=320%",
              pin: true,
              scrub: 0.45,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                desktopProgressRef.current = self.progress;
                const nextIdx = Math.max(
                  0,
                  Math.min(
                    HERO_STEPS.length - 1,
                    Math.floor(self.progress * HERO_STEPS.length - 0.0001)
                  )
                );
                if (nextIdx !== activeStepRef.current) {
                  activeStepRef.current = nextIdx;
                  setActiveStep(nextIdx);
                }
              },
            },
          });

          // Lock total timeline duration to exactly 4.0 units (1.0 unit per video clip)
          tl.to({}, { duration: 4.0 }, 0);

          for (let i = 0; i < HERO_STEPS.length - 1; i++) {
            const outSlide = slideRefs.current[i];
            const inSlide = slideRefs.current[i + 1];
            if (!outSlide || !inSlide) continue;

            const outLines = outSlide.querySelectorAll("[data-hero-line]");
            const outSupport = outSlide.querySelector("[data-hero-support]");
            const inLines = inSlide.querySelectorAll("[data-hero-line]");
            const inSupport = inSlide.querySelector("[data-hero-support]");

            // Exact transition anchor around boundary (i + 1).0 -> t = 0.86..1.18, 1.86..2.18, 2.86..3.18
            const boundary = i + 1;
            const outStart = boundary - 0.14;
            const inStart = boundary - 0.02;

            tl.to(
              outLines,
              {
                yPercent: -105,
                opacity: 0,
                duration: 0.14,
                stagger: 0.02,
                ease: "power2.in",
              },
              outStart
            );
            if (outSupport) {
              tl.to(
                outSupport,
                { y: -10, opacity: 0, duration: 0.12, ease: "power2.in" },
                outStart
              );
            }
            tl.set(outSlide, { autoAlpha: 0, zIndex: 1 }, inStart);

            if (monolithScrollRef.current) {
              tl.to(
                monolithScrollRef.current,
                {
                  ...MONOLITH_POSES[i + 1],
                  duration: 0.32,
                  ease: "power2.inOut",
                },
                outStart
              );
            }

            tl.set(inSlide, { autoAlpha: 1, zIndex: 2 }, inStart);
            tl.to(
              inLines,
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.18,
                stagger: 0.03,
                ease: "power3.out",
              },
              inStart + 0.02
            );
            if (inSupport) {
              tl.to(
                inSupport,
                { y: 0, opacity: 1, duration: 0.16, ease: "power2.out" },
                inStart + 0.06
              );
            }
          }

          if (ctaRef.current) {
            tl.to(
              ctaRef.current,
              { autoAlpha: 1, y: 0, duration: 0.24, ease: "power2.out" },
              3.18
            );
          }

          return () => {
            if (removePointerListeners) removePointerListeners();
          };
        });
      }
    );

    return () => {
      cancelled = true;
      if (mm) mm.revert();
    };
  }, [mounted, prefersReducedMotion]);

  const currentStep = HERO_STEPS[activeStep] || HERO_STEPS[0];

  if (mounted && prefersReducedMotion) {
    return (
      <div className="wrap relative z-10 pt-20 pb-14">
        <div className="flex items-center gap-3 font-mono text-xs text-[var(--text-2)] tracking-widest uppercase mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38536F]" />
          <span>STUDIO · SOFTWARE ENGINEERING</span>
        </div>

        <div className="grid gap-10 lg:grid-cols-2">
          {HERO_STEPS.map((step, i) => (
            <MobileStoryBlock key={step.num} step={step} index={i} reducedMotion />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/contact"
            className="btn text-xs font-mono tracking-wider uppercase"
            style={{ minHeight: 48, paddingInline: "var(--s-5)" }}
          >
            Start a project
          </Link>
          <Link
            href="/work"
            className="btn btn-secondary text-xs font-mono tracking-wider uppercase"
            style={{ minHeight: 48, paddingInline: "var(--s-5)" }}
          >
            See the work
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* ==================== DESKTOP (>= 1024px): PINNED SPLIT-SCREEN STORY ==================== */}
      <div
        ref={desktopPinRef}
        className="hidden lg:flex relative z-10 min-h-screen w-full items-center pt-20 pb-10 overflow-x-clip"
      >
        {/* Subtle Architectural Blueprint Coordinate Cells behind Desktop Hero */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute top-[14%] left-[4%] h-16 w-20 border border-[var(--ht-blue)]/[0.11] bg-[var(--ht-blue)]/[0.03] px-2 py-1.5 font-mono text-[9px] text-[var(--ht-blue)]/45 flex flex-col justify-between">
            <span>GRID // 01</span>
            <span>+14.02</span>
          </div>
          <div className="absolute top-[16%] right-[4%] h-14 w-24 border border-[var(--ht-blue)]/[0.12] bg-[var(--surface)]/60 px-2.5 py-1.5 font-mono text-[9px] text-[var(--ht-blue)]/50 flex items-center justify-center">
            SYS.ARCH // V2
          </div>
          <div className="absolute bottom-[12%] left-[38%] h-12 w-24 border border-[var(--ht-blue)]/[0.10] bg-[var(--surface)]/55 px-2 py-1 font-mono text-[9px] text-[var(--ht-blue)]/45 flex items-center justify-center">
            60FPS · LOCKED
          </div>
          <div className="absolute bottom-[10%] right-[5%] h-16 w-16 border border-[var(--ht-blue)]/[0.12] bg-[var(--ht-blue)]/[0.03] flex items-center justify-center font-mono text-[9px] text-[var(--ht-blue)]/45">
            [04]
          </div>
        </div>

        <div className="wrap w-full">
          <div className="grid grid-cols-12 gap-8 xl:gap-12 items-center">
            <div className="col-span-5 flex flex-col justify-between min-h-[min(68vh,540px)] py-2">
              <div>
                <div className="flex items-center gap-3 font-mono text-xs text-[var(--text-2)] tracking-widest uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38536F]" />
                  <span>STUDIO · SOFTWARE ENGINEERING</span>
                </div>

                <div className="mt-6 flex items-center gap-4">
                  <span
                    className="font-mono text-xs font-semibold tracking-widest"
                    style={{ color: "#38536F" }}
                    aria-live="polite"
                  >
                    {currentStep.num} / 04
                  </span>
                  <div className="flex items-center gap-1.5 flex-1 max-w-[160px]" aria-hidden="true">
                    {HERO_STEPS.map((s, idx) => (
                      <span
                        key={s.num}
                        className="h-[2px] flex-1 transition-colors duration-300"
                        style={{
                          backgroundColor:
                            idx <= activeStep ? "#38536F" : "var(--line)",
                        }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-2)]">
                    {currentStep.tag}
                  </span>
                </div>
              </div>

              <div className="relative my-auto min-h-[260px] flex items-center">
                {HERO_STEPS.map((step, idx) => (
                  <div
                    key={step.num}
                    ref={(el) => {
                      slideRefs.current[idx] = el;
                    }}
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2"
                    style={{
                      opacity: idx === 0 ? 1 : 0,
                      visibility: idx === 0 ? "visible" : "hidden",
                    }}
                  >
                    <StepHeadline step={step} asH1={idx === 0} lineAttr />
                    <p
                      data-hero-support
                      className="mt-5 text-[var(--text-2)] text-base xl:text-lg leading-relaxed font-sans"
                      style={{ maxWidth: "38ch" }}
                    >
                      {step.support}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <div
                  ref={ctaRef}
                  className="flex flex-wrap items-center gap-3.5"
                  style={{ opacity: 0, visibility: "hidden" }}
                >
                  <Link
                    href="/contact"
                    className="btn text-xs font-mono tracking-wider uppercase"
                    style={{ minHeight: 48, paddingInline: "var(--s-5)" }}
                  >
                    Start a project
                  </Link>
                  <Link
                    href="/work"
                    className="btn btn-secondary text-xs font-mono tracking-wider uppercase"
                    style={{ minHeight: 48, paddingInline: "var(--s-5)" }}
                  >
                    See the work
                  </Link>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-line pt-3 font-mono text-[11px] uppercase tracking-widest text-[var(--text-2)]">
                  <span>{activeStep < 3 ? "Scroll to continue" : "Ready when you are"}</span>
                  <span>{currentStep.tabLabel}</span>
                </div>
              </div>
            </div>

            <div
              ref={rightStageRef}
              className="col-span-7 flex items-center justify-center py-2 px-0 xl:px-2"
              style={{ perspective: "1450px" }}
            >
              <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
                <defs>
                  <clipPath id="torn-paper-outer" clipPathUnits="objectBoundingBox">
                    <path d={TORN_PAPER_OUTER} />
                  </clipPath>
                  <clipPath id="torn-paper-inner" clipPathUnits="objectBoundingBox">
                    <path d={TORN_PAPER_INNER} />
                  </clipPath>
                  <clipPath id="hero-organic-blob" clipPathUnits="objectBoundingBox">
                    <path d={ORGANIC_BLOB_PATH} />
                  </clipPath>
                </defs>
              </svg>

              <div
                ref={monolithScrollRef}
                className="relative w-full max-w-[820px] will-change-transform"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div
                  ref={monolithTiltRef}
                  className="relative w-full will-change-transform"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      transform: isBlob
                        ? "translate3d(16px, 18px, -42px) scale(0.99)"
                        : "translate3d(12px, 14px, -42px) rotateZ(0.9deg)",
                      filter: "drop-shadow(0 16px 26px rgba(24, 26, 22, 0.08))",
                      opacity: 0.65,
                    }}
                  >
                    <div
                      className="h-full w-full bg-[#eae7de]"
                      style={{
                        clipPath: isBlob
                          ? "url(#hero-organic-blob)"
                          : "url(#torn-paper-outer)",
                      }}
                    />
                  </div>

                  <div
                    className={`relative ${
                      isBlob ? "aspect-[16/12.8]" : "aspect-[16/11.5]"
                    } max-h-[82vh] w-full`}
                    style={{
                      filter:
                        "drop-shadow(0 18px 34px rgba(22, 24, 20, 0.12)) drop-shadow(0 3px 8px rgba(22, 24, 20, 0.07))",
                    }}
                  >
                    <div
                      className="relative h-full w-full bg-[var(--bg)]"
                      style={{
                        clipPath: isBlob
                          ? "url(#hero-organic-blob)"
                          : "url(#torn-paper-outer)",
                      }}
                    >
                      <div
                        className="relative h-full w-full overflow-hidden bg-[var(--bg)]"
                        style={{
                          clipPath: isBlob
                            ? "url(#hero-organic-blob)"
                            : "url(#torn-paper-inner)",
                        }}
                      >
                        <ScrollFrameCanvas
                          progressRef={desktopProgressRef}
                          ariaLabel={currentStep.posterAlt}
                        />

                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-20"
                          style={{
                            background: isBlob
                              ? "radial-gradient(ellipse 72% 72% at 50% 50%, rgba(var(--bg-rgb),0) 56%, rgba(var(--bg-rgb),0.45) 84%, rgba(var(--bg-rgb),0.92) 100%)"
                              : "radial-gradient(ellipse 76% 74% at 50% 50%, rgba(var(--bg-rgb),0) 54%, rgba(var(--bg-rgb),0.52) 82%, rgba(var(--bg-rgb),0.96) 100%)",
                            boxShadow: isBlob
                              ? "inset 0 0 32px 10px var(--bg)"
                              : "inset 0 0 42px 14px var(--bg), inset 0 0 18px 6px var(--bg)",
                          }}
                        />
                      </div>
                    </div>

                    {isBlob && (
                      <svg
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
                        viewBox="0 0 1 1"
                        preserveAspectRatio="none"
                      >
                        <path
                          d={ORGANIC_BLOB_PATH}
                          fill="none"
                          stroke="#38536F"
                          strokeWidth="0.0028"
                          strokeOpacity="0.45"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== MOBILE / TABLET (< 1024px): UNIFIED OFF-WHITE STICKY STAGE ==================== */}
      <MobileStickyHero isBlob={isBlob} />
    </>
  );
}
