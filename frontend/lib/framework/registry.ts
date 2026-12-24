// ── Enterprise Module Framework – Module Registry ───────────────────────────
// Centralized registry for all modules. Supports dynamic registration,
// discovery, dependency checking, versioning, and hot registration.

import type {
  ModuleManifest,
  ModuleCategory,
  ModuleStatus,
  PlanTier,
  ModulePermission,
  ModuleContext,
  ModuleDependency,
} from "./types";
import { planMeetsTier } from "./types";

// ── Registry Store ──────────────────────────────────────────────────────────
const registry = new Map<string, ModuleManifest>();
const moduleOrder: string[] = [];

// ── Registration ────────────────────────────────────────────────────────────
export function registerModule(manifest: ModuleManifest): void {
  if (registry.has(manifest.slug)) {
    if (process.env.NODE_ENV === "development") {
      console.warn(`[ModuleRegistry] Module "${manifest.slug}" is already registered. Overwriting.`);
    }
  } else {
    moduleOrder.push(manifest.slug);
  }
  registry.set(manifest.slug, manifest);
}

export function unregisterModule(slug: string): void {
  registry.delete(slug);
  const idx = moduleOrder.indexOf(slug);
  if (idx !== -1) moduleOrder.splice(idx, 1);
}

export function hotRegisterModule(manifest: ModuleManifest): void {
  registerModule(manifest);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("growthikos:module:registered", { detail: { slug: manifest.slug } }));
  }
}

// ── Getters ─────────────────────────────────────────────────────────────────
export function getModule(slug: string): ModuleManifest | undefined {
  return registry.get(slug);
}

export function getAllModules(): ModuleManifest[] {
  return moduleOrder.map((slug) => registry.get(slug)!).filter(Boolean);
}

export function getModulesByStatus(...statuses: ModuleStatus[]): ModuleManifest[] {
  return getAllModules().filter((m) => statuses.includes(m.status));
}

export function getModulesByCategory(category: ModuleCategory): ModuleManifest[] {
  return getAllModules().filter((m) => m.category === category);
}

export function getAvailableModules(userPlan: PlanTier): ModuleManifest[] {
  return getAllModules().filter(
    (m) => m.status !== "coming_soon" && m.status !== "disabled" && planMeetsTier(userPlan, m.requiredPlan)
  );
}

export function getLockedModules(userPlan: PlanTier): ModuleManifest[] {
  return getAllModules().filter(
    (m) => m.status !== "coming_soon" && m.status !== "disabled" && !planMeetsTier(userPlan, m.requiredPlan)
  );
}

export function getModulesByPermission(permissions: ModulePermission[]): ModuleManifest[] {
  return getAllModules().filter((m) =>
    permissions.some((p) => m.permissions.includes(p))
  );
}

export function getGroupedByCategory(userPlan?: PlanTier): Record<ModuleCategory, ModuleManifest[]> {
  const modules = userPlan ? getAvailableModules(userPlan) : getAllModules();
  const grouped: Record<string, ModuleManifest[]> = {};
  for (const mod of modules) {
    if (!grouped[mod.category]) grouped[mod.category] = [];
    grouped[mod.category].push(mod);
  }
  return grouped as Record<ModuleCategory, ModuleManifest[]>;
}

// ── Dependency Checking ─────────────────────────────────────────────────────
export function checkDependencies(slug: string): { satisfied: boolean; missing: string[] } {
  const mod = getModule(slug);
  if (!mod) return { satisfied: false, missing: [`Module "${slug}" not found`] };

  const missing: string[] = [];
  for (const dep of mod.dependencies) {
    const depMod = getModule(dep.moduleSlug);
    if (!depMod) {
      if (dep.required) missing.push(dep.moduleSlug);
      continue;
    }
    if (dep.minVersion && depMod.version < dep.minVersion) {
      missing.push(`${dep.moduleSlug}@${dep.minVersion}+`);
    }
  }

  return { satisfied: missing.length === 0, missing };
}

export function getDependents(slug: string): ModuleManifest[] {
  return getAllModules().filter((m) =>
    m.dependencies.some((d) => d.moduleSlug === slug)
  );
}

// ── Module Context Builder ──────────────────────────────────────────────────
export function buildModuleContext(
  slug: string,
  userPlan: PlanTier,
  userPermissions: ModulePermission[]
): ModuleContext | null {
  const manifest = getModule(slug);
  if (!manifest) return null;

  const isActive = manifest.status === "active" && planMeetsTier(userPlan, manifest.requiredPlan);
  const deps = checkDependencies(slug);

  return {
    manifest,
    isActive: isActive && deps.satisfied,
    userPlan,
    userPermissions: userPermissions.filter((p) => manifest.permissions.includes(p)),
    settings: {},
  };
}

// ── Search ──────────────────────────────────────────────────────────────────
export function searchModules(query: string): ModuleManifest[] {
  const q = query.toLowerCase();
  return getAllModules().filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.shortName.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.searchKeywords.some((k) => k.term.toLowerCase().includes(q))
  );
}

// ── Category Metadata ───────────────────────────────────────────────────────
export const MODULE_CATEGORY_META: Record<ModuleCategory, { label: string; description: string }> = {
  communication: { label: "Communication", description: "WhatsApp, Email, and messaging tools" },
  marketing: { label: "Marketing", description: "Ads, SEO, social media, and campaigns" },
  sales: { label: "Sales", description: "CRM, pipeline, and deal management" },
  analytics: { label: "Analytics", description: "Data, reports, and insights" },
  productivity: { label: "Productivity", description: "Projects, calendar, and team tools" },
  ai: { label: "AI & Automation", description: "AI assistant and workflow automation" },
  content: { label: "Content", description: "Website builder and knowledge base" },
  finance: { label: "Finance", description: "Invoices, billing, and payments" },
};

// ── Version Checking ────────────────────────────────────────────────────────
export function getModuleVersion(slug: string): string | null {
  return getModule(slug)?.version ?? null;
}

export function isModuleOutdated(slug: string, minVersion: string): boolean {
  const version = getModuleVersion(slug);
  if (!version) return true;
  return version < minVersion;
}

// ── Enable / Disable ────────────────────────────────────────────────────────
export function enableModule(slug: string): void {
  const mod = getModule(slug);
  if (mod && mod.status === "disabled") {
    mod.status = "active";
  }
}

export function disableModule(slug: string): void {
  const mod = getModule(slug);
  if (mod) {
    mod.status = "disabled";
  }
}

// ── Registry Stats ──────────────────────────────────────────────────────────
export function getRegistryStats() {
  const all = getAllModules();
  return {
    total: all.length,
    active: all.filter((m) => m.status === "active").length,
    locked: all.filter((m) => m.status === "locked").length,
    comingSoon: all.filter((m) => m.status === "coming_soon").length,
    disabled: all.filter((m) => m.status === "disabled").length,
    error: all.filter((m) => m.status === "error").length,
  };
}
