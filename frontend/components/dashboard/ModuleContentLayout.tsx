"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Star,
  StarOff,
  Search,
  X,
  Menu,
  Pin,
  PinOff,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowLeft,
  Activity,
  Zap,
  Bell,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { getModule, type ModuleNavItem } from "@/features/tools/moduleRegistry";
import { useSidebarStore } from "@/store/sidebarStore";

// ── Accent Color System ──────────────────────────────────────────────────────
type AccentSet = { bg: string; text: string; border: string; activeBg: string; hoverBg: string; ring: string };

const accentClasses: Record<string, AccentSet> = {
  emerald: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  sky: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  violet: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  orange: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  blue: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  indigo: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  pink: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  cyan: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  amber: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  teal: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  rose: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  lime: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  fuchsia: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/20", activeBg: "bg-primary/15", hoverBg: "hover:bg-primary/[0.06]", ring: "ring-ring/30" },
  slate: { bg: "bg-muted-foreground/15", text: "text-muted-foreground", border: "border-border", activeBg: "bg-muted-foreground/15", hoverBg: "hover:bg-muted-foreground/[0.06]", ring: "ring-border" },
};

// ── Module Quick Actions ──────────────────────────────────────────────────────
type QuickAction = { label: string; icon: LucideIcon; href: string };

const moduleQuickActions: Record<string, QuickAction[]> = {
  whatsapp: [
    { label: "Broadcast", icon: Zap, href: "/tools/whatsapp/campaigns" },
    { label: "Contact", icon: Bell, href: "/tools/whatsapp/contacts" },
  ],
  email: [
    { label: "Campaign", icon: Zap, href: "/tools/email/campaigns" },
    { label: "Contact", icon: Bell, href: "/tools/email/contacts" },
  ],
};

// ── Flattened nav item for keyboard navigation ────────────────────────────────
type FlatNavItem = ModuleNavItem & { href: string; depth: number };

function flattenNav(items: ModuleNavItem[], moduleSlug: string, depth = 0): FlatNavItem[] {
  const result: FlatNavItem[] = [];
  for (const item of items) {
    result.push({ ...item, href: `/tools/${moduleSlug}/${item.slug}`, depth });
    if (item.children && item.children.length > 0) {
      result.push(...flattenNav(item.children, moduleSlug, depth + 1));
    }
  }
  return result;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════════════════════════
export function ModuleContentLayout({
  moduleSlug,
  children,
}: {
  moduleSlug: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const {
    favorites,
    toggleFavorite,
    expandedMenus,
    toggleMenu,
    moduleNavCollapsed,
    toggleModuleNavCollapsed,
    moduleNavPinned,
    toggleModuleNavPinned,
  } = useSidebarStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [keyboardIndex, setKeyboardIndex] = useState(-1);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const mod = useMemo(() => getModule(moduleSlug), [moduleSlug]);
  const isFavorited = favorites.includes(moduleSlug);

  // Get current section from URL
  const currentSection = useMemo(() => {
    const segments = pathname.split("/");
    return segments[3] || "";
  }, [pathname]);

  // Filtered nav items based on search
  const filteredNav = useMemo(() => {
    if (!mod) return [];
    if (!searchQuery.trim()) return mod.navigation;
    const q = searchQuery.toLowerCase();
    return mod.navigation.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }, [mod, searchQuery]);

  // Flattened items for keyboard navigation
  const flatNav = useMemo(
    () => (mod ? flattenNav(filteredNav, mod.slug) : []),
    [mod, filteredNav],
  );

  // Quick actions for this module
  const quickActions = moduleQuickActions[moduleSlug] || [];

  const accent = accentClasses[mod?.accent || "sky"] || accentClasses.sky;

  // ── Keyboard navigation handler ──────────────────────────────────────────
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Only handle when search is focused or module nav area is hovered
      if (!isSearchFocused && !searchQuery) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setKeyboardIndex((prev) =>
          prev < flatNav.length - 1 ? prev + 1 : 0,
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setKeyboardIndex((prev) =>
          prev > 0 ? prev - 1 : flatNav.length - 1,
        );
      } else if (e.key === "Enter" && keyboardIndex >= 0 && flatNav[keyboardIndex]) {
        e.preventDefault();
        router.push(flatNav[keyboardIndex].href);
        setKeyboardIndex(-1);
      } else if (e.key === "Escape") {
        setSearchQuery("");
        setKeyboardIndex(-1);
        searchInputRef.current?.blur();
      }
    },
    [isSearchFocused, searchQuery, flatNav, keyboardIndex, router],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Focus shortcut: "/" focuses search
  useEffect(() => {
    function handleSlash(e: KeyboardEvent) {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleSlash);
    return () => window.removeEventListener("keydown", handleSlash);
  }, []);

  // Reset keyboard index when search changes (via callback, not effect)
  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setKeyboardIndex(-1);
  }, []);

  if (!mod) return <>{children}</>;

  const collapsed = moduleNavCollapsed;

  return (
    <div className="flex flex-col lg:flex-row gap-0 lg:gap-3 min-h-[calc(100vh-3.75rem)]">
      {/* ═══ Desktop Module Sidebar ═══ */}
      <aside
        className={cn(
          "hidden lg:flex shrink-0 flex-col transition-all duration-300 ease-out",
          collapsed ? "w-[3.5rem]" : "w-[15rem]",
        )}
        role="navigation"
        aria-label={`${mod.shortName} module navigation`}
      >
        <div className="sticky top-[4.25rem] flex flex-col max-h-[calc(100vh-4.75rem)]">
          {/* ── Module Header with Glassmorphism ── */}
          <div
            className={cn(
              "rounded-xl border p-2.5 backdrop-blur-xl",
              accent.border,
              accent.bg,
              collapsed && "flex flex-col items-center gap-2",
            )}
          >
            <div className={cn("flex items-center gap-2.5", collapsed && "flex-col gap-1")}>
              <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", accent.bg)}>
                <mod.icon className={cn("h-4 w-4", accent.text)} aria-hidden="true" />
              </span>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{mod.shortName}</p>
                  <p className={cn("truncate text-2xs font-bold", accent.text)}>
                    {mod.version}
                    {mod.isBeta && " · Beta"}
                  </p>
                </div>
              )}
              {!collapsed && (
                <button
                  onClick={() => toggleFavorite(mod.slug)}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-foreground/20 hover:bg-accent hover:text-foreground/40 transition"
                  aria-label={isFavorited ? `Remove ${mod.shortName} from favorites` : `Add ${mod.shortName} to favorites`}
                  role="button"
                >
                  {isFavorited ? (
                    <Star className="h-3 w-3 fill-primary-400 text-primary-400" aria-hidden="true" />
                  ) : (
                    <StarOff className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>

            {/* Collapse/Pin controls */}
            {!collapsed && (
              <div className="mt-2 flex items-center gap-1">
                <button
                  onClick={toggleModuleNavPinned}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-2 py-1 text-2xs font-bold transition",
                    moduleNavPinned
                      ? cn(accent.text, accent.bg)
                      : "text-foreground/30 hover:bg-accent hover:text-foreground/50",
                  )}
                  aria-label={moduleNavPinned ? "Unpin navigation" : "Pin navigation"}
                >
                  {moduleNavPinned ? <Pin className="h-2.5 w-2.5" /> : <PinOff className="h-2.5 w-2.5" />}
                  {moduleNavPinned ? "Pinned" : "Pin"}
                </button>
                <button
                  onClick={toggleModuleNavCollapsed}
                  className="ms-auto grid h-6 w-6 place-items-center rounded-lg text-foreground/30 hover:bg-accent hover:text-foreground/60 transition"
                  aria-label="Collapse module navigation"
                >
                  <PanelLeftClose className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            {collapsed && (
              <button
                onClick={toggleModuleNavCollapsed}
                className="grid h-6 w-6 place-items-center rounded-lg text-foreground/30 hover:bg-accent hover:text-foreground/60 transition"
                aria-label="Expand module navigation"
              >
                <PanelLeftOpen className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* ── Search (expanded mode) ── */}
          {!collapsed && (
            <div className="mt-3 relative">
              <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-foreground/30" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Filter sections..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="w-full rounded-lg border border-border bg-muted ps-8 pe-7 py-1.5 text-xs text-foreground placeholder-muted-foreground outline-none focus:border-border focus:ring-1 focus:ring-border transition"
                aria-label="Filter module sections"
                role="searchbox"
              />
              {searchQuery ? (
                <button
                  onClick={() => handleSearchChange("")}
                  className="absolute end-2 top-1/2 -translate-y-1/2 text-foreground/30 hover:text-foreground/60 transition"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : (
                <kbd className="absolute end-2 top-1/2 -translate-y-1/2 rounded-lg border border-border bg-muted px-1 py-0.5 text-2xs font-bold text-foreground/30">
                  /
                </kbd>
              )}
            </div>
          )}

          {/* ── Scrollable Section Navigation ── */}
          <nav
            className="mt-3 flex-1 overflow-y-auto overflow-x-hidden sidebar-scroll pe-1"
            aria-label={`${mod.shortName} sections`}
          >
            {/* Quick Actions (expanded) */}
            {!collapsed && quickActions.length > 0 && (
              <div className="mb-3">
                <p className="px-2 mb-1.5 text-2xs font-bold uppercase tracking-wider text-foreground/20">
                  Quick Actions
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => router.push(action.href)}
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg border border-border bg-muted px-2 py-1.5 text-2xs font-bold text-foreground/50 transition",
                        accent.hoverBg,
                        "hover:text-foreground/80 hover:border-border",
                      )}
                    >
                      <action.icon className={cn("h-3 w-3", accent.text)} aria-hidden="true" />
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Section Nav Items */}
            <div className="space-y-0.5">
              {filteredNav.map((item, idx) => {
                const isActive = currentSection === item.slug;
                const isKeyboardActive = keyboardIndex === flatNav.findIndex((f) => f.slug === item.slug);
                const hasChildren = item.children && item.children.length > 0;
                const menuId = `module-nav-${mod.slug}-${item.slug}`;
                const isExpanded = expandedMenus[menuId] ?? false;

                return (
                  <div key={item.slug}>
                    {/* Collapsed mode: icon only with tooltip */}
                    {collapsed ? (
                      <CollapsedNavItem
                        item={item}
                        isActive={isActive}
                        accent={accent}
                        moduleSlug={mod.slug}
                      />
                    ) : (
                      <>
                        <div className="flex items-center gap-0.5">
                          <Link
                            href={`/tools/${mod.slug}/${item.slug}`}
                            className={cn(
                              "group flex flex-1 items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-150 min-w-0",
                              isActive
                                ? cn(accent.activeBg, accent.text)
                                : cn("text-foreground/40", accent.hoverBg, "hover:text-foreground/70"),
                              isKeyboardActive && "ring-1 ring-white/20",
                            )}
                            role="link"
                            aria-current={isActive ? "page" : undefined}
                          >
                            <item.icon className={cn("h-3.5 w-3.5 shrink-0", isActive && accent.text)} aria-hidden="true" />
                            <span className="flex-1 truncate">{item.label}</span>
                            {/* Notification badge */}
                            {item.badge && (
                              <span className={cn("rounded-full px-1.5 py-0.5 text-2xs font-bold", accent.bg, accent.text)}>
                                {item.badge}
                              </span>
                            )}
                          </Link>
                          {/* Expand/collapse children */}
                          {hasChildren && (
                            <button
                              onClick={() => toggleMenu(menuId)}
                              className="grid h-5 w-5 shrink-0 place-items-center rounded text-foreground/20 hover:bg-accent hover:text-foreground/50 transition"
                              aria-label={isExpanded ? "Collapse sub-menu" : "Expand sub-menu"}
                              aria-expanded={isExpanded}
                            >
                              <ChevronDown
                                className={cn("h-3 w-3 transition-transform duration-200", isExpanded && "rotate-180")}
                                aria-hidden="true"
                              />
                            </button>
                          )}
                        </div>

                        {/* Nested children */}
                        <AnimatePresence>
                          {hasChildren && isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2, ease: "easeOut" }}
                              className="overflow-hidden"
                            >
                              <div className="ms-4 mt-0.5 space-y-0 border-s border-border ps-2">
                                {item.children!.map((child) => {
                                  const childActive = currentSection === child.slug;
                                  return (
                                    <Link
                                      key={child.slug}
                                      href={`/tools/${mod.slug}/${child.slug}`}
                                      className={cn(
                                        "flex items-center gap-2 rounded-lg py-1.5 pe-2 text-2xs font-medium transition-all",
                                        childActive
                                          ? cn(accent.activeBg, accent.text)
                                          : "text-foreground/30 hover:bg-muted hover:text-foreground/60",
                                      )}
                                    >
                                      <child.icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                                      <span className="truncate">{child.label}</span>
                                      {child.badge && (
                                        <span className={cn("rounded-full px-1 py-0.5 text-2xs font-bold", accent.bg, accent.text)}>
                                          {child.badge}
                                        </span>
                                      )}
                                    </Link>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    )}
                  </div>
                );
              })}

              {/* No results */}
              {!collapsed && filteredNav.length === 0 && (
                <div className="py-8 text-center">
                  <Search className="h-6 w-6 text-foreground/10 mx-auto mb-2" />
                  <p className="text-xs text-foreground/30">No sections match &ldquo;{searchQuery}&rdquo;</p>
                </div>
              )}
            </div>

            {/* Collapse toggle at bottom (collapsed mode) */}
            {collapsed && (
              <button
                onClick={toggleModuleNavCollapsed}
                className="mt-2 mx-auto grid h-7 w-7 place-items-center rounded-lg text-foreground/30 hover:bg-accent hover:text-foreground/60 transition"
                aria-label="Expand module navigation"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </nav>

          {/* ── Module Health Status ── */}
          {!collapsed && (
            <div className="mt-3 rounded-xl border border-border bg-muted p-2.5 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-2xs font-bold uppercase tracking-wider text-foreground/20">
                  Module Health
                </p>
                <span className={cn("h-1.5 w-1.5 rounded-full animate-pulse", accent.text)} style={{ backgroundColor: "currentColor" }} />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-2xs">
                  <span className="flex items-center gap-1.5 text-foreground/30">
                    <Activity className="h-2.5 w-2.5" />
                    API
                  </span>
                  <span className="font-bold text-primary-400">Connected</span>
                </div>
                <div className="flex items-center justify-between text-2xs">
                  <span className="flex items-center gap-1.5 text-foreground/30">
                    <Zap className="h-2.5 w-2.5" />
                    Webhooks
                  </span>
                  <span className="font-bold text-primary-400">Active</span>
                </div>
                <div className="flex items-center justify-between text-2xs">
                  <span className="flex items-center gap-1.5 text-foreground/30">
                    <Bell className="h-2.5 w-2.5" />
                    Queue
                  </span>
                  <span className="font-bold text-foreground/50">0 pending</span>
                </div>
              </div>
            </div>
          )}

          {/* ── Back to Modules ── */}
          {!collapsed && (
            <Link
              href="/dashboard"
              className="mt-2 flex items-center gap-2 rounded-lg border border-border bg-muted px-2.5 py-2 text-2xs font-bold text-foreground/40 transition hover:bg-accent hover:text-foreground/70"
            >
              <ArrowLeft className="h-3 w-3" />
              All Modules
            </Link>
          )}
        </div>
      </aside>

      {/* ═══ Mobile Module Nav (collapsible accordion) ═══ */}
      <div className="lg:hidden">
        <button
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          className={cn(
            "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 backdrop-blur-xl",
            accent.border,
            accent.bg,
          )}
          aria-expanded={mobileNavOpen}
          aria-label={`${mod.shortName} navigation toggle`}
        >
          <div className="flex items-center gap-2">
            <mod.icon className={cn("h-4 w-4", accent.text)} aria-hidden="true" />
            <span className="text-sm font-bold text-foreground">{mod.shortName}</span>
            <span className="text-xs text-foreground/40">·</span>
            <span className="text-xs text-foreground/60">
              {mod.navigation.find((n) => n.slug === currentSection)?.label || "Overview"}
            </span>
          </div>
          <ChevronDown
            className={cn("h-4 w-4 text-foreground/40 transition-transform", mobileNavOpen && "rotate-180")}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-2 space-y-1 rounded-xl border border-border bg-muted p-2 backdrop-blur-xl">
                {/* Mobile search */}
                <div className="relative mb-2">
                  <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-foreground/30" />
                  <input
                    type="text"
                    placeholder="Filter sections..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="w-full rounded-lg border border-border bg-muted ps-8 pe-3 py-1.5 text-xs text-foreground placeholder-muted-foreground outline-none focus:border-border"
                    aria-label="Filter module sections"
                  />
                </div>
                {/* Mobile quick actions */}
                {quickActions.length > 0 && (
                  <div className="mb-2 grid grid-cols-2 gap-1.5">
                    {quickActions.map((action) => (
                      <button
                        key={action.label}
                        onClick={() => {
                          router.push(action.href);
                          setMobileNavOpen(false);
                        }}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border border-border bg-muted px-2 py-1.5 text-2xs font-bold text-foreground/50 transition",
                          accent.hoverBg,
                          "hover:text-foreground/80",
                        )}
                      >
                        <action.icon className={cn("h-3 w-3", accent.text)} />
                        {action.label}
                      </button>
                    ))}
                  </div>
                )}
                {/* Mobile nav items */}
                {filteredNav.map((item) => {
                  const isActive = currentSection === item.slug;
                  return (
                    <Link
                      key={item.slug}
                      href={`/tools/${mod.slug}/${item.slug}`}
                      onClick={() => setMobileNavOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition",
                        isActive
                          ? cn(accent.activeBg, accent.text)
                          : "text-foreground/50 hover:bg-accent",
                      )}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="flex-1">{item.label}</span>
                      {item.badge && (
                        <span className={cn("rounded-full px-1.5 py-0.5 text-2xs font-bold", accent.bg, accent.text)}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ═══ Content Area ═══ */}
      <div className="flex-1 min-w-0 min-h-0 pt-3 lg:pt-0">
        {children}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Collapsed Nav Item (icon-only with hover tooltip)
// ═══════════════════════════════════════════════════════════════════════════════
function CollapsedNavItem({
  item,
  isActive,
  accent,
  moduleSlug,
}: {
  item: ModuleNavItem;
  isActive: boolean;
  accent: AccentSet;
  moduleSlug: string;
}) {
  return (
    <div className="group/tt relative">
      <Link
        href={`/tools/${moduleSlug}/${item.slug}`}
        className={cn(
          "flex items-center justify-center rounded-lg p-2 transition-all",
          isActive
            ? cn(accent.activeBg, accent.text)
            : "text-foreground/40 hover:bg-accent hover:text-foreground/70",
        )}
        aria-label={item.label}
        aria-current={isActive ? "page" : undefined}
      >
        <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
        {/* Notification dot for badges */}
        {item.badge && (
          <span className="absolute top-1 end-1 h-1.5 w-1.5 rounded-full bg-primary-400" />
        )}
      </Link>
      {/* Tooltip on hover */}
      <div className="pointer-events-none absolute left-full ms-2 top-1/2 -translate-y-1/2 z-[100] opacity-0 group-hover/tt:opacity-100 transition-opacity duration-200">
        <div className="whitespace-nowrap rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-bold text-foreground shadow-xl backdrop-blur-xl">
          {item.label}
          {item.badge && (
            <span className={cn("ms-1.5 rounded-full px-1.5 py-0.5 text-2xs font-bold", accent.bg, accent.text)}>
              {item.badge}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
