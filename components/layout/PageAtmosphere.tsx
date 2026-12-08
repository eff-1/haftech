import React from "react";

/**
 * Clean off-white (#f8f8f6) architectural studio drafting grid applied globally
 * behind every route so every page shares a bright, crisp off-white texture without
 * fixed overlays slicing awkwardly across section borders.
 */
export function PageAtmosphere() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle Architectural Drafting Grid */}
      <div
        className="absolute inset-0 opacity-[0.26]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)",
          backgroundSize: "clamp(36px, 5vw, 64px) clamp(36px, 5vw, 64px)",
        }}
      />

      {/* Top-Right Bounded Organic Studio Amoeba (visible across all routes) */}
      <svg
        viewBox="0 0 600 600"
        className="ambient-curve-drift absolute -right-24 sm:-right-16 top-[10vh] w-[260px] sm:w-[440px] h-auto opacity-[0.065]"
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

      {/* Bottom-Left Soft Slate-Navy Organic Amoeba (visible across all routes) */}
      <svg
        viewBox="0 0 600 600"
        className="ambient-curve-drift absolute -left-24 sm:-left-16 bottom-[6vh] w-[240px] sm:w-[400px] h-auto opacity-[0.055]"
        fill="none"
      >
        <path
          d="M140,68 C264,22 412,92 486,214 C554,326 522,478 394,524 C266,570 118,504 72,380 C26,256 36,106 140,68 Z"
          fill="var(--ht-blue)"
        />
        <path
          d="M196,114 C298,74 416,132 456,238 C494,340 442,462 340,490 C238,518 122,456 96,354 C70,252 106,150 196,114 Z"
          stroke="var(--ht-blue-hl)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
