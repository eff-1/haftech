import { SectionStrip } from "@/components/ui/SectionStrip";
import { VizWrapper } from "@/components/viz/VizWrapper";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";

export function Visualization() {
  return (
    <section
      className="relative border-b border-line bg-[var(--bg)] text-[var(--text)] py-16 sm:py-24 overflow-hidden"
      aria-labelledby="viz-h2"
    >
      {/* Subtle Architectural Drafting Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)",
          backgroundSize: "clamp(36px, 5vw, 64px) clamp(36px, 5vw, 64px)",
        }}
        aria-hidden="true"
      />

      {/* Bounded Organic Amoeba Accent */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 600 600"
          className="ambient-curve-drift absolute -right-20 top-12 w-[240px] sm:w-[380px] h-auto opacity-[0.075]"
          fill="none"
        >
          <path
            d="M440,32 C542,78 588,214 552,332 C516,450 384,548 258,524 C146,502 64,412 88,296 C112,182 192,164 268,94 C332,34 374,-2 440,32 Z"
            fill="var(--ht-blue)"
          />
        </svg>
      </div>

      <div className="wrap relative z-10">
        <RevealOnScroll>
          <SectionStrip n="04" name="Engineering Visualisation" />

          <div className="mt-6 mb-10 grid gap-6 lg:grid-cols-12 items-end">
            <div className="lg:col-span-7">
              <h2
                id="viz-h2"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "var(--step-5)",
                  lineHeight: 1.04,
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  color: "var(--text)",
                }}
              >
                How a product is structured
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="text-base sm:text-lg text-[var(--text-2)] leading-relaxed">
                Every product is an interconnected stack. Trace how requests travel from interface
                through identity, business logic, queues, and persistence.
              </p>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delayMs={80}>
          <VizWrapper />
        </RevealOnScroll>
      </div>
    </section>
  );
}
