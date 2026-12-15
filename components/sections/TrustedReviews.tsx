"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { ClientReview, PartnerBrand } from "@/lib/schema";
import { SectionStrip } from "@/components/ui/SectionStrip";

interface ReviewSlide {
  id: string;
  name: string;
  role: string;
  location: string;
  language: "en" | "de";
  quote: string;
  altQuote?: string;
  avatarVariant: "rofiat-hijab" | "lukas-suit" | "hannah-suit" | "uk-flag";
  avatarUrl?: string;
}

const DEFAULT_SLIDES: ReviewSlide[] = [
  {
    id: "rev-rofiat",
    name: "Rofiat A.O.",
    role: "Founder, Apparel & Tailoring Brand",
    location: "Lagos, Nigeria",
    language: "en",
    avatarVariant: "rofiat-hijab",
    avatarUrl: "/brand/reviews/rofiat.jpg",
    quote:
      "Moving out of scattered Instagram DMs into a fast, searchable storefront changed how customers order. Every category, style filter, and WhatsApp inquiry works seamlessly on mobile.",
  },
  {
    id: "rev-lukas",
    name: "Lukas Weber",
    role: "Managing Director, Property Advisory",
    location: "Erfurt, Germany",
    language: "de",
    avatarVariant: "lukas-suit",
    avatarUrl: "/brand/reviews/lukas.jpg",
    quote:
      "Structured regional property directories, crisp financing calculators, and reliable asynchronous engineering across time zones — delivered exactly as scoped.",
    altQuote:
      "Strukturierte regionale Immobilienverzeichnisse, präzise Finanzierungsrechner und zuverlässige Zusammenarbeit über Zeitzonen hinweg — exakt wie geplant geliefert.",
  },
  {
    id: "rev-hannah",
    name: "Hannah Adeyemi",
    role: "Operations & Product Lead",
    location: "London & Lagos",
    language: "en",
    avatarVariant: "hannah-suit",
    avatarUrl: "/brand/reviews/hannah.jpg",
    quote:
      "Clear weekly milestones, solid PostgreSQL data boundaries, and code our internal team can actually maintain after hand-over.",
  },
  {
    id: "rev-james",
    name: "James Ellington",
    role: "Head of Sales",
    location: "United Kingdom",
    language: "en",
    avatarVariant: "uk-flag",
    quote:
      "The automation has transformed how we manage operations and sales. From automated follow-ups to smarter lead management, everything runs more efficiently. We've seen our monthly sales double since implementation. Truly impressive work.",
  },
];

function HumanPortrait({
  variant,
  avatarUrl,
  name,
}: {
  variant: ReviewSlide["avatarVariant"];
  avatarUrl?: string;
  name: string;
}) {
  if (variant === "uk-flag") {
    return (
      <div
        className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden border border-line bg-[#012169] flex items-center justify-center select-none"
        onContextMenu={(e) => e.preventDefault()}
        aria-label="United Kingdom flag"
      >
        <svg viewBox="0 0 60 30" className="h-full w-full object-cover pointer-events-none">
          <clipPath id="uk-clip">
            <path d="M0,0 v30 h60 v-30 z" />
          </clipPath>
          <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="4" clipPath="url(#uk-clip)" />
          <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
          <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
        </svg>
      </div>
    );
  }

  if (avatarUrl) {
    return (
      <div
        className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden border border-line bg-[var(--bg)] select-none"
        onContextMenu={(e) => e.preventDefault()}
      >
        <Image
          src={avatarUrl}
          alt={name}
          fill
          sizes="64px"
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          className="object-cover select-none pointer-events-none"
        />
        <div
          className="absolute inset-0 z-10"
          onContextMenu={(e) => e.preventDefault()}
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden border border-line bg-[var(--bg)] flex items-center justify-center select-none"
      aria-hidden="true"
    >
      <span className="font-mono text-xs font-semibold text-[var(--ht-blue)]">
        {name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()}
      </span>
    </div>
  );
}

export function TrustedReviews({
  reviews,
  partners,
}: {
  reviews: ClientReview[];
  partners: PartnerBrand[];
}) {
  const cmsPublished = reviews.filter((r) => r.published && r.quote.trim().length > 0);
  const slides: ReviewSlide[] =
    cmsPublished.length > 0
      ? cmsPublished.map((r, i) => ({
          id: r.id,
          name: r.clientName,
          role: `${r.role} · ${r.company}`,
          location: r.location,
          language: r.language,
          quote: r.quote,
          altQuote: r.translatedQuote,
          avatarUrl: r.avatarUrl,
          avatarVariant: (["rofiat-hijab", "lukas-suit", "hannah-suit", "uk-flag"] as const)[
            i % 4
          ],
        }))
      : DEFAULT_SLIDES;

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showAltLang, setShowAltLang] = useState(true);

  const safeIdx = index % slides.length;
  const active = slides[safeIdx];

  const step = (delta: number) => {
    setDirection(delta);
    setIndex((prev) => (prev + delta + slides.length) % slides.length);
  };

  // Only clean partner brand logos (max 4 uploaded brands or admin-added logo partners)
  const activePartners = partners.filter((p) => p.visible);
  const marqueeLogos = [...activePartners, ...activePartners, ...activePartners, ...activePartners];

  return (
    <section
      id="trusted-reviews"
      className="relative z-20 border-b border-line bg-[var(--bg)]/90 py-16 sm:py-24 overflow-x-clip"
      aria-labelledby="reviews-h2"
    >
      <div className="wrap">
        <SectionStrip n="07" name="Client Reviews · Trusted Brands" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2
              id="reviews-h2"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--step-4)",
                fontWeight: 500,
                lineHeight: 1.08,
              }}
            >
              People behind the products we ship.
            </h2>
            <p className="mt-2.5 text-sm text-[var(--text-2)] max-w-2xl leading-relaxed">
              Working with founders and technical operators across Nigeria and Europe.
            </p>
          </div>
        </div>

        {/* Stacked Card Deck Carousel with Next/Prev Controls & Stars */}
        <div className="mt-10 max-w-4xl mx-auto relative pb-6">
          {/* Subtle stacked background cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 sm:inset-x-6 top-3 bottom-2 border border-line bg-[var(--surface)]/70 shadow-xs"
            style={{ transform: "scale(0.96) translateY(10px)" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 sm:inset-x-12 top-5 bottom-0 border border-line bg-[var(--surface)]/45"
            style={{ transform: "scale(0.92) translateY(20px)" }}
          />
          <div className="relative overflow-hidden border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-6 sm:p-10 shadow-sm">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={active.id}
                custom={direction}
                initial={{ opacity: 0, y: direction > 0 ? 28 : -28, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: direction > 0 ? -32 : 32, scale: 0.96 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
                  <div className="flex items-center gap-4">
                    <HumanPortrait
                      variant={active.avatarVariant}
                      avatarUrl={active.avatarUrl}
                      name={active.name}
                    />
                    <div>
                      <p
                        className="text-lg sm:text-xl font-medium text-[var(--text)]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {active.name}
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--text-2)]">{active.role}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ht-blue)] mt-0.5">
                        {active.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center">
                    <div className="flex items-center gap-0.5 text-[var(--ht-blue)]" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }).map((_, sIdx) => (
                        <Star key={sIdx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    {active.altQuote && (
                      <button
                        type="button"
                        onClick={() => setShowAltLang((v) => !v)}
                        className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 border border-line bg-[var(--bg)] text-[var(--ht-blue)] cursor-pointer"
                      >
                        {showAltLang ? "DE → EN" : "EN → DE"}
                      </button>
                    )}
                  </div>
                </div>

                <blockquote className="m-0 pt-6">
                  <p className="text-base sm:text-xl text-[var(--text)] leading-relaxed font-sans">
                    &ldquo;{showAltLang && active.altQuote ? active.altQuote : active.quote}&rdquo;
                  </p>
                </blockquote>
              </motion.div>
            </AnimatePresence>

            {/* Bottom Navigation Bar: Stars / Progress Dots + Prev & Next Buttons */}
            <div className="mt-8 pt-5 border-t border-line flex items-center justify-between gap-4">
              <div className="flex items-center gap-2" role="tablist" aria-label="Select review">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIdx}
                    aria-label={`View review by ${s.name}`}
                    onClick={() => {
                      setDirection(idx > safeIdx ? 1 : -1);
                      setIndex(idx);
                    }}
                    className="h-2 transition-all cursor-pointer"
                    style={{
                      width: idx === safeIdx ? 28 : 8,
                      backgroundColor: idx === safeIdx ? "var(--ht-blue)" : "var(--line)",
                    }}
                  />
                ))}
                <span className="ml-2 font-mono text-[11px] text-[var(--text-2)]">
                  0{safeIdx + 1} / 0{slides.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous review"
                  className="inline-flex h-10 w-10 items-center justify-center border border-line bg-[var(--bg)] hover:border-[var(--ht-blue)] text-[var(--text)] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next review"
                  className="inline-flex h-10 px-4 items-center gap-1.5 border border-[var(--ht-blue)] bg-[var(--ht-blue)] text-[var(--ht-ivory)] font-mono text-xs uppercase tracking-wider cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Floating "Trusted By" Partner Logos Only (Non-Clickable Continuous Horizontal Motion) */}
        {activePartners.length > 0 && (
          <div className="mt-14">
            <p className="text-center font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--text-2)] mb-6">
              Trusted By Brands
            </p>

            <div className="relative overflow-hidden py-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-14 sm:w-28 z-10 bg-gradient-to-r from-[var(--bg)] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-14 sm:w-28 z-10 bg-gradient-to-l from-[var(--bg)] to-transparent"
              />

              <motion.div
                className="flex items-center gap-14 sm:gap-24 w-max px-6 select-none"
                animate={{ x: ["0%", "-25%"] }}
                transition={{
                  repeat: Infinity,
                  repeatType: "loop",
                  duration: 22,
                  ease: "linear",
                }}
              >
                {marqueeLogos.map((partner, idx) => (
                  <div
                    key={`${partner.id}-${idx}`}
                    className="relative h-10 sm:h-12 w-28 sm:w-36 shrink-0 opacity-80"
                  >
                    <Image
                      src={partner.logoUrl}
                      alt={partner.name}
                      fill
                      sizes="160px"
                      className="object-contain pointer-events-none"
                    />
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
