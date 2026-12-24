"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Home,
  CreditCard,
  Settings2,
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Star,
  StarOff,
  Clock,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  Plus,
  Zap,
  Users,
  Megaphone,
  MessageCircle,
  Pin,
  PinOff,
  MoreHorizontal,
  LogOut,
  Wrench,
  LockKeyhole,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { useSidebarStore } from "@/store/sidebarStore";
import { useNotificationStore } from "@/store";
import { useAccessStore, useModuleStore } from "@/store";
import {
  getAllModules,
  getModule,
  type ModuleDefinition,
  type ModuleCategory,
} from "@/features/tools/moduleRegistry";
import { allTools, getTool, type ToolDefinition } from "@/features/tools/toolRegistry";
import { logoutUser } from "@/services/authService";

// ── Static nav items (always present) ──────────────────────────────────────
const staticNav: { label: string; href: string; icon: LucideIcon; needs?: string }[] = [
  { label: "Home", href: "/home", icon: Home },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Team", href: "/dashboard/team", icon: Users },
  { label: "Billing", href: "/billing", icon: CreditCard, needs: "billing.read" },
  { label: "Settings", href: "/settings", icon: Settings2 },
];

// Admin-only nav
const adminNav = [
  { label: "Growthik admin", href: "/dashboard/admin", icon: Sparkles },
];

// Quick actions
const quickActions = [
  { label: "New Campaign", icon: Megaphone, href: "/tools/whatsapp/campaigns" },
  { label: "Add Contact", icon: Users, href: "/tools/whatsapp/contacts" },
  { label: "Send Broadcast", icon: Zap, href: "/tools/whatsapp/campaigns" },
];

// Category groupings for modules
const categoryLabels: Record<ModuleCategory, string> = {
  communication: "Communication",
  marketing: "Marketing",
  sales: "Sales",
  analytics: "Analytics",
  productivity: "Productivity",
  ai: "AI & Automation",
  content: "Content",
  finance: "Finance",
};

// Icon name → component resolver (for recents)
const iconMap: Record<string, LucideIcon> = {
  Home,
  LayoutDashboard,
  CreditCard,
  Settings2,
  Sparkles,
  MessageCircle,
  Megaphone,
  Users,
  Zap,
  Search,
};

export function AppSidebar({
  userRole = "user",
  onNavigate,
}: {
  userRole?: "user" | "admin";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const {
    collapsed,
    pinned,
    favorites,
    recents,
    expandedMenus,
    toggleCollapsed,
    toggleFavorite,
    toggleMenu,
    addRecent,
    clearRecents,
  } = useSidebarStore();

  const { notifications, unreadCount } = useNotificationStore();
  const { availableModules } = useModuleStore();
  const rights = useAccessStore((state) => state.access?.permissions);

  // All registered modules (from registry)
  const allModules = useMemo(() => getAllModules(), []);

  // Favorite modules (from favorites list)
  const favoriteModules = useMemo(
    () => favorites.map((slug) => getModule(slug)).filter(Boolean) as ModuleDefinition[],
    [favorites],
  );

  // Group available modules by category
  const groupedModules = useMemo(() => {
    const grouped: Partial<Record<ModuleCategory, ModuleDefinition[]>> = {};
    for (const mod of allModules) {
      if (!grouped[mod.category]) grouped[mod.category] = [];
      grouped[mod.category]!.push(mod);
    }
    return grouped;
  }, [allModules]);

  // Static routes already shown in main nav — don't track as recents
  const staticRoutes = new Set(["home", "dashboard", "billing", "settings", "admin"]);

  // Track route changes for recent items (only for tool/module pages)
  useEffect(() => {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length < 1) return;

    // Skip static nav items — they're already shown above in the sidebar
    if (staticRoutes.has(segments[0])) return;

    // Only track tool/module pages
    if (segments[0] !== "tools" || !segments[1]) return;

    const mod = getModule(segments[1]);
    if (!mod) return;

    let label = mod.shortName;
    const iconName = (mod.icon.displayName || "LayoutDashboard") as string;
    if (segments[2]) {
      const navItem = mod.navigation.find((n) => n.slug === segments[2]);
      if (navItem) label = `${mod.shortName} / ${navItem.label}`;
    }

    addRecent({ href: pathname, label, icon: iconName });
  }, [pathname, addRecent]);

  // ── Navigation helper ──────────────────────────────────────────────────
  function handleNavigate(href: string) {
    router.push(href);
    onNavigate?.();
  }

  function handleLogout() {
    void logoutUser();
  }

  // ── Active route helper ────────────────────────────────────────────────
  function isActive(href: string) {
    if (href === "/home" || href === "/dashboard") return pathname === href;
    return pathname.startsWith(href);
  }

  function isModuleActive(slug: string) {
    return pathname.startsWith(`/tools/${slug}`);
  }

  // ── Tooltip helper (collapsed mode) ────────────────────────────────────
  function SideTooltip({ label, children }: { label: string; children: React.ReactNode }) {
    if (!collapsed) return <>{children}</>;
    return (
      <div className="group/tt relative">
        {children}
        <div className="pointer-events-none absolute left-full ml-2 top-1/2 -translate-y-1/2 z-[100] opacity-0 group-hover/tt:opacity-100 transition-opacity duration-200">
          <div className="whitespace-nowrap rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-bold text-foreground shadow-xl">
            {label}
          </div>
        </div>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div
      className={cn(
        "flex h-screen flex-col bg-card/95 backdrop-blur-xl border-r border-border transition-all duration-300 ease-out",
        collapsed ? "w-[68px]" : "w-[280px]",
      )}
    >
      {/* ═══ Header / Logo ═══ */}
      <div className={cn("flex items-center justify-between px-3 py-3.5 border-b border-border shrink-0", collapsed && "justify-center px-2")}>
        <Link
          href="/home"
          className={cn(
            "flex items-center gap-2.5 rounded-lg transition-all",
            collapsed && "justify-center",
          )}
          onClick={onNavigate}
        >
          {collapsed ? (
            <LogoMark />
          ) : (
            <Logo />
          )}
        </Link>

        {!collapsed && (
          <button
            onClick={toggleCollapsed}
            className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* ═══ Search Bar ═══ */}
      <div className={cn("px-3 pt-3 shrink-0", collapsed && "px-2")}>
        <SearchTrigger collapsed={collapsed} />
      </div>

      {/* ═══ Scrollable Nav Area ═══ */}
      <nav
        className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 sidebar-scroll"
        aria-label="Primary navigation"
      >
        {/* ── Quick Actions ── */}
        {!collapsed && (
          <div className="mb-4">
            <p className="px-2 mb-1.5 text-2xs font-bold uppercase tracking-wider text-muted-foreground/60">
              Quick Actions
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  onClick={() => handleNavigate(action.href)}
                  className="flex flex-col items-center gap-1 rounded-lg border border-border bg-muted p-2 text-center transition hover:border-primary/30 hover:bg-primary/5"
                  title={action.label}
                >
                  <action.icon className="h-3.5 w-3.5 text-primary-400" />
                  <span className="text-2xs font-bold leading-tight text-muted-foreground">
                    {action.label.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Static Nav ── */}
        <div className="mb-3 space-y-0.5">
          {staticNav.filter((item) => !item.needs || rights?.includes(item.needs)).map((item) => (
            <SideTooltip key={item.href} label={item.label}>
              <NavLink
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={isActive(item.href)}
                collapsed={collapsed}
                badge={
                  item.href === "/settings" && unreadCount > 0
                    ? unreadCount
                    : undefined
                }
                badgeColor="bg-primary"
                onClick={onNavigate}
              />
            </SideTooltip>
          ))}
        </div>

        {/* ── Favorites ── */}
        {!collapsed && favoriteModules.length > 0 && (
          <div className="mb-3">
            <p className="flex items-center gap-1.5 px-2 mb-1.5 text-2xs font-bold uppercase tracking-wider text-muted-foreground/60">
              <Star className="h-2.5 w-2.5 text-muted-foreground" />
              Favorites
            </p>
            <div className="space-y-0.5">
              {favoriteModules.map((mod) => (
                <ModuleLink
                  key={mod.slug}
                  module={mod}
                  active={isModuleActive(mod.slug)}
                  collapsed={collapsed}
                  pathname={pathname}
                  onClick={onNavigate}
                  isFavorite={true}
                  onToggleFavorite={() => toggleFavorite(mod.slug)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Recent Items ── */}
        {!collapsed && recents.length > 0 && (
          <div className="mb-3">
            <div className="flex items-center justify-between px-2 mb-1.5">
              <p className="flex items-center gap-1.5 text-2xs font-bold uppercase tracking-wider text-muted-foreground/60">
                <Clock className="h-2.5 w-2.5" />
                Recent
              </p>
              <button
                onClick={clearRecents}
                className="text-muted-foreground/40 hover:text-muted-foreground transition"
                aria-label="Clear recents"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-0.5">
              {recents.slice(0, 5).map((recent) => {
                const Icon = iconMap[recent.icon || ""] || LayoutDashboard;
                return (
                  <button
                    key={recent.href}
                    onClick={() => handleNavigate(recent.href)}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground w-full text-left"
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span className="truncate">{recent.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── All Tools ── */}
        <div className="mb-3">
          {!collapsed && (
            <p className="flex items-center gap-1.5 px-2 mb-1.5 text-2xs font-bold uppercase tracking-wider text-muted-foreground/60">
              <Wrench className="h-2.5 w-2.5" />
              Tools
            </p>
          )}

          {collapsed ? (
            <div className="space-y-0.5">
              {allTools.map((tool) => (
                <SideTooltip key={tool.slug} label={tool.shortName}>
                  <Link
                    href={tool.status === "locked" ? "/billing" : `/tools/${tool.slug}`}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center justify-center rounded-lg p-2 transition-all",
                      pathname.startsWith(`/tools/${tool.slug}`)
                        ? "bg-primary/10 text-primary-400"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <tool.icon className="h-4 w-4" />
                    {tool.status === "locked" && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 grid place-items-center rounded-full bg-card border border-border">
                        <LockKeyhole className="h-2 w-2 text-muted-foreground/50" />
                      </span>
                    )}
                  </Link>
                </SideTooltip>
              ))}
            </div>
          ) : (
            <div className="space-y-0.5">
              {allTools.map((tool) => (
                <ToolLink
                  key={tool.slug}
                  tool={tool}
                  active={pathname.startsWith(`/tools/${tool.slug}`)}
                  pathname={pathname}
                  onClick={onNavigate}
                  expandedMenus={expandedMenus}
                  toggleMenu={toggleMenu}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Modules by Category ── */}
        <div className="mb-3">
          {!collapsed && (
            <p className="px-2 mb-1.5 text-2xs font-bold uppercase tracking-wider text-muted-foreground/60">
              Modules
            </p>
          )}

          {collapsed ? (
            /* Collapsed: show module icons only */
            <div className="space-y-0.5">
              {allModules.map((mod) => (
                <SideTooltip
                  key={mod.slug}
                  label={`${mod.shortName}${isModuleActive(mod.slug) ? " (active)" : ""}`}
                >
                  <CollapsedModuleLink
                    module={mod}
                    active={isModuleActive(mod.slug)}
                    onClick={onNavigate}
                    isFavorite={favorites.includes(mod.slug)}
                    onToggleFavorite={() => toggleFavorite(mod.slug)}
                  />
                </SideTooltip>
              ))}
            </div>
          ) : (
            /* Expanded: grouped by category */
            <div className="space-y-3">
              {(Object.entries(groupedModules) as [ModuleCategory, ModuleDefinition[]][]).map(
                ([category, mods]) => {
                  if (mods.length === 0) return null;
                  return (
                    <div key={category}>
                      <p className="px-2 mb-1 text-2xs font-bold uppercase tracking-wider text-muted-foreground/40">
                        {categoryLabels[category]}
                      </p>
                      <div className="space-y-0.5">
                        {mods.map((mod) => (
                          <ModuleLink
                            key={mod.slug}
                            module={mod}
                            active={isModuleActive(mod.slug)}
                            collapsed={false}
                            pathname={pathname}
                            onClick={onNavigate}
                            isFavorite={favorites.includes(mod.slug)}
                            onToggleFavorite={() => toggleFavorite(mod.slug)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          )}
        </div>

        {/* ── Admin Nav ── */}
        {userRole === "admin" && (
          <div className="mt-auto pt-3 border-t border-border space-y-0.5">
            {adminNav.map((item) => (
              <SideTooltip key={item.href} label={item.label}>
                <NavLink
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  active={isActive(item.href)}
                  collapsed={collapsed}
                  onClick={onNavigate}
                />
              </SideTooltip>
            ))}
          </div>
        )}
      </nav>

      {/* ═══ Footer ═══ */}
      <div className="border-t border-border p-3 space-y-2 shrink-0">
        {/* Collapse toggle (when collapsed) */}
        {collapsed && (
          <button
            onClick={toggleCollapsed}
            className="flex w-full items-center justify-center rounded-lg py-2 text-muted-foreground hover:bg-accent hover:text-foreground transition"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}

        {/* Plan badge */}
        {!collapsed && (
          <div className="rounded-xl border border-border bg-muted p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-2xs font-bold uppercase tracking-wider text-primary-400">
                Your plan
              </p>
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            </div>
            <p className="text-sm font-bold text-foreground">Plan and billing</p>
            <p className="mt-0.5 text-2xs text-muted-foreground">
              {availableModules.length} modules active
            </p>
            <Link
              href="/billing"
              onClick={onNavigate}
              className="mt-2 flex items-center justify-center gap-1 rounded-lg bg-accent py-1.5 text-2xs font-bold text-foreground/70 hover:bg-accent/80 transition"
            >
              <CreditCard className="h-3 w-3" />
              View plan
            </Link>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-2.5 rounded-lg border border-destructive/15 bg-destructive/5 py-2 text-sm font-bold text-destructive-text/70 hover:bg-destructive/10 hover:text-destructive-text transition w-full",
            collapsed ? "justify-center px-0" : "px-3",
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && "Logout"}
        </button>
      </div>
    </div>
  );
}

// ═══ Search Trigger ═══════════════════════════════════════════════════════
function SearchTrigger({ collapsed }: { collapsed: boolean }) {
  const { setSearchOpen } = useSidebarStore();

  return (
    <button
      onClick={() => setSearchOpen(true)}
      className={cn(
        "flex items-center gap-2 rounded-lg border border-border bg-muted w-full transition hover:bg-accent",
        collapsed ? "justify-center p-2.5" : "px-3 py-2.5",
      )}
    >
      <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      {!collapsed && (
        <>
          <span className="text-xs font-medium text-muted-foreground flex-1 text-left">
            Search...
          </span>
          <kbd className="rounded-lg border border-border bg-background px-1.5 py-0.5 text-2xs font-bold text-muted-foreground">
            ⌘K
          </kbd>
        </>
      )}
    </button>
  );
}

// ═══ NavLink ═════════════════════════════════════════════════════════════
function NavLink({
  href,
  label,
  icon: Icon,
  active,
  collapsed,
  badge,
  badgeColor = "bg-primary",
  onClick,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  collapsed: boolean;
  badge?: number;
  badgeColor?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-all duration-150",
        collapsed && "justify-center",
        active
          ? "bg-primary/10 text-primary-400"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {active && (
        <motion.span
          layoutId="nav-active-indicator"
          className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-primary"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      )}
      <Icon className={cn("h-4 w-4 shrink-0", active && "text-primary-400")} />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {badge !== undefined && badge > 0 && (
            <span className={cn("rounded-full px-1.5 py-0.5 text-2xs font-bold text-foreground", badgeColor)}>
              {badge > 99 ? "99+" : badge}
            </span>
          )}
        </>
      )}
    </Link>
  );
}

// ═══ ToolLink (expanded sidebar) ═══════════════════════════════════════════
function ToolLink({
  tool,
  active,
  pathname,
  onClick,
  expandedMenus,
  toggleMenu,
}: {
  tool: ToolDefinition;
  active: boolean;
  pathname: string;
  onClick?: () => void;
  expandedMenus: Record<string, boolean>;
  toggleMenu: (id: string) => void;
}) {
  const menuId = `tool-${tool.slug}`;
  const expanded = expandedMenus[menuId] ?? false;

  // Auto-expand when tool is active
  useEffect(() => {
    if (active && !expanded) {
      toggleMenu(menuId);
    }
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentSection = useMemo(() => {
    const segments = pathname.split("/");
    return segments[3] || "";
  }, [pathname]);

  const isLocked = tool.status === "locked";
  const href = isLocked ? "/billing" : `/tools/${tool.slug}`;

  return (
    <div>
      <div className="flex items-center gap-0.5">
        <Link
          href={href}
          onClick={onClick}
          className={cn(
            "group flex flex-1 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all duration-150 min-w-0",
            active
              ? "bg-primary/10 text-primary-400"
              : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          <tool.icon className={cn("h-4 w-4 shrink-0", active && "text-primary-400")} />
          <span className="flex-1 truncate text-xs">{tool.shortName}</span>
          {tool.status === "locked" && (
            <LockKeyhole className="h-3 w-3 text-muted-foreground/40" />
          )}
          {tool.status === "setup" && (
            <span className="rounded-lg bg-primary/10 px-1 py-0.5 text-2xs font-bold uppercase text-primary-400">
              New
            </span>
          )}
          {tool.status === "active" && (
            <span className="h-1.5 w-1.5 rounded-full bg-success shrink-0" />
          )}
        </Link>

        {/* Expand button for tools with sections */}
        {tool.sections.length > 0 && (
          <button
            onClick={() => toggleMenu(menuId)}
            className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-muted-foreground/40 hover:bg-accent hover:text-foreground transition"
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            <ChevronDown
              className={cn(
                "h-3 w-3 transition-transform duration-200",
                expanded && "rotate-180",
              )}
            />
          </button>
        )}
      </div>

      {/* Nested section links */}
      <AnimatePresence>
        {expanded && tool.sections.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="ml-4 mt-0.5 space-y-0 border-l border-border pl-2">
              {tool.sections.map((section) => {
                const sectionActive = active && currentSection === section.slug;
                return (
                  <Link
                    key={section.slug}
                    href={`/tools/${tool.slug}/${section.slug}`}
                    onClick={onClick}
                    className={cn(
                      "flex items-center gap-2 rounded-lg py-1.5 pr-2 text-xs font-medium transition-all",
                      sectionActive
                        ? "bg-primary/5 text-primary-400"
                        : "text-muted-foreground/60 hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <section.icon className="h-3 w-3 shrink-0" />
                    <span className="truncate">{section.label}</span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══ ModuleLink (expanded) ════════════════════════════════════════════════
function ModuleLink({
  module,
  active,
  collapsed,
  pathname,
  onClick,
  isFavorite,
  onToggleFavorite,
}: {
  module: ModuleDefinition;
  active: boolean;
  collapsed: boolean;
  pathname: string;
  onClick?: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const { expandedMenus, toggleMenu } = useSidebarStore();
  const menuId = `module-${module.slug}`;
  const expanded = expandedMenus[menuId] ?? false;

  // Auto-expand if module is active
  useEffect(() => {
    if (active && !expanded) {
      toggleMenu(menuId);
    }
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentSection = useMemo(() => {
    const segments = pathname.split("/");
    return segments[3] || "";
  }, [pathname]);

  return (
    <div>
      <div className="flex items-center gap-0.5">
        <Link
          href={module.status === "locked" ? "/billing" : module.defaultRoute}
          onClick={onClick}
          className={cn(
            "group flex flex-1 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all duration-150 min-w-0",
            active
              ? "bg-primary/10 text-primary-400"
              : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          <module.icon className={cn("h-4 w-4 shrink-0", active && "text-primary-400")} />
          <span className="flex-1 truncate text-xs">{module.shortName}</span>
          {module.isBeta && (
            <span className="rounded-lg bg-warning/15 px-1 py-0.5 text-2xs font-bold uppercase text-warning">
              Beta
            </span>
          )}
          {module.status === "locked" && (
            <span className="text-2xs font-bold uppercase text-muted-foreground/40">Pro</span>
          )}
        </Link>

        {/* Expand button */}
        {module.navigation.length > 0 && (
          <button
            onClick={() => toggleMenu(menuId)}
            className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-muted-foreground/40 hover:bg-accent hover:text-foreground transition"
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            <ChevronDown
              className={cn(
                "h-3 w-3 transition-transform duration-200",
                expanded && "rotate-180",
              )}
            />
          </button>
        )}

        {/* Favorite toggle */}
        <button
          onClick={onToggleFavorite}
          className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-transparent hover:bg-accent hover:text-muted-foreground transition group-hover:text-muted-foreground/40"
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          {isFavorite ? (
            <Star className="h-3 w-3 fill-warning text-muted-foreground" />
          ) : (
            <StarOff className="h-3 w-3" />
          )}
        </button>
      </div>

      {/* Nested nav items */}
      <AnimatePresence>
        {expanded && module.navigation.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="ml-4 mt-0.5 space-y-0 border-l border-border pl-2">
              {module.navigation.map((navItem) => {
                const itemActive =
                  active && currentSection === navItem.slug;
                return (
                  <Link
                    key={navItem.slug}
                    href={`/tools/${module.slug}/${navItem.slug}`}
                    onClick={onClick}
                    className={cn(
                      "flex items-center gap-2 rounded-lg py-1.5 pr-2 text-xs font-medium transition-all",
                      itemActive
                        ? "bg-primary/5 text-primary-400"
                        : "text-muted-foreground/60 hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <navItem.icon className="h-3 w-3 shrink-0" />
                    <span className="truncate">{navItem.label}</span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══ CollapsedModuleLink ══════════════════════════════════════════════════
function CollapsedModuleLink({
  module,
  active,
  onClick,
  isFavorite,
  onToggleFavorite,
}: {
  module: ModuleDefinition;
  active: boolean;
  onClick?: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  return (
    <div className="group relative">
      <Link
        href={module.status === "locked" ? "/billing" : module.defaultRoute}
        onClick={onClick}
        className={cn(
          "flex items-center justify-center rounded-lg p-2 transition-all",
          active
            ? "bg-primary/10 text-primary-400"
            : "text-muted-foreground hover:bg-accent hover:text-foreground",
        )}
      >
        <module.icon className="h-4 w-4" />
        {isFavorite && (
          <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-warning" />
        )}
      </Link>
      {/* Favorite toggle on hover */}
      <button
        onClick={(e) => {
          e.preventDefault();
          onToggleFavorite();
        }}
        className="absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-card border border-border opacity-0 group-hover:opacity-100 transition"
        aria-label={isFavorite ? "Remove favorite" : "Add favorite"}
      >
        {isFavorite ? (
          <Star className="h-2.5 w-2.5 fill-warning text-muted-foreground" />
        ) : (
          <Star className="h-2.5 w-2.5 text-muted-foreground" />
        )}
      </button>
    </div>
  );
}
