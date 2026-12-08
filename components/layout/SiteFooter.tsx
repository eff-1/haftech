import Link from "next/link";
import Image from "next/image";
import { nav, copy } from "@/content/copy";

export function SiteFooter() {
  const studioLinks = nav.slice(0, 4); // Work, Projects, Services, Approach
  const connectLinks = nav.slice(4); // Founder, Contact

  return (
    <footer className="relative z-30 border-t border-line bg-[var(--surface)] text-[var(--text)]">
      <div className="wrap py-14 sm:py-20">
        {/* Main Editorial Multi-Column Grid */}
        <div className="grid gap-12 lg:grid-cols-12 items-start">
          {/* Column 1: Brand Statement & Direct Contact */}
          <div className="lg:col-span-5 space-y-5">
            <Link href="/" aria-label="HafTech — Home" className="inline-flex items-center">
              <Image
                src="/brand/haftech-logo.webp"
                alt="HafTech"
                width={150}
                height={29}
                className="h-6 sm:h-7 w-auto object-contain"
              />
            </Link>

            <p className="text-sm sm:text-base text-[var(--text-2)] max-w-md leading-relaxed">
              {copy.description}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <a
                href="mailto:haftechhq@gmail.com"
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--ht-blue)] hover:text-[var(--text)] border-b border-[var(--ht-blue)]/40 hover:border-[var(--text)] pb-0.5 transition-colors no-underline"
              >
                <span>haftechhq@gmail.com</span>
                <span aria-hidden="true">↗</span>
              </a>

              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-2)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ht-blue)]" aria-hidden="true" />
                Remote &amp; Global
              </span>
            </div>
          </div>

          {/* Column 2: Studio Navigation */}
          <div className="lg:col-span-3 lg:col-start-7">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ht-blue)] mb-4">
              Studio
            </p>
            <nav aria-label="Footer studio navigation">
              <ul className="space-y-2.5" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {studioLinks.map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      className="inline-flex items-center text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Column 3: Connect & Legal */}
          <div className="lg:col-span-3">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ht-blue)] mb-4">
              Connect
            </p>
            <nav aria-label="Footer connect navigation">
              <ul className="space-y-2.5" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {connectLinks.map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      className="inline-flex items-center text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="https://linkedin.com/in/fsdev-faruq"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                  >
                    <span>LinkedIn</span>
                    <span className="text-xs text-[var(--text-2)]" aria-hidden="true">↗</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com/faruq_dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                  >
                    <span>X / Twitter</span>
                    <span className="text-xs text-[var(--text-2)]" aria-hidden="true">↗</span>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        {/* Bottom Architectural Copyright & Legal Strip */}
        <div className="mt-12 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-2)]">
            © {new Date().getFullYear()} HafTech Studio · Engineered by Faruq Ariyo
          </p>

          <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-wider">
            <Link
              href="/privacy"
              className="text-[var(--text-2)] hover:text-[var(--text)] transition-colors no-underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/contact"
              className="text-[var(--ht-blue)] font-semibold hover:text-[var(--text)] transition-colors no-underline"
            >
              Start a Project →
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
