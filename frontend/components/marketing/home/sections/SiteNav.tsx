import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { navLinks } from "../data";

export function SiteNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between px-6 lg:px-8">
        <a
          href="#home"
          className="flex items-center gap-2  text-xl font-bold"
        >
          <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
          Growthik Media
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-2 text-sm font-medium after:absolute after:bottom-0 after:start-0 after:h-0.5 after:w-0 after:bg-primary after:transition-all hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <Link
          href="#contact"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-600"
        >
          Free Strategy Call
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </header>
  );
}
