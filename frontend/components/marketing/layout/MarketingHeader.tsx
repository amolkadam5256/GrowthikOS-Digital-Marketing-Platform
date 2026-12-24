"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { BookOpen, ChevronDown, Code, HelpCircle, Map, Menu, Newspaper, Search, Sparkles, Users, X, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { openSiteSearch } from "@/components/providers/CommandPalette";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { products } from "@/lib/products-data";
import { solutions } from "@/lib/solutions-data";
import { cn } from "@/lib/utils";

type Item = { label: string; href: string; description: string; icon: LucideIcon };
type Section = { label: string; href: string; items?: Item[]; all?: string };

const resources: Item[] = [
  { label: "Blog", href: "/resources/blog", description: "Marketing insights & tips", icon: Newspaper },
  { label: "Documentation", href: "/resources/documentation", description: "Platform guides", icon: BookOpen },
  { label: "Tutorials", href: "/resources/tutorials", description: "Step-by-step learning", icon: Code },
  { label: "Help Center", href: "/resources/help-center", description: "FAQs & support", icon: HelpCircle },
  { label: "API Docs", href: "/resources/api-docs", description: "Developer documentation", icon: Code },
  { label: "Roadmap", href: "/resources/roadmap", description: "What's coming next", icon: Map },
  { label: "Release Notes", href: "/resources/release-notes", description: "Latest updates", icon: Sparkles },
  { label: "Community", href: "/resources/community", description: "Learn with other marketers.", icon: Users },
];

const nav: Section[] = [
  { label: "Overview", href: "/" },
  { label: "Products", href: "/products", all: "See all products", items: products.map((p) => ({ label: p.name, href: `/products/${p.slug}`, description: p.tagline, icon: p.icon })) },
  { label: "Solutions", href: "/solutions", all: "See all solutions", items: solutions.map((s) => ({ label: s.name, href: `/solutions/${s.slug}`, description: s.tagline, icon: s.icon })) },
  { label: "AI Agents", href: "/ai-agents" },
  { label: "Integrations", href: "/integrations" },
  { label: "Resources", href: "/resources", all: "See all resources", items: resources },
  { label: "Pricing", href: "/pricing" },
];

export function MarketingHeader() {
  const pathname = usePathname();
  const [top, setTop] = useState(true);
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setTop(y < 12));

  const close = () => { setMobile(false); setOpen(null); };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobile]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const section = nav.find((item) => item.label === open);

  return (
    <header
      ref={header}
      data-top={top && !open && !mobile}
      className="site-navy site-header sticky top-0 z-50"
      onMouseLeave={() => setOpen(null)}
      onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(null); }}
    >
      <div className="container-enterprise flex h-[4.5rem] items-center justify-between gap-4">
        <Link href="/" onClick={close} className="shrink-0"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center xl:flex">
          {nav.map((item) => {
            const look = cn("relative flex min-h-11 items-center gap-1 rounded-full px-3.5 text-[0.9375rem] font-medium transition-colors", active(item.href) || open === item.label ? "text-white" : "text-white/75 hover:text-white");
            const dot = active(item.href) && <motion.span layoutId="nav-active" className="absolute inset-x-3.5 bottom-1 h-0.5 rounded-full bg-(--ember)" />;
            return item.items ? (
              <button key={item.label} type="button" aria-expanded={open === item.label} onMouseEnter={() => setOpen(item.label)} onClick={(event) => setOpen(event.detail === 0 && open === item.label ? null : item.label)} className={look}>
                {item.label}<ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open === item.label && "rotate-180")} aria-hidden="true" />{dot}
              </button>
            ) : (
              <Link key={item.label} href={item.href} onMouseEnter={() => setOpen(null)} onClick={close} aria-current={pathname === item.href ? "page" : undefined} className={look}>{item.label}{dot}</Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-1">
          <button type="button" onClick={openSiteSearch} aria-label="Search the site" className="grid h-10 w-10 place-items-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white"><Search className="h-5 w-5" aria-hidden="true" /></button>
          <LanguageSwitcher className="rounded-full text-white/75 hover:bg-white/10 hover:text-white" />
          <Link href="/login" className="hidden min-h-11 items-center rounded-full px-4 text-[0.9375rem] font-medium text-white/85 hover:text-white xl:flex">Log in</Link>
          <Link href="/start-free-trial" className="hidden min-h-11 items-center rounded-full bg-white px-5 text-[0.9375rem] font-semibold text-[#0a1033] transition-colors hover:bg-[#dde3ff] sm:flex">Start free trial</Link>
          <button type="button" onClick={() => setMobile(!mobile)} aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} className="grid h-11 w-11 place-items-center rounded-full text-white hover:bg-white/10 xl:hidden">{mobile ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
        </div>
      </div>

      <AnimatePresence>
        {section?.items && !mobile && (
          <motion.div key="menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }} transition={{ duration: 0.2 }} className="site-navy absolute inset-x-0 top-full hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-border shadow-2xl xl:block" data-lenis-prevent>
            <div className="container-enterprise grid grid-cols-[14rem_1fr] gap-10 py-10">
              <div><p className="poster text-4xl">{section.label}</p><Link href={section.href} onClick={close} className="mt-4 inline-block font-semibold text-primary-400 hover:underline">{section.all}</Link></div>
              <ul className="grid grid-cols-3 gap-x-6 gap-y-1">
                {section.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={close} aria-current={pathname === item.href ? "page" : undefined} className="group flex items-start gap-4 rounded-xl p-3 transition-colors hover:bg-accent aria-[current=page]:bg-accent">
                      <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary-400 transition-transform group-hover:scale-110" aria-hidden="true" />
                      <span><span className="block font-semibold">{item.label}</span><span className="mt-0.5 block text-sm leading-5 text-muted-foreground">{item.description}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
        {mobile && (
          <motion.div key="mobile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="site-navy absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto xl:hidden" data-lenis-prevent>
            <nav aria-label="Mobile" className="container-enterprise pb-10">
              {nav.map((item) => (item.items ? <Fold key={item.label} section={item} onNavigate={close} /> : <Link key={item.label} href={item.href} onClick={close} className="poster block border-b border-border py-5 text-2xl">{item.label}</Link>))}
              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Link href="/start-free-trial" onClick={close} className="flex min-h-13 items-center justify-center rounded-full bg-primary px-6 py-3 text-center font-semibold text-white">Start free trial</Link>
                <Link href="/login" onClick={close} className="flex min-h-13 items-center justify-center rounded-full border border-input px-6 py-3 text-center font-semibold">Log in</Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Fold({ section, onNavigate }: { section: Section; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="poster flex w-full items-center justify-between py-5 text-start text-2xl">{section.label}<ChevronDown className={cn("h-5 w-5 transition-transform", open && "rotate-180")} aria-hidden="true" /></button>
      {open && (
        <ul className="grid grid-cols-1 gap-x-4 pb-4 sm:grid-cols-2">
          {[...section.items!, { label: section.all!, href: section.href, icon: null }].map((item) => (
            <li key={item.href}><Link href={item.href} onClick={onNavigate} className="flex min-h-12 items-center gap-3 py-2 text-foreground/85">{item.icon && <item.icon className="h-5 w-5 shrink-0 text-primary-400" aria-hidden="true" />}{item.label}</Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}
