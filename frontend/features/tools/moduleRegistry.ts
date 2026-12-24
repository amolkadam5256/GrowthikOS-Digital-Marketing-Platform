import { type LucideIcon } from "lucide-react";

// ── Plan Tiers ──────────────────────────────────────────────────────────────
export type PlanTier =
  | "free"
  | "starter"
  | "professional"
  | "business"
  | "enterprise";

export const PLAN_ORDER: PlanTier[] = [
  "free",
  "starter",
  "professional",
  "business",
  "enterprise",
];

export function planMeetsRequired(
  userPlan: PlanTier,
  requiredPlan: PlanTier,
): boolean {
  return PLAN_ORDER.indexOf(userPlan) >= PLAN_ORDER.indexOf(requiredPlan);
}

// ── Permission ──────────────────────────────────────────────────────────────
export type Permission =
  | "read"
  | "write"
  | "delete"
  | "admin"
  | "export"
  | "billing";

// ── Navigation Item ─────────────────────────────────────────────────────────
export type ModuleNavItem = {
  slug: string;
  label: string;
  icon: LucideIcon;
  description: string;
  badge?: string;
  children?: ModuleNavItem[];
};

// ── Dashboard Widget ────────────────────────────────────────────────────────
export type ModuleWidget = {
  id: string;
  title: string;
  component: string; // dynamic import key
  width: "sm" | "md" | "lg" | "full";
  height: "sm" | "md" | "lg";
};

// ── Module Definition ───────────────────────────────────────────────────────
export type ModuleDefinition = {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  longDescription: string;
  icon: LucideIcon;
  accent: string;
  status: "active" | "locked" | "setup" | "coming_soon";
  requiredPlan: PlanTier;
  permissions: Permission[];
  route: string;
  defaultRoute: string;
  navigation: ModuleNavItem[];
  widgets: ModuleWidget[];
  apis: string[];
  settingsRoute?: string;
  category: ModuleCategory;
  version: string;
  isBeta?: boolean;
};

export type ModuleCategory =
  | "communication"
  | "marketing"
  | "sales"
  | "analytics"
  | "productivity"
  | "ai"
  | "content"
  | "finance";

// ── Registry ────────────────────────────────────────────────────────────────
const moduleRegistry = new Map<string, ModuleDefinition>();

export function registerModule(module: ModuleDefinition): void {
  moduleRegistry.set(module.slug, module);
}

export function unregisterModule(slug: string): void {
  moduleRegistry.delete(slug);
}

export function getModule(slug: string): ModuleDefinition | undefined {
  return moduleRegistry.get(slug);
}

export function getAllModules(): ModuleDefinition[] {
  return Array.from(moduleRegistry.values());
}

export function getAvailableModules(userPlan: PlanTier): ModuleDefinition[] {
  return getAllModules().filter(
    (m) =>
      m.status !== "coming_soon" && planMeetsRequired(userPlan, m.requiredPlan),
  );
}

export function getLockedModules(userPlan: PlanTier): ModuleDefinition[] {
  return getAllModules().filter(
    (m) =>
      m.status !== "coming_soon" &&
      !planMeetsRequired(userPlan, m.requiredPlan),
  );
}

export function getModulesByCategory(
  userPlan: PlanTier,
): Record<ModuleCategory, ModuleDefinition[]> {
  const available = getAvailableModules(userPlan);
  const grouped: Record<string, ModuleDefinition[]> = {};
  for (const mod of available) {
    if (!grouped[mod.category]) grouped[mod.category] = [];
    grouped[mod.category].push(mod);
  }
  return grouped as Record<ModuleCategory, ModuleDefinition[]>;
}

export function getModuleNavigation(slug: string): ModuleNavItem[] {
  const mod = getModule(slug);
  return mod?.navigation ?? [];
}

export function getModuleWidgets(slug: string): ModuleWidget[] {
  const mod = getModule(slug);
  return mod?.widgets ?? [];
}

// ── Category Metadata ───────────────────────────────────────────────────────
export const MODULE_CATEGORIES: Record<
  ModuleCategory,
  { label: string; description: string }
> = {
  communication: {
    label: "Communication",
    description: "WhatsApp, Email, and messaging tools",
  },
  marketing: {
    label: "Marketing",
    description: "Ads, SEO, social media, and campaigns",
  },
  sales: { label: "Sales", description: "CRM, pipeline, and deal management" },
  analytics: { label: "Analytics", description: "Data, reports, and insights" },
  productivity: {
    label: "Productivity",
    description: "Projects, calendar, and team tools",
  },
  ai: {
    label: "AI & Automation",
    description: "AI assistant and workflow automation",
  },
  content: {
    label: "Content",
    description: "Website builder and knowledge base",
  },
  finance: { label: "Finance", description: "Invoices, billing, and payments" },
};
