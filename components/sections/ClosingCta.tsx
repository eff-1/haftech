import Link from "next/link";
import { copy } from "@/content/copy";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { ClosingBrief } from "@/components/sections/ClosingBrief";

export function ClosingCta() {
  // Contact channels come from env config, never invented.
  const email = process.env.CONTACT_TO_EMAIL;
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348128653553";

  return (
    <section
      id="closing-contact"
      className="relative z-30 overflow-hidden border-t border-line bg-[var(--bg)] text-[var(--text)]"
      aria-labelledby="closing-h2"
    >
      {/* Subtle Architectural Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)",
          backgroundSize: "clamp(36px, 5vw, 64px) clamp(36px, 5vw, 64px)",
        }}
        aria-hidden="true"
      />

      {/* Whisper-soft Slate-Navy Ambient Studio Curve */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 600 600"
          className="ambient-curve-drift absolute -right-24 -bottom-24 w-[380px] sm:w-[520px] h-auto opacity-[0.08]"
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
      </div>

      <div className="wrap section relative z-10">
        <SectionStrip n="08" name="Contact" />

        <div className="mt-6 max-w-3xl">
          <h2
            id="closing-h2"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "var(--step-6)",
              maxWidth: "14ch",
              lineHeight: 1.02,
              letterSpacing: "-0.025em",
              fontWeight: 500,
              color: "var(--text)",
            }}
          >
            {copy.closing}
          </h2>

          <p className="mt-4 text-base sm:text-lg text-[var(--text-2)] max-w-xl leading-relaxed">
            Custom software development, SaaS platforms, web applications, and API automation built
            from Lagos, Nigeria for local businesses and remote teams worldwide.
          </p>
          <p className="mt-2 font-mono text-xs text-[var(--text-2)]">
            <Link href="/lagos" className="text-[var(--ht-blue)] hover:underline no-underline">
              Lagos &amp; Nigeria Practice
            </Link>{" "}
            ·{" "}
            <Link href="/insights" className="text-[var(--ht-blue)] hover:underline no-underline">
              Engineering Insights
            </Link>
          </p>
        </div>

        <ClosingBrief directEmail={email} whatsappNumber={whatsapp} />
      </div>
    </section>
  );
}
