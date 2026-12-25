"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { getModule } from "@/features/tools/moduleRegistry";
import { getTool } from "@/features/tools/toolRegistry";

type Crumb = {
  label: string;
  href?: string;
};

export function SidebarBreadcrumbs() {
  const pathname = usePathname();

  const crumbs = buildCrumbs(pathname);

  if (crumbs.length <= 1) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1 text-xs font-medium text-muted-foreground"
    >
      <Link
        href="/home"
        className="flex items-center gap-1 transition hover:text-foreground"
      >
        <Home className="h-3 w-3" />
      </Link>
      {crumbs.map((crumb, idx) => {
        const isLast = idx === crumbs.length - 1;
        return (
          <Fragment key={`${crumb.label}-${idx}`}>
            <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
            {crumb.href && !isLast ? (
              <Link
                href={crumb.href}
                className="transition hover:text-foreground"
              >
                {crumb.label}
              </Link>
            ) : (
              <span
                className={cn(
                  "truncate max-w-[12.5rem]",
                  isLast && "text-foreground/60 font-bold",
                )}
              >
                {crumb.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}

function buildCrumbs(pathname: string): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [];

  const crumbs: Crumb[] = [];

  // /tools/[module]/[section]
  if (segments[0] === "tools" && segments[1]) {
    const mod = getModule(segments[1]);

    if (mod) {
      crumbs.push({ label: "Tools", href: "/dashboard" });
      crumbs.push({
        label: mod.shortName,
        href: mod.defaultRoute,
      });

      if (segments[2]) {
        const navItem = mod.navigation.find((n) => n.slug === segments[2]);
        crumbs.push({
          label: navItem?.label || titleCase(segments[2]),
        });
      }
    } else {
      crumbs.push({ label: "Tools", href: "/dashboard" });
      const tool = getTool(segments[1]);
      crumbs.push({ label: tool?.shortName ?? titleCase(segments[1]) });
      if (segments[2]) {
        const section = tool?.sections.find((item) => item.slug === segments[2]);
        crumbs.push({ label: section?.label ?? titleCase(segments[2]) });
      }
    }
  }
  // /dashboard/...
  else if (segments[0] === "dashboard") {
    crumbs.push({ label: "Dashboard", href: "/dashboard" });
    if (segments[1]) {
      if (segments[1] === "overview")
        crumbs.push({ label: "Overview" });
      else if (segments[1] === "admin")
        crumbs.push({ label: "Admin" });
      else if (segments[1] === "module")
        crumbs.push({ label: "Modules" });
      else crumbs.push({ label: titleCase(segments[1]) });
    }
  }
  // /home
  else if (segments[0] === "home") {
    crumbs.push({ label: "Home" });
  }
  // /billing
  else if (segments[0] === "billing") {
    crumbs.push({ label: "Billing" });
  }
  // /settings
  else if (segments[0] === "settings") {
    crumbs.push({ label: "Settings" });
  }
  // Fallback
  else {
    crumbs.push({ label: titleCase(segments[0]) });
    for (let i = 1; i < segments.length; i++) {
      crumbs.push({ label: titleCase(segments[i]) });
    }
  }

  return crumbs;
}

function titleCase(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
