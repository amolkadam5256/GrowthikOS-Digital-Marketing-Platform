"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { asShown } from "@/i18n/client";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  CornerDownLeft,
  Home,
  LayoutDashboard,
  CreditCard,
  Settings2,
  Sparkles,
  Megaphone,
  Users,
  Zap,
  Mail,
  MessageCircle,
  BarChart3,
  Workflow,
  Bot,
  Globe,
  FileText,
  Calendar,
  Share2,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useSidebarStore } from "@/store/sidebarStore";
import { getAllModules, getModule } from "@/features/tools/moduleRegistry";

type CommandItem = {
  id: string;
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  category: "Navigation" | "Modules" | "Actions" | "Recent";
  keywords?: string[];
};

// Static navigation items
const staticCommands: CommandItem[] = [
  { id: "nav-home", label: "Home", description: "Dashboard home", href: "/home", icon: Home, category: "Navigation" },
  { id: "nav-dashboard", label: "Dashboard", description: "Analytics dashboard", href: "/dashboard", icon: LayoutDashboard, category: "Navigation" },
  { id: "nav-billing", label: "Billing", description: "Plan and invoices", href: "/billing", icon: CreditCard, category: "Navigation" },
  { id: "nav-settings", label: "Settings", description: "Account settings", href: "/settings", icon: Settings2, category: "Navigation" },
  { id: "nav-admin", label: "Super Admin", description: "Admin control panel", href: "/dashboard/admin", icon: Sparkles, category: "Navigation" },
];

// Quick action items
const actionCommands: CommandItem[] = [
  { id: "act-campaign", label: "Create Campaign", description: "Start a new WhatsApp or email campaign", href: "/tools/whatsapp/campaigns", icon: Megaphone, category: "Actions", keywords: ["campaign", "broadcast", "send"] },
  { id: "act-contact", label: "Add Contact", description: "Add a new contact to your CRM", href: "/tools/whatsapp/contacts", icon: Users, category: "Actions", keywords: ["contact", "add", "subscriber"] },
  { id: "act-broadcast", label: "Send Broadcast", description: "Send a WhatsApp broadcast", href: "/tools/whatsapp/campaigns", icon: Zap, category: "Actions", keywords: ["broadcast", "whatsapp", "send"] },
  { id: "act-email", label: "Compose Email", description: "Create a new email campaign", href: "/tools/email/campaigns", icon: Mail, category: "Actions", keywords: ["email", "compose", "send"] },
  { id: "act-automation", label: "Build Automation", description: "Create a new workflow automation", href: "/tools/automation/workflows", icon: Workflow, category: "Actions", keywords: ["automation", "workflow", "trigger"] },
  { id: "act-ai", label: "Ask AI Assistant", description: "Generate content with AI", href: "/tools/ai-assistant/content", icon: Bot, category: "Actions", keywords: ["ai", "generate", "content"] },
];

// Map module icon names
const moduleIconMap: Record<string, LucideIcon> = {
  "MessageCircle": MessageCircle,
  "Mail": Mail,
  "Users": Users,
  "Search": Search,
  "Megaphone": Megaphone,
  "Share2": Share2,
  "PieChart": BarChart3,
  "Bot": Bot,
  "Workflow": Workflow,
  "Globe": Globe,
  "ClipboardList": FileText,
  "Calendar": Calendar,
  "CreditCard": CreditCard,
  "FileText": FileText,
};

// Fallback
const FallbackIcon = Search;

export function CommandPalette() {
  const { searchOpen, setSearchOpen, recents } = useSidebarStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setSearchOpen]);

  // Focus input when opened
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => {
        setQuery("");
        setSelectedIndex(0);
        inputRef.current?.focus();
      }, 50);
    }
  }, [searchOpen]);

  // Build all command items
  const allCommands = useMemo(() => {
    const items: CommandItem[] = [...staticCommands, ...actionCommands];

    // Module commands
    const modules = getAllModules();
    for (const mod of modules) {
      const Icon = moduleIconMap[mod.icon.displayName || ""] || FallbackIcon;
      items.push({
        id: `mod-${mod.slug}`,
        label: mod.name,
        description: mod.description,
        href: mod.defaultRoute,
        icon: Icon,
        category: "Modules",
        keywords: [mod.slug, mod.shortName, mod.name],
      });

      // Module sub-navigation
      for (const nav of mod.navigation) {
        items.push({
          id: `mod-${mod.slug}-${nav.slug}`,
          label: `${mod.shortName} / ${nav.label}`,
          description: nav.description,
          href: `/tools/${mod.slug}/${nav.slug}`,
          icon: nav.icon,
          category: "Modules",
          keywords: [mod.slug, mod.shortName, nav.slug, nav.label],
        });
      }
    }

    // Recent items
    for (const recent of recents) {
      const Icon = moduleIconMap[recent.icon || ""] || FallbackIcon;
      items.push({
        id: `recent-${recent.href}`,
        label: recent.label,
        description: recent.href,
        href: recent.href,
        icon: Icon,
        category: "Recent",
        keywords: [recent.label],
      });
    }

    return items;
  }, [recents]);

  // Filter commands
  const filtered = useMemo(() => {
    if (!query.trim()) {
      // Show grouped defaults
      return allCommands.filter(
        (item) =>
          item.category === "Navigation" ||
          item.category === "Actions" ||
          item.category === "Recent",
      );
    }

    const q = query.toLowerCase();
    return allCommands.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        asShown(item.label).toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords?.some((kw) => kw.toLowerCase().includes(q)),
    );
  }, [query, allCommands]);

  // Group filtered results
  const grouped = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    for (const item of filtered) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [filtered]);

  // Flatten for keyboard navigation
  const flat = useMemo(() => Object.values(grouped).flat(), [grouped]);

  // Keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!searchOpen) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, flat.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = flat[selectedIndex];
        if (item) {
          router.push(item.href);
          setSearchOpen(false);
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen, flat, selectedIndex, router, setSearchOpen]);

  if (!searchOpen) return null;

  let runningIndex = -1;

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh] px-4"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border-border bg-card shadow-2xl"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search modules, pages, actions..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                className="flex-1 bg-transparent text-sm text-foreground placeholder-muted-foreground outline-none"
              />
              <kbd className="rounded-lg border border-border bg-muted px-1.5 py-0.5 text-2xs font-bold text-muted-foreground">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[50vh] overflow-y-auto cmd-scroll p-2">
              {flat.length === 0 && (
                <div className="py-12 text-center">
                  <Search className="mx-auto h-8 w-8 text-foreground/10" />
                  <p className="mt-3 text-sm font-medium text-muted-foreground">
                    No results found for &ldquo;{query}&rdquo;
                  </p>
                </div>
              )}

              {Object.entries(grouped).map(([category, items]) => (
                <div key={category} className="mb-2">
                  <p className="px-3 py-1.5 text-2xs font-bold uppercase tracking-wider text-foreground/20">
                    {category}
                  </p>
                  {items.map((item) => {
                    runningIndex++;
                    const isSelected = runningIndex === selectedIndex;
                    const itemIndex = runningIndex;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          router.push(item.href);
                          setSearchOpen(false);
                        }}
                        onMouseEnter={() => setSelectedIndex(itemIndex)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition",
                          isSelected
                            ? "bg-primary/10"
                            : "hover:bg-accent",
                        )}
                      >
                        <span
                          className={cn(
                            "grid h-7 w-7 shrink-0 place-items-center rounded-lg",
                            isSelected
                              ? "bg-primary/20 text-primary-400"
                              : "bg-muted text-foreground/40",
                          )}
                        >
                          <item.icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "truncate text-sm font-bold",
                              isSelected ? "text-foreground" : "text-foreground/70",
                            )}
                          >
                            {item.label}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {item.description}
                          </p>
                        </div>
                        {isSelected && (
                          <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-primary-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-border px-4 py-2.5">
              <div className="flex items-center gap-3 text-2xs font-bold text-foreground/20">
                <span className="flex items-center gap-1">
                  <kbd className="rounded-lg border border-border bg-muted px-1 py-0.5 text-2xs">
                    ↑↓
                  </kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded-lg border border-border bg-muted px-1 py-0.5 text-2xs">
                    ↵
                  </kbd>
                  Select
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded-lg border border-border bg-muted px-1 py-0.5 text-2xs">
                    ESC
                  </kbd>
                  Close
                </span>
              </div>
              <span className="text-2xs font-bold text-foreground/20">
                {flat.length} results
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
