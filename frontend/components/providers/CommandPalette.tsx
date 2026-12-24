"use client";

import { useEffect, useState } from "react";
import { asShown } from "@/i18n/client";
import { usePathname, useRouter } from "next/navigation";
import { CreditCard, FileText, LifeBuoy, LogIn, Mail, UserPlus, type LucideIcon } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { products } from "@/lib/products-data";
import { solutions } from "@/lib/solutions-data";

const OPEN_EVENT = "growthik:open-search";

/** Lets any button open the site search. */
export function openSiteSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** Signed-in pages have their own search (components/dashboard/CommandPalette). */
const APP_PREFIXES = ["/dashboard", "/home", "/tools", "/billing", "/settings", "/onboarding"];

type Entry = { label: string; href: string; icon: LucideIcon };

const pages: Entry[] = [
  { label: "Pricing", href: "/pricing", icon: CreditCard },
  { label: "Contact", href: "/contact", icon: Mail },
  { label: "Documentation", href: "/resources/documentation", icon: FileText },
  { label: "Help center", href: "/resources/help-center", icon: LifeBuoy },
  { label: "Log in", href: "/login", icon: LogIn },
  { label: "Start free trial", href: "/signup", icon: UserPlus },
];

const groups: { heading: string; entries: Entry[] }[] = [
  { heading: "Pages", entries: pages },
  { heading: "Products", entries: products.map((p) => ({ label: p.name, href: `/products/${p.slug}`, icon: p.icon })) },
  { heading: "Solutions", entries: solutions.map((s) => ({ label: s.name, href: `/solutions/${s.slug}`, icon: s.icon })) },
];

export function CommandPalette() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const inApp = APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    if (inApp) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    const onOpen = () => setOpen(true);
    document.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, [inApp]);

  if (inApp) return null;

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search products, solutions and pages" />
      <CommandList>
        <CommandEmpty>Nothing found. Try another word.</CommandEmpty>
        {groups.map((group) => (
          <CommandGroup key={group.heading} heading={group.heading}>
            {group.entries.map((entry) => (
              <CommandItem
                key={entry.href}
                value={`${group.heading} ${entry.label} ${asShown(entry.label)}`}
                onSelect={() => {
                  setOpen(false);
                  router.push(entry.href);
                }}
              >
                <entry.icon className="me-2 h-4 w-4 text-primary-400" aria-hidden="true" />
                {entry.label}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
