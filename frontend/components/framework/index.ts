// ── Framework Components — Barrel Export ─────────────────────────────────────
// Re-export all framework UI components for easy importing.

export { ModuleLayout } from "./ModuleLayout";
export type { ModuleLayoutProps } from "./ModuleLayout";

export { ModuleDashboard } from "./ModuleDashboard";
export type { ModuleDashboardProps } from "./ModuleDashboard";

export { ModuleOverview } from "./ModuleOverview";
export type { ModuleOverviewProps } from "./ModuleOverview";

export { ModuleSettings } from "./ModuleSettings";
export type { ModuleSettingsProps } from "./ModuleSettings";

export {
  ModuleLoading,
  ModuleError,
  ModuleNotFound,
  ModuleLocked,
} from "./ModuleStates";
export type { ModuleLoadingProps, ModuleErrorProps } from "./ModuleStates";
