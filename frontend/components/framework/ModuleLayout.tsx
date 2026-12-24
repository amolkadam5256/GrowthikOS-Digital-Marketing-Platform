"use client";

// ── Enterprise Module Framework – Module Layout ─────────────────────────────
// Reusable layout wrapper for every module page. Provides sidebar navigation,
// breadcrumbs, header, quick actions, and content area.

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { ModuleManifest, ModuleNavItem, BreadcrumbItem } from "@/lib/framework/types";
import {
  LayoutDashboard,
  ChevronRight,
  Settings,
  Bell,
  HelpCircle,
  FileText,
  Users,
  Shield,
  ScrollText,
} from "lucide-react";

// ── Props ───────────────────────────────────────────────────────────────────
export type ModuleLayoutProps = {
  manifest: ModuleManifest;
  children: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  showSidebar?: boolean;
  className?: string;
};

// ── Standard Nav Items ──────────────────────────────────────────────────────
const STANDARD_NAV_ITEMS: ModuleNavItem[] = [
  { slug: "notifications", label: "Notifications", icon: Bell, description: "Module notifications" },
  { slug: "help", label: "Help", icon: HelpCircle, description: "Documentation and support" },
  { slug: "documentation", label: "Documentation", icon: FileText, description: "API docs and guides" },
  { slug: "users", label: "Users", icon: Users, description: "Module user management" },
  { slug: "permissions", label: "Permissions", icon: Shield, description: "Role-based access control" },
  { slug: "logs", label: "Logs", icon: ScrollText, description: "Activity and audit logs" },
  { slug: "settings", label: "Settings", icon: Settings, description: "Module configuration" },
];

// ── Component ───────────────────────────────────────────────────────────────
export function ModuleLayout({
  manifest,
  children,
  breadcrumbs = [],
  actions,
  showSidebar = true,
  className,
}: ModuleLayoutProps) {
  const pathname = usePathname();

  const allNavItems = React.useMemo(() => {
    const existing = new Set(manifest.navigation.map((n) => n.slug));
    const extras = STANDARD_NAV_ITEMS.filter(
      (item) => !existing.has(item.slug)
    );
    return [...manifest.navigation, ...extras];
  }, [manifest.navigation]);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      {/* Header */}
      <ModuleHeader
        manifest={manifest}
        breadcrumbs={breadcrumbs}
        actions={actions}
      />

      {/* Body */}
      <div className="flex flex-1 min-h-0">
        {/* Sidebar Nav */}
        {showSidebar && (
          <ModuleSidebar
            manifest={manifest}
            navItems={allNavItems}
            currentPath={pathname}
          />
        )}

        {/* Content */}
        <main className={cn("flex-1 min-w-0 overflow-auto p-4 lg:p-6", className)}>
          {children}
        </main>
      </div>
    </div>
  );
}

// ── Header ──────────────────────────────────────────────────────────────────
function ModuleHeader({
  manifest,
  breadcrumbs,
  actions,
}: {
  manifest: ModuleManifest;
  breadcrumbs: BreadcrumbItem[];
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3 border-b px-4 py-3 lg:px-6 lg:py-4">
      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1 text-sm text-muted-foreground" aria-label="Breadcrumb">
          {breadcrumbs.map((crumb, i) => (
            <React.Fragment key={i}>
              {i > 0 && <ChevronRight className="h-3 w-3 shrink-0" />}
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-foreground transition">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-foreground font-medium">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* Title Row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={cn(
            "grid h-9 w-9 place-items-center rounded-lg",
            manifest.theme.iconBg,
            manifest.theme.iconText
          )}>
            <manifest.icon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="heading-app text-foreground">{manifest.name}</h1>
            <p className="text-xs text-muted-foreground">{manifest.description}</p>
          </div>
        </div>

        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

// ── Sidebar ─────────────────────────────────────────────────────────────────
function ModuleSidebar({
  manifest,
  navItems,
  currentPath,
}: {
  manifest: ModuleManifest;
  navItems: ModuleNavItem[];
  currentPath: string;
}) {
  return (
    <aside className="hidden w-56 shrink-0 border-e lg:block">
      <nav className="flex flex-col gap-0.5 p-3" aria-label={`${manifest.name} navigation`}>
        {navItems.map((item) => {
          const href = `${manifest.route}/${item.slug}`;
          const isActive = currentPath === href || currentPath.startsWith(href + "/");

          return (
            <Link
              key={item.slug}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.badge && (
                <span className="ms-auto rounded-full bg-primary/10 px-1.5 py-0.5 text-2xs font-bold text-primary-400">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
