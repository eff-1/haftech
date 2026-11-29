"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import type { ShowcaseProject } from "./showcaseData";

interface ActiveProjectInformationProps {
  project: ShowcaseProject;
}

/**
 * Top Header above the 3D Orbit Cylinder:
 * Displays the color-tinted sector pill (e.g., 01 · E-Commerce & Streetwear)
 * and the flagship case title (e.g., Deen Drip) centered right above the orbit.
 */
export function ActiveProjectHeader({ project }: ActiveProjectInformationProps) {
  const prefersReducedMotion = useReducedMotion();

  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div
      className="relative z-10 w-full max-w-3xl mx-auto text-center px-4"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={project.id}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
          transition={transition}
          className="flex flex-col items-center"
        >
          {/* Architectural Chamfered Corner-Cut Sector Tag (no capsule, no dots) */}
          <div
            className="inline-flex items-center gap-2.5 px-4 py-1.5 mb-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.15em] font-semibold"
            style={{
              color: project.accent,
              backgroundColor: "var(--surface)",
              borderLeft: `2px solid ${project.accent}`,
              borderRight: `2px solid ${project.accent}`,
              clipPath:
                "polygon(9px 0%, 100% 0%, 100% calc(100% - 9px), calc(100% - 9px) 100%, 0% 100%, 0% 9px)",
              boxShadow: `0 1px 10px ${project.accent}18`,
            }}
          >
            <span className="opacity-70">{project.num}</span>
            <span className="h-3 w-px bg-current opacity-30" aria-hidden="true" />
            <span>{project.sector}</span>
          </div>

          {/* Representative Case Title (Boska Editorial Serif) */}
          <h3
            className="text-[var(--text)]"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2.1rem, 4.6vw, 3.6rem)",
              fontWeight: 500,
              lineHeight: 1.0,
              letterSpacing: "-0.02em",
            }}
          >
            {project.name}
          </h3>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/**
 * Bottom Info underneath the 3D Orbit Cylinder:
 * Displays the concise About description, year/category, and action links.
 */
export function ActiveProjectInformation({ project }: ActiveProjectInformationProps) {
  const prefersReducedMotion = useReducedMotion();

  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div
      className="relative z-10 w-full max-w-2xl mx-auto text-center px-4"
      role="region"
      aria-label={`About ${project.name}`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={project.id}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
          transition={transition}
          className="flex flex-col items-center"
        >
          {/* Clean centered description — lighter & more breathable on mobile */}
          <p className="text-[13px] sm:text-base text-[var(--text)]/90 max-w-[34ch] sm:max-w-xl leading-relaxed">
            {project.description}
          </p>

          {/* Subtle metadata & understated CTA row */}
          <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-2)] font-medium">
              {project.year} / {project.categories[0]}
            </span>

            {project.href && (
              <Link
                href={project.href}
                prefetch={false}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider border-b border-[var(--text)]/45 pb-0.5 hover:border-[var(--text)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
                style={{ color: "var(--text)", minHeight: 34 }}
              >
                <span>Explore Case</span>
                <span aria-hidden="true">↗</span>
              </Link>
            )}

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider border-b pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
                style={{
                  color: project.accent,
                  borderColor: `${project.accent}60`,
                  minHeight: 34,
                }}
              >
                <span>Visit {project.domainLabel}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
