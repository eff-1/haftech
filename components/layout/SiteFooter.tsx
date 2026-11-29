import Link from "next/link";
import Image from "next/image";
import { nav } from "@/content/copy";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="wrap section" style={{ paddingBlock: "var(--s-8)" }}>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" aria-label="HafTech — Home" className="inline-flex items-center">
            <Image
              src="/brand/haftech-logo.webp"
              alt="HafTech"
              width={132}
              height={25}
              className="h-6 w-auto object-contain"
            />
          </Link>
          <span className="h-3.5 w-px bg-line hidden sm:inline-block" aria-hidden="true" />
          <p className="label">Independent software studio</p>
        </div>
        <nav aria-label="Footer">
          <ul style={{ listStyle: "none", margin: "var(--s-5) 0", padding: 0, display: "flex", flexWrap: "wrap", gap: "var(--s-2) var(--s-5)" }}>
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} style={{ display: "inline-flex", alignItems: "center", minHeight: 48 }}>{n.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/privacy" style={{ display: "inline-flex", alignItems: "center", minHeight: 48 }}>Privacy</Link>
            </li>
          </ul>
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-6 border-t border-line text-xs">
          <p className="label">© {new Date().getFullYear()} HafTech · All rights reserved</p>
          <a
            href="mailto:haftechhq@gmail.com"
            className="hover:text-[var(--accent)] font-mono text-[var(--text-2)]"
          >
            haftechhq@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}

