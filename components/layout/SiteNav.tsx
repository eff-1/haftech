"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { nav } from "@/content/copy";

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Track scroll for desktop frosted transition
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll & support Escape key when mobile drawer is open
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
            ? "bg-[var(--bg)]/92 border-line shadow-2xs"
            : "bg-[var(--bg)]/82 md:bg-transparent border-line/60 md:border-line"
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
                {nav.map((n) => (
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

          {/* Mobile 2-Line Minimalist Menu Toggle (works reliably from any scroll position) */}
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

      {/* Mobile Full-Screen Drawer — Rendered OUTSIDE <header> so backdrop-filter
          never traps position:fixed when scrolled down the page */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        aria-hidden={!open}
        className={`md:hidden fixed inset-0 z-[80] flex flex-col justify-between bg-[var(--bg)] text-[var(--text)] px-6 pt-20 pb-10 transition-all duration-300 ease-out ${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-3 pointer-events-none"
        }`}
      >
        {/* Top Close Strip inside Drawer */}
        <div className="fixed top-0 inset-x-0 h-14 px-5 flex items-center justify-between border-b border-line/70 bg-[var(--bg)]">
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
            className="inline-flex flex-col items-center justify-center w-11 h-11 -mr-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ht-blue)]"
            style={{ background: "none", border: 0 }}
          >
            <span
              aria-hidden="true"
              className="block w-5 h-[1.5px] bg-[var(--text)]"
              style={{ transform: "translateY(1px) rotate(45deg)" }}
            />
            <span
              aria-hidden="true"
              className="block w-5 h-[1.5px] bg-[var(--text)]"
              style={{ transform: "translateY(-0.5px) rotate(-45deg)" }}
            />
          </button>
        </div>

        {/* Clean Spaced Navigation List */}
        <nav aria-label="Mobile navigation" className="mt-4">
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }} className="divide-y divide-line">
            {nav.map((n, i) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-4 no-underline group"
                >
                  <span
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "clamp(1.65rem, 6vw, 2.15rem)",
                      fontWeight: 500,
                      letterSpacing: "-0.02em",
                      color: "var(--text)",
                    }}
                  >
                    {n.label}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--ht-blue)] tracking-widest">
                    0{i + 1}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom Direct Studio CTA */}
        <div className="pt-6 border-t border-line flex flex-col gap-3">
          <Link
            href="/contact"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className="btn w-full justify-center text-xs font-mono uppercase tracking-widest"
          >
            Start a project ↗
          </Link>
          <p className="font-mono text-[11px] text-[var(--text-2)] text-center tracking-wider">
            haftechhq@gmail.com
          </p>
        </div>
      </div>
    </>
  );
}
