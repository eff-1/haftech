"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { nav } from "@/content/copy";

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Track scroll for frosted top bar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll & close on Escape when mobile drawer is open
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed md:sticky top-0 inset-x-0 z-[60] transition-colors duration-250 border-b ${
          isScrolled || open
            ? "bg-[var(--bg)]/94 border-line shadow-2xs"
            : "bg-[var(--bg)]/86 md:bg-transparent border-line/65 md:border-line"
        }`}
        style={{
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        <div className="wrap flex items-center justify-between h-14 md:h-16">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="group inline-flex items-center no-underline py-1"
            aria-label="HafTech — Home"
          >
            <Image
              src="/brand/haftech-logo.webp"
              alt="HafTech"
              width={142}
              height={27}
              priority
              className="h-[19px] sm:h-5 md:h-7 w-auto object-contain transition-opacity duration-200 group-hover:opacity-80"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <nav aria-label="Primary">
              <ul
                className="flex items-center"
                style={{ gap: "var(--s-5)", listStyle: "none", margin: 0, padding: 0 }}
              >
                {nav
                  .filter((n) => n.href !== "/contact")
                  .map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      className="nav-link font-mono text-xs tracking-wide uppercase"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        minHeight: 48,
                        color: "var(--text)",
                        textDecoration: "none",
                      }}
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <Link
              href="/contact"
              className="btn text-xs font-mono tracking-wider uppercase shadow-xs hover:shadow-sm"
              style={{ minHeight: 38, paddingInline: "var(--s-4)", fontSize: "11px" }}
            >
              Contact ↗
            </Link>
          </div>

          {/* Mobile 2-Line Minimalist Menu Toggle */}
          <button
            type="button"
            className="md:hidden inline-flex flex-col items-center justify-center w-11 h-11 -mr-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
            style={{ background: "none", border: 0 }}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((prev) => !prev)}
          >
            <span
              aria-hidden="true"
              className="block w-5 h-[1.5px] bg-[var(--text)] transition-transform duration-250 ease-out"
              style={{
                transform: open ? "translateY(3.5px) rotate(45deg)" : "translateY(-3px)",
              }}
            />
            <span
              aria-hidden="true"
              className="block w-5 h-[1.5px] bg-[var(--text)] transition-transform duration-250 ease-out"
              style={{
                transform: open ? "translateY(2px) rotate(-45deg)" : "translateY(3px)",
              }}
            />
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Editorial Minimal Drawer (matching reference design) */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        aria-hidden={!open}
        className={`md:hidden fixed inset-0 z-[80] flex flex-col justify-between bg-[var(--bg)] text-[var(--text)] overflow-hidden transition-all duration-300 ease-out ${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-3 pointer-events-none"
        }`}
      >
        {/* Top Close Strip inside Drawer */}
        <div className="relative z-20 shrink-0 h-14 px-5 flex items-center justify-between border-b border-line bg-[var(--bg)]">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="inline-flex items-center no-underline"
            aria-label="HafTech — Home"
          >
            <Image
              src="/brand/haftech-logo.webp"
              alt="HafTech"
              width={110}
              height={21}
              className="h-[19px] w-auto object-contain"
            />
          </Link>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="inline-flex items-center justify-center w-11 h-11 -mr-2 cursor-pointer text-[var(--text-2)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
            style={{ background: "none", border: 0 }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M3 3L15 15M15 3L3 15"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Drawer Body with Diagonal Navy Corner Accents + Editorial Numbered Nav */}
        <div className="relative flex-1 flex flex-col justify-between px-6 pt-8 pb-7 overflow-y-auto">
          {/* Top-Right Navy Corner Triangle Accent */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 w-10 h-10 bg-[var(--ht-blue)]"
            style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%)" }}
          />

          {/* Bottom-Left Navy Corner Triangle Accent (just above bottom footer line) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[126px] left-0 w-10 h-10 bg-[var(--ht-blue)]"
            style={{ clipPath: "polygon(0 0, 0 100%, 100% 100%)" }}
          />

          {/* Clean Borderless Numbered Navigation List */}
          <nav aria-label="Mobile navigation" className="relative z-10 my-auto py-4">
            <ul className="space-y-2.5" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {nav.map((n, i) => {
                const isActive =
                  pathname === n.href || (n.href !== "/" && pathname?.startsWith(n.href));
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      tabIndex={open ? 0 : -1}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between py-2.5 no-underline group"
                    >
                      <span className="flex items-center gap-4">
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center justify-center w-5 text-sm font-mono transition-colors"
                          style={{ color: isActive ? "var(--ht-blue)" : "var(--ht-blue-hl)" }}
                        >
                          {isActive ? (
                            <span className="h-2 w-2 rounded-full bg-[var(--ht-blue)]" />
                          ) : (
                            "↗"
                          )}
                        </span>
                        <span
                          className="transition-colors group-hover:text-[var(--ht-blue)]"
                          style={{
                            fontFamily: "var(--font-body)",
                            fontSize: "clamp(1.38rem, 5.5vw, 1.7rem)",
                            fontWeight: isActive ? 600 : 500,
                            letterSpacing: "-0.015em",
                            color: isActive ? "var(--ht-blue)" : "var(--text)",
                          }}
                        >
                          {n.label}
                        </span>
                      </span>

                      <span
                        className="font-mono text-2xl font-light tracking-tight tabular-nums"
                        style={{ color: "rgba(32, 34, 31, 0.2)" }}
                      >
                        0{i + 1}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Bottom Chamfered Navy CTA Button + Minimal Email Line */}
          <div className="relative z-10 pt-4 border-t border-line flex flex-col items-center gap-4">
            <Link
              href="/contact"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 font-mono text-xs font-semibold uppercase tracking-[0.16em] bg-[var(--ht-blue)] hover:opacity-95 transition-opacity no-underline"
              style={{
                color: "var(--ht-ivory)",
                minHeight: 48,
                clipPath:
                  "polygon(12px 0%, 100% 0%, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0% 100%, 0% 12px)",
              }}
            >
              <span>Start a project</span>
              <span aria-hidden="true">↗</span>
            </Link>

            <a
              href="mailto:haftechhq@gmail.com"
              tabIndex={open ? 0 : -1}
              className="inline-flex items-center gap-2 font-mono text-xs text-[var(--text-2)] hover:text-[var(--ht-blue)] transition-colors no-underline pb-1"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>haftechhq@gmail.com</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
