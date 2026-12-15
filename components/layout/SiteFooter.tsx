import Link from "next/link";
import Image from "next/image";
import { nav, copy } from "@/content/copy";
import { getSiteSettingsAsync } from "@/lib/content";

export async function SiteFooter() {
  const settings = await getSiteSettingsAsync();
  const studioLinks = nav.slice(0, 4); // Work, Projects, Services, Approach
  const connectLinks = nav.slice(4); // Founder, Contact
  const contactEmail = settings.contactEmail || "haftechhq@gmail.com";
  const linkedin = settings.socials.linkedin || "https://linkedin.com/in/fsdev-faruq";
  const xHandle = settings.socials.x || "https://x.com/faruq_dev";
  const github = settings.socials.github;
  const instagram = settings.socials.instagram;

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
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--ht-blue)] hover:text-[var(--text)] border-b border-[var(--ht-blue)]/40 hover:border-[var(--text)] pb-0.5 transition-colors no-underline"
              >
                <span>{contactEmail}</span>
                <span aria-hidden="true">↗</span>
              </a>

              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-2)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ht-blue)]" aria-hidden="true" />
                {settings.locationLabel || "Lagos, Nigeria · Remote Globally"}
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
                <li>
                  <Link
                    href="/lagos"
                    className="inline-flex items-center text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                  >
                    Nigeria &amp; Lagos
                  </Link>
                </li>
                <li>
                  <Link
                    href="/insights"
                    className="inline-flex items-center text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                  >
                    Insights
                  </Link>
                </li>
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
                    href={linkedin}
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
                    href={xHandle}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                  >
                    <span>X / Twitter</span>
                    <span className="text-xs text-[var(--text-2)]" aria-hidden="true">↗</span>
                  </a>
                </li>
                {github && (
                  <li>
                    <a
                      href={github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                    >
                      <span>GitHub</span>
                      <span className="text-xs text-[var(--text-2)]" aria-hidden="true">↗</span>
                    </a>
                  </li>
                )}
                {instagram && (
                  <li>
                    <a
                      href={instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                    >
                      <span>Instagram</span>
                      <span className="text-xs text-[var(--text-2)]" aria-hidden="true">↗</span>
                    </a>
                  </li>
                )}
                <li>
                  <a
                    href={`https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348128653553").replace(/[^\d]/g, "")}?text=${encodeURIComponent("Hi HafTech, I'd like to discuss a software project with your team.")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-[var(--text)] hover:text-[var(--ht-blue)] transition-colors no-underline py-1"
                  >
                    <span className="text-[var(--text)]">WhatsApp</span>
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
