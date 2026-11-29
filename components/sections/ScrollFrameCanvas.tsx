"use client";

import React, { useEffect, useRef } from "react";

export const HERO_FRAME_COUNT = 120;

function frameUrl(index: number): string {
  const clamped = Math.max(0, Math.min(HERO_FRAME_COUNT - 1, index));
  return `/media/hero-frames/frame_${String(clamped).padStart(3, "0")}.webp`;
}

// Shared module-level frame cache so resizing / viewport switches never re-download frames
const globalImages: (HTMLImageElement | null)[] = new Array(HERO_FRAME_COUNT).fill(null);
const globalLoaded: boolean[] = new Array(HERO_FRAME_COUNT).fill(false);
let loaderStarted = false;

function startProgressiveFrameLoader(onFirstFrame?: () => void) {
  if (loaderStarted || typeof window === "undefined") return;
  loaderStarted = true;

  // Priority queue: frame 0 first, then step anchors, then coarse stride 4, then fill-in frames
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
  for (let i = 0; i < HERO_FRAME_COUNT; i += 4) push(i);
  for (let i = 0; i < HERO_FRAME_COUNT; i += 2) push(i);
  for (let i = 0; i < HERO_FRAME_COUNT; i++) push(i);

  let cursor = 0;
  const CONCURRENCY = 6;

  const pump = () => {
    while (cursor < order.length) {
      const idx = order[cursor++];
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        globalImages[idx] = img;
        globalLoaded[idx] = true;
        if (idx === 0 && onFirstFrame) onFirstFrame();
        pump();
      };
      img.onerror = () => {
        pump();
      };
      img.src = frameUrl(idx);
      break;
    }
  };

  for (let k = 0; k < CONCURRENCY; k++) pump();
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
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let lastDrawnIdx = -1;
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
      lastDrawnIdx = -1;
      const img = findNearestLoaded(Math.round(displayedFrame));
      if (img) drawCover(img);
    };

    resize();
    startProgressiveFrameLoader(() => {
      if (!disposed && lastDrawnIdx < 0 && globalImages[0]) {
        drawCover(globalImages[0]);
        lastDrawnIdx = 0;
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

      // Gentle frame damping so rapid wheel ticks feel silky, snapping cleanly when scroll stops
      const diff = targetFrame - displayedFrame;
      if (Math.abs(diff) < 0.08) {
        displayedFrame = targetFrame;
      } else {
        displayedFrame += diff * 0.28;
      }

      const frameIdx = Math.round(displayedFrame);
      if (frameIdx !== lastDrawnIdx) {
        const img = findNearestLoaded(frameIdx);
        if (img) {
          drawCover(img);
          lastDrawnIdx = frameIdx;
        }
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
    <div className={`relative h-full w-full overflow-hidden bg-[#151715] ${className}`}>
      {/* Instant LCP fallback frame 0 before canvas first draw */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/media/hero-frames/frame_000.webp"
        alt=""
        aria-hidden="true"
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

