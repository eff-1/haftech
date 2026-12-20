"use client";

import React, { useEffect, useRef } from "react";

export const HERO_FRAME_COUNT = 120;
const FRAME_STRIDE = 3; // 40 evenly-spaced keyframes (~780 KB total instead of 2.53 MB / 120 requests)

function frameUrl(index: number): string {
  const clamped = Math.max(0, Math.min(HERO_FRAME_COUNT - 1, index));
  return `/media/hero-frames/frame_${String(clamped).padStart(3, "0")}.webp`;
}

// Build ordered 40-frame keyframe list (0, 3, 6, ..., 117, 119)
const KEYFRAME_INDICES: number[] = [];
for (let i = 0; i < HERO_FRAME_COUNT; i += FRAME_STRIDE) {
  KEYFRAME_INDICES.push(i);
}
if (KEYFRAME_INDICES[KEYFRAME_INDICES.length - 1] !== HERO_FRAME_COUNT - 1) {
  KEYFRAME_INDICES.push(HERO_FRAME_COUNT - 1);
}

// Shared module-level frame cache so resizing / viewport switches never re-download frames
const globalImages: (HTMLImageElement | null)[] = new Array(HERO_FRAME_COUNT).fill(null);
const globalLoaded: boolean[] = new Array(HERO_FRAME_COUNT).fill(false);
let loaderStarted = false;
let preloadPromise: Promise<void> | null = null;

/**
 * Eagerly preloads all 40 hero keyframes into memory so scroll-scrubbing
 * never stalls or conflicts on slower connections.
 */
export function preloadAllHeroKeyframes(
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (preloadPromise) return preloadPromise;

  loaderStarted = true;
  const total = KEYFRAME_INDICES.length;
  let doneCount = 0;

  // Priority queue: frame 0 first, then the 4 story anchors, then remaining stride-3 keyframes
  const order: number[] = [];
  const seen = new Set<number>();
  const push = (idx: number) => {
    if (idx >= 0 && idx < HERO_FRAME_COUNT && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };
  push(0);
  [30, 60, 90, 119].forEach(push);
  for (let i = 0; i < KEYFRAME_INDICES.length; i++) push(KEYFRAME_INDICES[i]);

  preloadPromise = new Promise<void>((resolve) => {
    let cursor = 0;
    const CONCURRENCY = 6;

    const markDone = () => {
      doneCount++;
      if (onProgress) onProgress(doneCount, total);
      if (doneCount >= total) resolve();
    };

    const pump = () => {
      if (cursor >= order.length) return;
      const idx = order[cursor++];
      if (globalLoaded[idx] && globalImages[idx]) {
        markDone();
        pump();
        return;
      }
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        globalImages[idx] = img;
        globalLoaded[idx] = true;
        markDone();
        pump();
      };
      img.onerror = () => {
        markDone();
        pump();
      };
      img.src = frameUrl(idx);
    };

    for (let k = 0; k < CONCURRENCY; k++) pump();
  });

  return preloadPromise;
}

function startProgressiveFrameLoader(onAnyFrameLoaded?: () => void) {
  if (loaderStarted || typeof window === "undefined") return;
  preloadAllHeroKeyframes(() => {
    if (onAnyFrameLoaded) onAnyFrameLoaded();
  });
}

function findNearestLoaded(target: number): HTMLImageElement | null {
  if (globalLoaded[target] && globalImages[target]) return globalImages[target];
  for (let offset = 1; offset < HERO_FRAME_COUNT; offset++) {
    if (target - offset >= 0 && globalLoaded[target - offset] && globalImages[target - offset]) {
      return globalImages[target - offset];
    }
    if (target + offset < HERO_FRAME_COUNT && globalLoaded[target + offset] && globalImages[target + offset]) {
      return globalImages[target + offset];
    }
  }
  return null;
}

interface ScrollFrameCanvasProps {
  progressRef: React.MutableRefObject<number>;
  className?: string;
  ariaLabel: string;
}

export function ScrollFrameCanvas({
  progressRef,
  className = "",
  ariaLabel,
}: ScrollFrameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // alpha: true so the canvas stays transparent (never paints a black box!) over the instant fallback <img>
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let lastDrawnImg: HTMLImageElement | null = null;
    let displayedFrame = progressRef.current * (HERO_FRAME_COUNT - 1);

    const drawCover = (img: HTMLImageElement) => {
      const w = canvas.width;
      const h = canvas.height;
      if (w === 0 || h === 0 || !img.naturalWidth || !img.naturalHeight) return;

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = w / h;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (imgRatio > canvasRatio) {
        sw = img.naturalHeight * canvasRatio;
        sx = (img.naturalWidth - sw) * 0.5;
      } else {
        sh = img.naturalWidth / canvasRatio;
        sy = (img.naturalHeight - sh) * 0.5;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      lastDrawnImg = null;
      const img = findNearestLoaded(Math.round(displayedFrame));
      if (img) {
        drawCover(img);
        lastDrawnImg = img;
      }
    };

    resize();
    startProgressiveFrameLoader(() => {
      if (disposed) return;
      const img = findNearestLoaded(Math.round(displayedFrame));
      if (img && img !== lastDrawnImg) {
        drawCover(img);
        lastDrawnImg = img;
      }
    });

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const tick = () => {
      if (disposed) return;

      const targetFrame = Math.max(
        0,
        Math.min(HERO_FRAME_COUNT - 1, progressRef.current * (HERO_FRAME_COUNT - 1))
      );

      // Silky frame damping that snaps cleanly when scroll stops
      const diff = targetFrame - displayedFrame;
      if (Math.abs(diff) < 0.08) {
        displayedFrame = targetFrame;
      } else {
        displayedFrame += diff * 0.28;
      }

      const frameIdx = Math.round(displayedFrame);
      const img = findNearestLoaded(frameIdx);
      // Compare actual Image reference so newly arrived closer frames ALWAYS paint immediately
      if (img && img !== lastDrawnImg) {
        drawCover(img);
        lastDrawnImg = img;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      ro.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [progressRef]);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[var(--bg)] ${className}`}>
      {/* Instant LCP fallback frame 0 visible immediately before canvas draws */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/media/hero-frames/frame_000.webp"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={ariaLabel}
        className="relative z-10 block h-full w-full"
      />
    </div>
  );
}
