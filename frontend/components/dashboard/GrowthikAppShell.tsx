"use client";

import { SampleDataNotice } from "@/components/dashboard/SampleDataNotice";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  CircleHelp,
  PanelLeftOpen,
  Search,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/Logo";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { SidebarBreadcrumbs } from "@/components/dashboard/SidebarBreadcrumbs";
import { CommandPalette } from "@/components/dashboard/CommandPalette";
import { ProfileMenu } from "@/components/dashboard/ProfileMenu";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { NotificationCenter } from "@/components/dashboard/NotificationCenter";
import { OrganizationSwitcher } from "@/components/dashboard/OrganizationSwitcher";
import { useSidebarStore } from "@/store/sidebarStore";
import { useAccessStore } from "@/store";

export function GrowthikAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const { collapsed, mobileOpen, toggleCollapsed, setMobileOpen } =
    useSidebarStore();
  const isStaff = useAccessStore((state) => state.platform.length > 0);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  // Determine user role
  const userRole: "user" | "admin" = isStaff ? "admin" : "user";

  return (
    <div data-app-shell="" className="flex h-dvh overflow-hidden bg-background text-foreground">
      {/* ═══ Desktop Sidebar — sticky, full viewport height ═══ */}
      <div
        className={cn(
          "hidden lg:flex shrink-0 h-dvh transition-all duration-300 ease-out",
          collapsed ? "w-[4.25rem]" : "w-[17.5rem]",
        )}
      >
        <AppSidebar userRole={userRole} />
      </div>

      {/* ═══ Mobile Drawer ═══ */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 350, damping: 35 }}
              className="fixed inset-y-0 start-0 z-[101] lg:hidden"
            >
              <AppSidebar
                userRole={userRole}
                onNavigate={() => setMobileOpen(false)}
              />
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute -end-10 top-4 grid h-8 w-8 place-items-center rounded-full bg-foreground/10 backdrop-blur text-foreground/60 hover:text-foreground"
                aria-label="Close sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ═══ Main Content Area — scrolls independently ═══ */}
      <section className="flex-1 min-w-0 flex min-h-0 flex-col h-dvh overflow-hidden">
        {/* Top Bar — fixed at top, no scroll */}
        <header className="shrink-0 z-30 border-b border-border bg-card/80 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-2 px-4 sm:gap-3 py-3 sm:px-6">
            {/* Left: Org switcher + Mobile menu + Breadcrumbs */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {/* Organization Switcher */}
              <div className="md:border-e md:border-border md:pe-3">
                <OrganizationSwitcher />
              </div>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileOpen(true)}
                className="grid shrink-0 h-9 w-9 place-items-center rounded-lg border border-border bg-muted lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>

              {/* Desktop collapse button */}
              <button
                onClick={toggleCollapsed}
                className="hidden shrink-0 lg:grid h-9 w-9 place-items-center rounded-lg border border-border bg-muted text-muted-foreground hover:text-foreground transition"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <PanelLeftOpen
                  className={cn(
                    "h-4 w-4 transition-transform",
                    !collapsed && "rotate-180",
                  )}
                />
              </button>

              {/* Mobile logo */}
              <div className="lg:hidden">
                <Link href="/home" className="flex items-center gap-2">
                  <Logo className="h-6" />
                </Link>
              </div>

              {/* Breadcrumbs (desktop) */}
              <div className="hidden min-w-0 overflow-hidden whitespace-nowrap xl:block">
                <SidebarBreadcrumbs />
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Search button */}
              <button
                onClick={() => useSidebarStore.getState().setSearchOpen(true)}
                className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground"
              >
                <Search className="h-4 w-4" />
                <span className="hidden sm:inline text-xs font-medium">
                  Search
                </span>
                <kbd className="hidden sm:block rounded-lg border border-border bg-background px-1.5 py-0.5 text-2xs font-bold">
                  ⌘K
                </kbd>
              </button>

              <LanguageSwitcher className="h-9 w-9 border border-border bg-muted" />

              {/* Notifications */}
              <NotificationCenter />

              {/* Help */}
              <Link
                href="/resources/help-center"
                className="hidden sm:grid h-9 w-9 place-items-center rounded-lg border border-border bg-muted text-muted-foreground transition hover:bg-accent hover:text-foreground"
                aria-label="Help"
              >
                <CircleHelp className="h-4 w-4" />
              </Link>

              {/* Profile */}
              <ProfileMenu />
            </div>
          </div>
        </header>

        {/* Content — scrollable area */}
        <main
          data-dashboard-scroll="true"
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 scrollbar-thin"
        >
          <div className="mx-auto w-full max-w-[110rem]">
            <SampleDataNotice />
            {children}
          </div>
        </main>
      </section>

      {/* Command Palette (Cmd+K) */}
      <CommandPalette />
    </div>
  );
}
