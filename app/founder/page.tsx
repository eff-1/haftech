import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { SectionStrip } from "@/components/ui/SectionStrip";
import { ImageMask } from "@/components/motion/ImageMask";
import { getAllProjects } from "@/lib/content";
import { JsonLd, getPersonJsonLd } from "@/components/seo/JsonLd";
import { FounderPortfolioClient } from "@/components/founder/FounderPortfolioClient";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://haftech.site";

export const metadata: Metadata = {
  title: "Faruq Ariyo O. — Full Stack Engineer & Founder of HafTech",
  description:
    "Passionate Full Stack Developer, Software Engineer & Tech Entrepreneur with 5+ years of experience leading HafTech.",
  alternates: {
    canonical: "/founder",
  },
  openGraph: {
    title: "Faruq Ariyo O. — Full Stack Engineer & Founder of HafTech",
    description:
      "Passionate Full Stack Developer, Software Engineer & Tech Entrepreneur with 5+ years of experience leading HafTech.",
    url: `${siteUrl}/founder`,
  },
};

export default function FounderPage() {
  const allRecords = getAllProjects();

  return (
    <div className="wrap section">
      <JsonLd data={getPersonJsonLd(siteUrl)} />
      <SectionStrip n="01" name="About Me · Founder & Engineering Lead" />

      {/* About Me Editorial Introduction */}
      <div className="grid gap-10 lg:gap-12 lg:grid-cols-12 items-start mt-4">
        <div className="lg:col-span-5">
          <ImageMask
            aspectRatio="4 / 5"
            className="border border-line bg-[var(--surface)] relative overflow-hidden shadow-md rounded-xs"
          >
            <Image
              src="/media/founder-portrait.jpg"
              alt="Faruq Ariyo O. — Founder & CEO of HafTech"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover object-center grayscale hover:grayscale-0 transition-all duration-700 ease-out"
            />
          </ImageMask>

          <div className="mt-5 border border-line bg-[var(--surface)] p-4 text-xs space-y-2">
            <div className="flex justify-between gap-2">
              <span className="label text-[11px]">Role</span>
              <span className="font-medium text-right" style={{ color: "var(--text)" }}>
                Founder &amp; CEO · HafTech
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="label text-[11px]">Experience</span>
              <span className="font-medium text-right" style={{ color: "var(--text)" }}>
                5+ Years (Full Stack &amp; Systems)
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="label text-[11px]">Direct Inbox</span>
              <a
                href="mailto:ariyofaruq1@gmail.com"
                className="hover:underline font-mono"
                style={{ color: "var(--text)" }}
              >
                ariyofaruq1@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--ht-blue)]">
            Full Stack Developer · Software Engineer · Tech Entrepreneur
          </span>

          <h1
            className="mt-3"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "var(--step-5)",
              fontWeight: 500,
              lineHeight: 1.05,
            }}
          >
            Faruq Ariyo O.
          </h1>

          <p
            className="mt-3 text-base sm:text-lg font-medium text-[var(--ht-blue)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Passionate developer creating innovative solutions with modern technologies.
          </p>

          <div className="mt-5 space-y-4 text-sm sm:text-base text-[var(--text)] leading-relaxed">
            <p>
              I am a passionate software engineer with over 5 years of experience specializing in
              full-stack web development. As the founder and CEO of HafTech, I lead a dynamic team
              in creating innovative digital solutions for clients across various industries.
            </p>
            <p className="text-[var(--text-2)]">
              My expertise spans modern frontend frameworks like React and Next.js, robust backend
              systems with Node.js and PHP, and scalable cloud infrastructure. I&apos;m committed to
              writing clean, maintainable code and creating exceptional user experiences that drive
              business growth.
            </p>
          </div>

          {/* Real Track Record Metrics */}
          <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-5 border-y border-line py-5">
            <div>
              <p
                className="text-2xl sm:text-3xl font-semibold text-[var(--text)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                34
              </p>
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[var(--text-2)] mt-1">
                Projects Delivered
              </p>
            </div>
            <div>
              <p
                className="text-2xl sm:text-3xl font-semibold text-[var(--text)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                26+
              </p>
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[var(--text-2)] mt-1">
                Happy Clients
              </p>
            </div>
            <div>
              <p
                className="text-2xl sm:text-3xl font-semibold text-[var(--ht-blue)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                5+
              </p>
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[var(--text-2)] mt-1">
                Years Experience
              </p>
            </div>
          </div>

          {/* Action Links + Socials */}
          <div className="mt-8 flex flex-wrap gap-3 items-center">
            <a
              href="/resume/Faruq-Ariyo-CV.pdf"
              download="Faruq-Ariyo-CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn text-xs font-mono uppercase tracking-wider inline-flex items-center gap-2"
              style={{ minHeight: 44, textDecoration: "none" }}
            >
              <span>Download Resume</span>
              <span aria-hidden="true">↓</span>
            </a>
            <a
              href="mailto:ariyofaruq1@gmail.com"
              className="btn btn-secondary text-xs font-mono inline-flex items-center gap-1.5"
              style={{ minHeight: 44, textDecoration: "none" }}
            >
              Email Me ↗
            </a>
            <a
              href="https://linkedin.com/in/fsdev-faruq"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary text-xs font-mono inline-flex items-center gap-1.5"
              style={{ minHeight: 44, textDecoration: "none" }}
            >
              LinkedIn ↗
            </a>
            <a
              href="https://x.com/faruq_dev"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary text-xs font-mono inline-flex items-center gap-1.5"
              style={{ minHeight: 44, textDecoration: "none" }}
            >
              X / Twitter ↗
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Core Competencies, Real-Logo Technical Stack (zero %) & Filterable Projects */}
      <FounderPortfolioClient allRecords={allRecords} />

      {/* Contact CTA */}
      <div className="mt-20 border border-line border-t-2 border-t-[var(--ht-blue)] bg-[var(--surface)] p-7 sm:p-9 max-w-3xl">
        <h2 style={{ fontSize: "var(--step-3)", fontWeight: 500 }}>
          Interested in collaborating or discussing an engagement?
        </h2>
        <p className="mt-2 text-sm text-[var(--text-2)]">
          Reach out through the studio contact channel with technical requirements or project context.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/contact" className="btn text-xs font-mono uppercase tracking-wider" style={{ textDecoration: "none" }}>
            Get in touch →
          </Link>
        </div>
      </div>
    </div>
  );
}
