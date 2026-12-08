
import Link from "next/link";
import Image from "next/image";
import { founderIntro } from "@/content/copy";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { ImageMask } from "@/components/motion/ImageMask";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";

export function FounderIntro() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-[var(--bg)]" aria-labelledby="founder-h2">
      {/* Bounded Organic Amoeba Accent */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 600 600"
          className="ambient-curve-drift absolute -right-16 bottom-6 w-[230px] sm:w-[360px] h-auto opacity-[0.075]"
          fill="none"
        >
          <path
            d="M440,32 C542,78 588,214 552,332 C516,450 384,548 258,524 C146,502 64,412 88,296 C112,182 192,164 268,94 C332,34 374,-2 440,32 Z"
            fill="var(--ht-blue)"
          />
        </svg>
      </div>

      <div className="wrap section defer relative z-10">
        <RevealOnScroll>
          <SectionStrip n="06" name="Leadership · Founder" />
        </RevealOnScroll>

        <div className="grid gap-10 lg:gap-12 lg:grid-cols-12 items-center mt-4">
          <RevealOnScroll className="lg:col-span-4">
            <ImageMask aspectRatio="4 / 5" className="border border-line bg-surface relative overflow-hidden shadow-md rounded-xs">
              <Image
                src="/media/founder-portrait.jpg"
                alt="Faruq Ariyo — Founder & Systems Engineer at HafTech"
                fill
                sizes="(max-width: 1024px) 100vw, 35vw"
                className="object-cover object-center grayscale hover:grayscale-0 transition-all duration-700 ease-out"
              />
            </ImageMask>
          </RevealOnScroll>

          <RevealOnScroll delayMs={80} className="lg:col-span-7 lg:col-start-6">
            <span className="label text-xs">FOUNDER &amp; ENGINEERING LEAD</span>
            <h2 id="founder-h2" style={{ fontSize: "var(--step-4)", fontWeight: 500, lineHeight: 1.15, marginTop: "var(--s-3)" }}>
              {founderIntro.pull}
            </h2>
            <p className="text-[var(--text-2)] leading-relaxed" style={{ marginTop: "var(--s-4)", maxWidth: "54ch" }}>
              {founderIntro.text}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/founder"
                className="btn text-xs font-mono inline-flex items-center gap-2 uppercase tracking-wider"
                style={{ minHeight: 44, paddingInline: "var(--s-5)", textDecoration: "none" }}
              >
                <span>Founder Portfolio &amp; Stack</span>
                <span>→</span>
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
