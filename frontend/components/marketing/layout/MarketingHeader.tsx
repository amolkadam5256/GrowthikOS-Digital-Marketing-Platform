"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { openSiteSearch } from "@/components/providers/CommandPalette";
import { LanguageSwitcher } from "@/components/marketing/home/sections/LanguageSwitcher";
import {
  ChevronDown,
  Menu,
  X,
  MessageCircle,
  Mail,
  Users,
  Search,
  Megaphone,
  Share2,
  PieChart,
  Bot,
  Workflow,
  Globe,
  ClipboardList,
  Calendar,
  CreditCard,
  FileText,
  Building2,
  ShoppingBag,
  GraduationCap,
  Heart,
  Home,
  Factory,
  UtensilsCrossed,
  Landmark,
  Plane,
  Briefcase,
  BookOpen,
  HelpCircle,
  Code,
  Map,
  Sparkles,
  Newspaper,
  type LucideIcon,
} from "lucide-react";

type NavSection = {
  label: string;
  href?: string;
  children?: NavItem[];
};

type NavItem = {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
};

const productSections: NavSection = {
  label: "Products",
  children: [
    { label: "WhatsApp Automation", href: "/products/whatsapp", description: "Inbox, broadcasts, chatbot flows", icon: MessageCircle },
    { label: "Email Marketing", href: "/products/email", description: "Campaigns, drips, deliverability", icon: Mail },
    { label: "CRM", href: "/products/crm", description: "Pipeline, deals, contacts", icon: Users },
    { label: "SEO Platform", href: "/products/seo", description: "Rankings, audits, backlinks", icon: Search },
    { label: "Google Ads", href: "/products/google-ads", description: "Campaigns, keywords, ROAS", icon: Megaphone },
    { label: "Meta Ads", href: "/products/meta-ads", description: "Facebook & Instagram campaigns", icon: Share2 },
    { label: "Social Media", href: "/products/social-media", description: "Content planning & analytics", icon: Share2 },
    { label: "Analytics", href: "/products/analytics", description: "Unified cross-channel insights", icon: PieChart },
    { label: "AI Assistant", href: "/products/ai-assistant", description: "AI content, SEO, ad copy", icon: Bot },
    { label: "Automation", href: "/products/automation", description: "Visual workflow builder", icon: Workflow },
    { label: "Website Builder", href: "/products/website-builder", description: "Pages, themes, CMS", icon: Globe },
    { label: "Projects", href: "/products/projects", description: "Tasks, milestones, teams", icon: ClipboardList },
    { label: "Calendar", href: "/products/calendar", description: "Shared scheduling", icon: Calendar },
    { label: "Invoices", href: "/products/invoices", description: "Billing & payments", icon: CreditCard },
    { label: "Knowledge Base", href: "/products/knowledge-base", description: "Wiki, FAQ, docs", icon: FileText },
  ],
};

const solutionsSections: NavSection = {
  label: "Solutions",
  children: [
    { label: "Small Business", href: "/solutions/small-business", description: "Grow your local presence", icon: Building2 },
    { label: "Agency", href: "/solutions/agency", description: "Multi-client management", icon: Briefcase },
    { label: "E-commerce", href: "/solutions/ecommerce", description: "Drive online sales", icon: ShoppingBag },
    { label: "Healthcare", href: "/solutions/healthcare", description: "Patient engagement", icon: Heart },
    { label: "Education", href: "/solutions/education", description: "Student acquisition", icon: GraduationCap },
    { label: "Real Estate", href: "/solutions/real-estate", description: "Lead generation", icon: Home },
    { label: "Manufacturing", href: "/solutions/manufacturing", description: "B2B marketing", icon: Factory },
    { label: "Restaurant", href: "/solutions/restaurant", description: "Local marketing", icon: UtensilsCrossed },
    { label: "Finance", href: "/solutions/finance", description: "Client acquisition", icon: Landmark },
    { label: "Travel", href: "/solutions/travel", description: "Booking campaigns", icon: Plane },
    { label: "Enterprise", href: "/solutions/enterprise", description: "Scale your operations", icon: Building2 },
  ],
};

const resourcesSections: NavSection = {
  label: "Resources",
  children: [
    { label: "Blog", href: "/resources/blog", description: "Marketing insights & tips", icon: Newspaper },
    { label: "Documentation", href: "/resources/documentation", description: "Platform guides", icon: BookOpen },
    { label: "Tutorials", href: "/resources/tutorials", description: "Step-by-step learning", icon: Code },
    { label: "Help Center", href: "/resources/help-center", description: "FAQs & support", icon: HelpCircle },
    { label: "API Docs", href: "/resources/api-docs", description: "Developer documentation", icon: Code },
    { label: "Roadmap", href: "/resources/roadmap", description: "What's coming next", icon: Map },
    { label: "Release Notes", href: "/resources/release-notes", description: "Latest updates", icon: Sparkles },
  ],
};

const navItems: NavSection[] = [
  productSections,
  solutionsSections,
  resourcesSections,
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

export function MarketingHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const closeAll = () => {
    setMobileOpen(false);
    setOpenMenu(null);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setOpenMenu(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="container-enterprise flex h-16 items-center justify-between gap-4">
        <Link href="/" onClick={closeAll} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) =>
            item.children ? (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setOpenMenu(item.label)}
                onMouseLeave={() => setOpenMenu(null)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null);
                }}
              >
                <button
                  type="button"
                  aria-expanded={openMenu === item.label}
                  onClick={() => setOpenMenu(item.label)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground",
                    openMenu === item.label && "bg-surface-strong text-foreground",
                  )}
                >
                  {item.label}
                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", openMenu === item.label && "rotate-180")} aria-hidden="true" />
                </button>
                {openMenu === item.label && <MegaMenu items={item.children} onNavigate={closeAll} />}
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href!}
                aria-current={pathname === item.href ? "page" : undefined}
                className="rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground aria-[current=page]:text-primary-400"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={openSiteSearch}
            aria-label="Search the site"
            className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>
          <LanguageSwitcher />
          <div className="hidden items-center gap-2 lg:flex">
            <Button asChild variant="ghost">
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Start free trial</Link>
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="grid h-10 w-10 place-items-center rounded-lg text-foreground transition-colors hover:bg-accent lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background lg:hidden">
          <nav aria-label="Mobile" className="container-enterprise py-2">
            {navItems.map((item) =>
              item.children ? (
                <MobileAccordion key={item.label} label={item.label} items={item.children} onNavigate={closeAll} />
              ) : (
                <Link
                  key={item.label}
                  href={item.href!}
                  className="block border-b border-border py-4 text-base font-medium text-foreground"
                  onClick={closeAll}
                >
                  {item.label}
                </Link>
              ),
            )}
            <div className="grid grid-cols-2 gap-3 py-5">
              <Button asChild variant="outline" size="lg">
                <Link href="/login" onClick={closeAll}>Log in</Link>
              </Button>
              <Button asChild size="lg">
                <Link href="/signup" onClick={closeAll}>Start free trial</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function MegaMenu({ items, onNavigate }: { items: NavItem[]; onNavigate: () => void }) {
  const wide = items.length > 8;

  return (
    <div className={cn("absolute top-full pt-2", wide ? "-left-24 w-[780px]" : "left-0 w-[540px]")}>
      <div className={cn("grid gap-1 rounded-xl border border-border bg-popover p-3 shadow-2xl", wide ? "grid-cols-3" : "grid-cols-2")}>
        {items.map((item) => (
          <Link key={item.href} href={item.href} onClick={onNavigate} className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-accent">
            <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary-400" aria-hidden="true" />
            <span>
              <span className="block text-sm font-semibold text-foreground">{item.label}</span>
              <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{item.description}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function MobileAccordion({ label, items, onNavigate }: { label: string; items: NavItem[]; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-4 text-base font-medium text-foreground">
        {label}
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <div className="grid grid-cols-2 gap-x-3 pb-3">
          {items.map((item) => (
            <Link key={item.href} href={item.href} onClick={onNavigate} className="flex items-center gap-2 rounded-lg py-3 text-sm text-foreground/80">
              <item.icon className="h-4 w-4 shrink-0 text-primary-400" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
