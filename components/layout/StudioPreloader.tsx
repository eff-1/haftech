"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { HERO_STEPS } from "@/components/sections/HeroStoryData";
import { preloadAllHeroKeyframes } from "@/components/sections/ScrollFrameCanvas";

// In-memory flag: plays on fresh visits / reloads / new tabs,
// while skipping on internal Next.js client-side route transitions.
let hasCompletedIntro = false;

type TimeSlot = "morning" | "afternoon" | "evening" | "late";

function getTimeSlot(hour: number): TimeSlot {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "late";
}

interface PersonalizedWelcome {
  headline: string;
  accent: string;
}

function buildPersonalizedWelcome(now: Date): PersonalizedWelcome {
  const slot = getTimeSlot(now.getHours());

  let lang = "en";
  try {
    lang = (navigator.language || "en").toLowerCase();
  } catch {
    // Fallback safely
  }

  // German
  if (lang.startsWith("de")) {
    const map: Record<TimeSlot, [string, string]> = {
      morning: ["Guten Morgen.", "Willkommen bei HafTech."],
      afternoon: ["Guten Tag.", "Willkommen im Studio."],
      evening: ["Guten Abend.", "Schön, dass Sie da sind."],
      late: ["Spät unterwegs?", "Willkommen im Studio."],
    };
    return { headline: map[slot][0], accent: map[slot][1] };
  }

  // French
  if (lang.startsWith("fr")) {
    const map: Record<TimeSlot, [string, string]> = {
      morning: ["Bonjour.", "Bienvenue chez HafTech."],
      afternoon: ["Bon après-midi.", "Bienvenue au studio."],
      evening: ["Bonsoir.", "Ravi de vous accueillir."],
      late: ["Encore éveillé ?", "Bienvenue au studio."],
    };
    return { headline: map[slot][0], accent: map[slot][1] };
  }

  // Spanish
  if (lang.startsWith("es")) {
    const map: Record<TimeSlot, [string, string]> = {
      morning: ["Buenos días.", "Bienvenido a HafTech."],
      afternoon: ["Buenas tardes.", "Bienvenido al estudio."],
      evening: ["Buenas noches.", "Encantados de recibirte."],
      late: ["¿Trabajando tarde?", "Bienvenido al estudio."],
    };
    return { headline: map[slot][0], accent: map[slot][1] };
  }

  // Arabic
  if (lang.startsWith("ar")) {
    const map: Record<TimeSlot, [string, string]> = {
      morning: ["Sabah al-khair.", "Welcome to HafTech."],
      afternoon: ["Marhaba.", "Welcome to the studio."],
      evening: ["Masa al-khair.", "Glad you stopped by."],
      late: ["Working late tonight?", "Welcome to the studio."],
    };
    return { headline: map[slot][0], accent: map[slot][1] };
  }

  // English default (clean, universal, privacy-first)
  const map: Record<TimeSlot, [string, string]> = {
    morning: ["Good morning.", "Welcome to HafTech."],
    afternoon: ["Good afternoon.", "Welcome to the studio."],
    evening: ["Good evening.", "Glad you stopped by."],
    late: ["Up late tonight?", "The best work happens after hours."],
  };
  return { headline: map[slot][0], accent: map[slot][1] };
}

export function StudioPreloader() {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<"active" | "exiting" | "done">(() =>
    hasCompletedIntro ? "done" : "active"
  );
  const [progress, setProgress] = useState(0);
  const [slowNotice, setSlowNotice] = useState(false);
  const [welcome, setWelcome] = useState<PersonalizedWelcome>({
    headline: "Welcome.",
    accent: "Preparing the studio.",
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (reducedMotion || hasCompletedIntro) {
      hasCompletedIntro = true;
      const t = window.setTimeout(() => setPhase("done"), 0);
      return () => window.clearTimeout(t);
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let cancelled = false;
    let exited = false;
    const startTime = performance.now();
    const minDuration = 900;
    const maxDuration = 12000; // Fail-safe cap for broken/offline networks

    const fontsReady = document.fonts
      ? document.fonts.ready.catch(() => undefined)
      : Promise.resolve();

    const imageUrls = [
      "/brand/haftech-logo.webp",
      ...HERO_STEPS.map((s) => s.posterSrc),
    ];

    let realLoaded = 0;
    // 5 critical images + 40 hero keyframes + 4 hero videos = 49 assets
    const totalAssets = imageUrls.length + 40 + HERO_STEPS.length;
    let realRatio = 0;
    const bumpLoaded = (count = 1) => {
      realLoaded += count;
      realRatio = Math.min(1, realLoaded / totalAssets);
    };

    const imagePromises = imageUrls.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new window.Image();
          img.onload = () => {
            bumpLoaded(1);
            if (typeof img.decode === "function") {
              img.decode().then(() => resolve()).catch(() => resolve());
            } else {
              resolve();
            }
          };
          img.onerror = () => {
            bumpLoaded(1);
            resolve();
          };
          img.src = src;
        })
    );

    let lastKeyframeCount = 0;
    const keyframesPromise = preloadAllHeroKeyframes((loaded) => {
      const delta = loaded - lastKeyframeCount;
      if (delta > 0) {
        lastKeyframeCount = loaded;
        bumpLoaded(delta);
      }
    });

    const videoPromises = HERO_STEPS.map(
      (step) =>
        new Promise<void>((resolve) => {
          const video = document.createElement("video");
          video.preload = "auto";
          video.muted = true;
          video.playsInline = true;
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            bumpLoaded(1);
            resolve();
          };
          video.oncanplaythrough = finish;
          video.onloadeddata = finish;
          video.onerror = finish;
          video.src = step.videoSrc;
          video.load();
          window.setTimeout(finish, 8000);
        })
    );

    let pageReady = false;
    Promise.all([fontsReady, keyframesPromise, ...imagePromises, ...videoPromises]).then(
      () => {
        pageReady = true;
      }
    );

    const slowTimer = window.setTimeout(() => {
      if (!cancelled && !exited) setSlowNotice(true);
    }, 3200);

    const triggerExit = () => {
      if (exited || cancelled) return;
      exited = true;
      hasCompletedIntro = true;
      setProgress(100);
      document.body.style.overflow = prevOverflow;

      window.setTimeout(() => {
        if (cancelled) return;
        setPhase("exiting");
        window.setTimeout(() => {
          if (!cancelled) setPhase("done");
        }, 560);
      }, 140);
    };

    let welcomeSet = false;
    let rafId = 0;
    const tick = (nowTs: number) => {
      if (cancelled || exited) return;

      if (!welcomeSet) {
        welcomeSet = true;
        setWelcome(buildPersonalizedWelcome(new Date()));
      }

      const elapsed = nowTs - startTime;
      const minRatio = Math.min(1, elapsed / minDuration);
      const targetProgress = pageReady
        ? Math.round(minRatio * 100)
        : Math.min(96, Math.round((realRatio * 0.88 + minRatio * 0.08) * 100));

      setProgress((prev) => Math.max(prev, targetProgress));

      if ((elapsed >= minDuration && pageReady) || elapsed >= maxDuration) {
        triggerExit();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    const hardCap = window.setTimeout(triggerExit, maxDuration + 100);

    return () => {
      cancelled = true;
      document.body.style.overflow = prevOverflow;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(hardCap);
      window.clearTimeout(slowTimer);
    };
  }, [reducedMotion]);

  if (phase === "done") return null;

  const isExiting = phase === "exiting";

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-[var(--bg)] text-[var(--text)] overflow-hidden select-none"
      style={{
        opacity: isExiting ? 0 : 1,
        transform: isExiting ? "scale(1.025)" : "scale(1)",
        transition:
          "opacity 520ms cubic-bezier(0.22, 1, 0.36, 1), transform 560ms cubic-bezier(0.22, 1, 0.36, 1)",
        pointerEvents: isExiting ? "none" : "auto",
      }}
      role="status"
      aria-live="polite"
      aria-label="Preparing HafTech studio"
    >
      {/* Soft ambient radial light behind the centerpiece */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[68vw] max-w-[680px] h-[44vh] max-h-[420px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(52, 76, 104, 0.11) 0%, rgba(217, 152, 95, 0.05) 48%, transparent 74%)",
          filter: "blur(48px)",
        }}
        aria-hidden="true"
      />

      {/* Top Clean Studio Strip (no location, date, or clock telemetry) */}
      <div className="wrap relative z-10 w-full pt-7 sm:pt-9 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-2)]">
        <span className="font-semibold text-[var(--ht-blue)]">HafTech</span>
        <span>Software Studio</span>
      </div>

      {/* Center Clean Glowing Logo (no dashed orbit!) + Personalized Greeting */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6">
        <div className="py-4">
          <Image
            src="/brand/haftech-logo.webp"
            alt="HafTech"
            width={230}
            height={44}
            priority
            className="preloader-logo-glow h-10 sm:h-12 w-auto object-contain"
          />
        </div>

        {/* Bold Personalized Greeting */}
        <p
          className="mt-5 text-[var(--text)] max-w-xl"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.5rem, 3.2vw, 2.4rem)",
            fontWeight: 500,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
          }}
        >
          {welcome.headline}{" "}
          <span className="text-[var(--ht-blue)]">{welcome.accent}</span>
        </p>

        {/* Hairline horizon progress bar directly under greeting */}
        <div className="mt-6 w-52 sm:w-72 h-[1.5px] bg-line overflow-hidden">
          <div
            className="h-full bg-[var(--ht-blue)] transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Bottom Editorial Counter */}
      <div className="wrap relative z-10 w-full pb-7 sm:pb-9 flex items-end justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-2)]">
          {progress >= 100
            ? "Ready"
            : slowNotice
              ? "Still connecting… almost ready"
              : progress >= 85
                ? "Almost there…"
                : progress >= 40
                  ? "Completing…"
                  : "Loading…"}
        </span>

        <span
          className="tabular-nums text-[var(--text)] leading-none"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2rem, 4.5vw, 3.5rem)",
            fontWeight: 400,
            letterSpacing: "-0.03em",
          }}
        >
          {String(progress).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
