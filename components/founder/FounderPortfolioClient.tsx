"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "@/lib/schema";
import { getProjectImage } from "@/lib/projectImages";
import { StatusTag } from "@/components/ui/StatusTag";

type SkillCategory = "All Skills" | "Frontend" | "Backend" | "Tools";

interface TechItem {
  name: string;
  category: Exclude<SkillCategory, "All Skills">;
  code: string;
  accent: string;
}

const SKILLS: TechItem[] = [
  // Frontend
  { name: "HTML5", category: "Frontend", code: "H5", accent: "#c2410c" },
  { name: "CSS3", category: "Frontend", code: "C3", accent: "#1d4ed8" },
  { name: "React", category: "Frontend", code: "⚛", accent: "#0284c7" },
  { name: "JavaScript", category: "Frontend", code: "JS", accent: "#ca8a04" },
  { name: "Tailwind CSS", category: "Frontend", code: "TW", accent: "#0ea5e9" },
  { name: "Next.js", category: "Frontend", code: "NX", accent: "#20221f" },
  { name: "TypeScript", category: "Frontend", code: "TS", accent: "#2563eb" },
  { name: "Vue.js", category: "Frontend", code: "VU", accent: "#059669" },

  // Backend
  { name: "Node.js", category: "Backend", code: "NJ", accent: "#15803d" },
  { name: "Express", category: "Backend", code: "EX", accent: "#344c68" },
  { name: "Python", category: "Backend", code: "PY", accent: "#2563eb" },
  { name: "PHP", category: "Backend", code: "PH", accent: "#4f46e5" },
  { name: "PostgreSQL", category: "Backend", code: "PG", accent: "#336791" },
  { name: "MySQL", category: "Backend", code: "MY", accent: "#0369a1" },
  { name: "MongoDB", category: "Backend", code: "MG", accent: "#16a34a" },
  { name: "Redis", category: "Backend", code: "RD", accent: "#dc2626" },
  { name: "REST APIs", category: "Backend", code: "AP", accent: "#344c68" },
  { name: "GraphQL", category: "Backend", code: "GQ", accent: "#db2777" },
  { name: "JWT Auth", category: "Backend", code: "JW", accent: "#7c3aed" },
  { name: "WebSockets", category: "Backend", code: "WS", accent: "#0f766e" },
  { name: "Microservices", category: "Backend", code: "MS", accent: "#344c68" },
  { name: "Firebase", category: "Backend", code: "FB", accent: "#d97706" },
  { name: "Ethers.js", category: "Backend", code: "ET", accent: "#4338ca" },
  { name: "IPFS", category: "Backend", code: "IP", accent: "#0d9488" },

  // Tools
  { name: "Git", category: "Tools", code: "GT", accent: "#dc2626" },
  { name: "VS Code", category: "Tools", code: "VS", accent: "#0284c7" },
  { name: "Docker", category: "Tools", code: "DK", accent: "#0369a1" },
  { name: "AWS", category: "Tools", code: "AW", accent: "#b45309" },
  { name: "Figma", category: "Tools", code: "FG", accent: "#7c3aed" },
  { name: "Vercel", category: "Tools", code: "▲", accent: "#20221f" },
  { name: "Netlify", category: "Tools", code: "NL", accent: "#0d9488" },
  { name: "Postman", category: "Tools", code: "PM", accent: "#ea580c" },
];

const CORE_COMPETENCIES = [
  {
    title: "React / Next.js",
    detail: "SSR, App Router architectures, client state, and accessible Core Web Vitals.",
  },
  {
    title: "Node.js / Express",
    detail: "Resilient REST APIs, webhook consumers, queues, and idempotent service layers.",
  },
  {
    title: "TypeScript / JavaScript / Python",
    detail: "End-to-end strict typing, Zod validation boundaries, and automation scripts.",
  },
  {
    title: "PostgreSQL / MongoDB / Firebase",
    detail: "Normalized schemas, ACID transactions, indexing, and real-time sync.",
  },
  {
    title: "AWS / Docker",
    detail: "Containerized services, CI/CD pipelines, and predictable cloud deployments.",
  },
  {
    title: "UI/UX & Scalable Architecture",
    detail: "Editorial typography, modular boundaries, and maintainable handover.",
  },
];

function TechMark({ item }: { item: TechItem }) {
  const s = { color: item.accent };
  switch (item.name) {
    case "React":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
            <ellipse cx="12" cy="12" rx="9" ry="3.8" />
            <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
          </svg>
        </span>
      );
    case "Next.js":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.7">
            <circle cx="12" cy="12" r="9" />
            <path d="M9 15.5V8.5L16.5 18" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15 8.5V13" strokeLinecap="round" />
          </svg>
        </span>
      );
    case "Node.js":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" strokeLinejoin="round" />
            <path d="M9.5 15V9L14.5 15V9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "TypeScript":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
            <path d="M7.5 10.5H12.5M10 10.5V16.5" strokeLinecap="round" />
            <path d="M14.5 15.5C15 16.2 16.8 16.5 17 15C17.2 13.7 14.5 13.6 14.7 12C14.9 10.8 16.6 10.8 17.2 11.4" strokeLinecap="round" />
          </svg>
        </span>
      );
    case "JavaScript":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
            <path d="M10.5 10.5V15.2C10.5 16.3 9.2 16.6 8.3 15.9" strokeLinecap="round" />
            <path d="M13.8 15.6C14.4 16.3 16.4 16.5 16.6 15C16.8 13.7 14 13.5 14.2 12C14.4 10.8 16.1 10.8 16.7 11.4" strokeLinecap="round" />
          </svg>
        </span>
      );
    case "Tailwind CSS":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
            <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.4 10.85 14.54 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.6 7.15 14.46 6 12 6Zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.4 16.85 9.54 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.6 13.15 9.46 12 7 12Z" />
          </svg>
        </span>
      );
    case "HTML5":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4.5 4L6 18.5L12 20.5L18 18.5L19.5 4H4.5Z" strokeLinejoin="round" />
            <path d="M15.5 8H8.8L9.2 11.8H14.8L14.3 15.6L12 16.3L9.7 15.6L9.5 14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "CSS3":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4.5 4L6 18.5L12 20.5L18 18.5L19.5 4H4.5Z" strokeLinejoin="round" />
            <path d="M8.5 8H15.5L15 12H9.5M14.8 12L14.3 15.6L12 16.3L9.7 15.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "Vue.js":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M3 5L12 20L21 5H16.5L12 12.8L7.5 5H3Z" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "Python":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M12 4C8.5 4 8.8 5.6 8.8 7V9H14V10H7C5 10 4.5 11.4 4.5 13.5C4.5 15.6 5 17 7 17H8.8V14.5C8.8 12.8 10.2 12 12 12H15.2C16.8 12 17.5 11 17.5 9V7C17.5 5 15.8 4 12 4Z" strokeLinejoin="round" />
            <circle cx="10.5" cy="6.6" r="0.8" fill="currentColor" stroke="none" />
          </svg>
        </span>
      );
    case "PostgreSQL":
    case "MySQL":
    case "MongoDB":
    case "Redis":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <ellipse cx="12" cy="6.5" rx="7" ry="2.8" />
            <path d="M5 6.5V17.5C5 19 8.1 20.3 12 20.3C15.9 20.3 19 19 19 17.5V6.5" />
            <path d="M5 12C5 13.5 8.1 14.8 12 14.8C15.9 14.8 19 13.5 19 12" />
          </svg>
        </span>
      );
    case "Docker":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="6" y="9" width="3" height="3" />
            <rect x="10" y="9" width="3" height="3" />
            <rect x="14" y="9" width="3" height="3" />
            <rect x="10" y="5" width="3" height="3" />
            <path d="M3 13.5H20C19.5 17 16.5 19 11.5 19C6 19 3.2 16.2 3 13.5Z" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "AWS":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M6.5 14.5C4.5 14.5 3.5 13.1 3.5 11.5C3.5 9.9 4.7 8.7 6.3 8.6C7 6.3 9.2 5 11.6 5C14.7 5 17.2 7.2 17.5 10C19.2 10.3 20.5 11.5 20.5 13.1C20.5 14.6 19.3 15.8 17.8 15.8" strokeLinecap="round" />
            <path d="M6 18.2C9.5 20.2 14.5 20.2 18.2 18" strokeLinecap="round" />
          </svg>
        </span>
      );
    case "Git":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="7" cy="6.5" r="2" />
            <circle cx="7" cy="17.5" r="2" />
            <circle cx="17" cy="12" r="2" />
            <path d="M7 8.5V15.5M7 9.5C9.5 9.5 14.5 9.5 15 12" />
          </svg>
        </span>
      );
    case "Figma":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9.5 4.5H14.5C15.9 4.5 17 5.6 17 7C17 8.4 15.9 9.5 14.5 9.5H9.5C8.1 9.5 7 8.4 7 7C7 5.6 8.1 4.5 9.5 4.5Z" />
            <path d="M9.5 9.5H12V14.5H9.5C8.1 14.5 7 13.4 7 12C7 10.6 8.1 9.5 9.5 9.5Z" />
            <path d="M9.5 14.5H12V17.5C12 18.9 10.9 20 9.5 20C8.1 20 7 18.9 7 17.5C7 16.1 8.1 14.5 9.5 14.5Z" />
            <circle cx="14.5" cy="12" r="2.5" />
          </svg>
        </span>
      );
    case "Vercel":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
            <polygon points="12,5 20.5,19 3.5,19" />
          </svg>
        </span>
      );
    case "GraphQL":
      return (
        <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)]" style={s}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="12,4 19,8 19,16 12,20 5,16 5,8" />
            <polygon points="12,4 19,16 5,16" />
          </svg>
        </span>
      );
    default:
      return (
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-[var(--bg)] font-mono text-[10px] font-bold tracking-tight"
          style={s}
        >
          {item.code}
        </span>
      );
  }
}

const PROJECT_FILTERS = ["All", "React", "Next.js", "Node.js", "TypeScript", "E-Commerce", "Web3"];

export function FounderPortfolioClient({ allRecords }: { allRecords: Project[] }) {
  const [skillTab, setSkillTab] = useState<SkillCategory>("All Skills");
  const [projectFilter, setProjectFilter] = useState<string>("All");

  const visibleSkills = useMemo(
    () => (skillTab === "All Skills" ? SKILLS : SKILLS.filter((s) => s.category === skillTab)),
    [skillTab]
  );

  const counts = useMemo(
    () => ({
      "All Skills": SKILLS.length,
      Frontend: SKILLS.filter((s) => s.category === "Frontend").length,
      Backend: SKILLS.filter((s) => s.category === "Backend").length,
      Tools: SKILLS.filter((s) => s.category === "Tools").length,
    }),
    []
  );

  const filteredProjects = useMemo(() => {
    if (projectFilter === "All") return allRecords;
    const f = projectFilter.toLowerCase();
    return allRecords.filter((p) => {
      const hay = `${p.title} ${p.category} ${p.summary} ${p.technologies.join(" ")}`.toLowerCase();
      if (f === "react") return hay.includes("react") || hay.includes("next.js");
      if (f === "e-commerce") return hay.includes("e-commerce") || hay.includes("commerce") || hay.includes("marketplace");
      return hay.includes(f);
    });
  }, [allRecords, projectFilter]);

  return (
    <>
      {/* Core Competencies (Zero % bars — pure engineering clarity + staggered motion) */}
      <section className="mt-20 pt-12 border-t border-line">
        <span className="label">Core Competencies</span>
        <h2 style={{ fontSize: "var(--step-4)", fontWeight: 500, marginTop: "var(--s-2)" }}>
          Engineering Pillars in Production
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_COMPETENCIES.map((c, idx) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -3 }}
              className="group border border-line border-t-2 border-t-[var(--ht-blue)]/75 bg-[var(--surface)] p-5 sm:p-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-[var(--ht-blue)]">
                  0{idx + 1}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ht-blue)]/40 group-hover:bg-[var(--ht-blue)] transition-colors" />
              </div>
              <h3
                className="mt-2.5 text-lg font-medium text-[var(--text)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {c.title}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
                {c.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Interactive Technical Skills Grid (Clean Logos, Zero %) */}
      <section className="mt-20 pt-12 border-t border-line">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="label">Technical Skills</span>
            <h2 style={{ fontSize: "var(--step-4)", fontWeight: 500, marginTop: "var(--s-2)" }}>
              Technologies &amp; tools I work with
            </h2>
          </div>

          <div
            className="inline-flex flex-wrap gap-1.5 border border-line bg-[var(--surface)] p-1"
            role="tablist"
            aria-label="Filter skills by category"
          >
            {(["All Skills", "Frontend", "Backend", "Tools"] as SkillCategory[]).map((tab) => {
              const active = skillTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSkillTab(tab)}
                  className="font-mono text-[11px] uppercase tracking-wider px-3 py-2 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? "var(--ht-blue)" : "transparent",
                    color: active ? "var(--ht-ivory)" : "var(--text-2)",
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {tab} ({counts[tab]})
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleSkills.map((item) => (
              <motion.div
                layout
                key={item.name}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -2 }}
                className="flex items-center gap-3 border border-line bg-[var(--surface)] px-3.5 py-3 hover:border-[var(--ht-blue)] shadow-2xs transition-colors"
              >
                <TechMark item={item} />
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-[var(--text)] truncate">
                    {item.name}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-2)]">
                    {item.category}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Filterable Digital Projects & Case Studies — Side-by-Side Architectural Pad Layout */}
      <section className="mt-20 pt-12 border-t border-line">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="label">Selected Digital Projects</span>
            <h2 style={{ fontSize: "var(--step-4)", fontWeight: 500, marginTop: "var(--s-2)" }}>
              Explore systems &amp; case studies
            </h2>
            <p className="mt-1 text-sm text-[var(--text-2)]">
              Filter across modern frameworks, architectures, and live deployments.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter projects by technology">
            {PROJECT_FILTERS.map((f) => {
              const active = projectFilter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setProjectFilter(f)}
                  className="font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 border transition-colors cursor-pointer"
                  style={{
                    borderColor: active ? "var(--ht-blue)" : "var(--line)",
                    backgroundColor: active ? "var(--ht-blue)" : "var(--surface)",
                    color: active ? "var(--ht-ivory)" : "var(--text-2)",
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((p, i) => {
              const img = getProjectImage(p.slug, p.title);
              const route = p.type === "work" ? `/work/${p.slug}` : `/projects/${p.slug}`;
              return (
                <motion.article
                  layout
                  key={p.slug}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
                  className="border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-5 sm:p-7 grid gap-6 lg:grid-cols-12 items-start shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="lg:col-span-5">
                    <Link
                      href={route}
                      className="block relative aspect-[16/10] w-full overflow-hidden border border-line bg-[var(--bg)] group"
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />
                    </Link>
                  </div>

                  <div className="lg:col-span-7 flex flex-col justify-between h-full">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="label text-xs">
                          {String(i + 1).padStart(2, "0")} · {p.category}
                        </span>
                        <StatusTag status={p.status} />
                      </div>

                      <h3
                        className="mt-3"
                        style={{
                          fontFamily: "var(--font-display)",
                          fontSize: "var(--step-3)",
                          fontWeight: 500,
                        }}
                      >
                        <Link
                          href={route}
                          className="hover:text-[var(--accent)] transition-colors no-underline text-[var(--text)]"
                        >
                          {p.title}
                        </Link>
                      </h3>

                      <p className="mt-2.5 text-sm text-[var(--text-2)] leading-relaxed max-w-2xl">
                        {p.summary}
                      </p>
                    </div>

                    <div>
                      {p.technologies.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                          {p.technologies.map((t) => (
                            <span
                              key={t}
                              className="label text-[11px] border border-line px-2 py-0.5 bg-[var(--bg)]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-6 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-4">
                          <Link
                            href={route}
                            className="label text-xs font-semibold inline-flex items-center gap-1.5 text-[var(--ht-blue)] hover:underline no-underline"
                          >
                            <span>{p.type === "work" ? "View specifications" : "Inspect architecture"} →</span>
                          </Link>
                          {p.links?.live ? (
                            <a
                              href={p.links.live}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="label text-xs inline-flex items-center gap-1 text-[var(--text-2)] hover:text-[var(--text)] no-underline"
                            >
                              Live ↗
                            </a>
                          ) : p.slug === "realtyintel" ? (
                            <span className="label text-[11px] text-[var(--ht-concrete)]">
                              Private preview on request
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="mt-8 border border-dashed border-line bg-[var(--surface)] px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[var(--text-2)]">
            <span className="font-mono font-semibold text-[var(--ht-blue)] uppercase tracking-wider mr-2">
              &amp; more
            </span>
            Showing verified public highlights from 34+ systems delivered — reach out for deeper private demos or technical case studies.
          </p>
          <Link
            href="#founder-contact"
            className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ht-blue)] hover:underline no-underline shrink-0"
          >
            Book a walkthrough ↓
          </Link>
        </div>
      </section>
    </>
  );
}
