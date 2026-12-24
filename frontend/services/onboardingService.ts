/**
 * Phase 6 – Onboarding API Service
 *
 * Communicates with the /api/v1/onboarding backend endpoints.
 */

import { apiFetch } from "./api";

// ── Types ───────────────────────────────────────────────────────────────────

export interface OnboardingProgress {
  id: number;
  user_id: number;
  org_id: number | null;
  current_step: number;
  is_completed: boolean;
  completed_at: string | null;
  skipped: boolean;
  step_flags: Record<string, boolean> | null;
  progress_pct: number;
  created_at: string;
  updated_at: string;
}

export interface SetupChecklistItem {
  id: number;
  user_id: number;
  org_id: number | null;
  key: string;
  label: string;
  description: string | null;
  is_done: boolean;
  completed_at: string | null;
  sort_order: number;
}

export interface DashboardLayout {
  id: number;
  user_id: number;
  name: string;
  is_active: boolean;
  widgets: Record<string, unknown>[] | null;
}

export interface PinnedModule {
  id: number;
  user_id: number;
  module_slug: string;
  sort_order: number;
}

export interface FavouriteModule {
  id: number;
  user_id: number;
  module_slug: string;
}

export interface RecentModule {
  id: number;
  user_id: number;
  module_slug: string;
  accessed_at: string;
}

export interface GuidedTour {
  id: number;
  user_id: number;
  tour_key: string;
  is_completed: boolean;
  completed_at: string | null;
  current_step: number;
}

export interface TeamInvitation {
  id: number;
  org_id: number;
  invited_by: number | null;
  email: string;
  role: string;
  status: string;
  sent_at: string;
  accepted_at: string | null;
  cancelled_at: string | null;
}

export interface WorkspaceTemplate {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  default_widgets: Record<string, unknown>[] | null;
  default_modules: string[] | null;
  is_active: boolean;
}

export interface OnboardingOverview {
  progress: OnboardingProgress;
  checklist: SetupChecklistItem[];
  pinned_modules: PinnedModule[];
  favourite_modules: FavouriteModule[];
  recent_modules: RecentModule[];
  tours: GuidedTour[];
  invitations: TeamInvitation[];
}

export interface OrganizationSetupData {
  name?: string;
  business_type?: string;
  industry?: string;
  company_size?: string;
  website?: string;
  logo_url?: string;
  primary_color?: string;
  timezone?: string;
  language?: string;
  country?: string;
  currency?: string;
}

export interface WorkspaceSetupData {
  name: string;
  description?: string;
  logo_url?: string;
  color?: string;
}

export interface InitialConfigData {
  brand_settings?: Record<string, unknown>;
  business_hours?: Record<string, unknown>;
  notification_preferences?: Record<string, unknown>;
  default_dashboard?: string;
  date_format?: string;
  time_format?: string;
  language?: string;
  theme?: string;
}

// ── Progress ────────────────────────────────────────────────────────────────

export async function getProgress(): Promise<OnboardingProgress> {
  return apiFetch<OnboardingProgress>("/api/v1/onboarding/progress");
}

export async function updateProgress(data: {
  current_step?: number;
  is_completed?: boolean;
  skipped?: boolean;
}): Promise<OnboardingProgress> {
  return apiFetch<OnboardingProgress>("/api/v1/onboarding/progress", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function advanceStep(step: number, completed = true): Promise<OnboardingProgress> {
  return apiFetch<OnboardingProgress>("/api/v1/onboarding/progress/step", {
    method: "POST",
    body: JSON.stringify({ step, completed }),
  });
}

// ─── Checklist ──────────────────────────────────────────────────────────────

export async function getChecklist(): Promise<SetupChecklistItem[]> {
  return apiFetch<SetupChecklistItem[]>("/api/v1/onboarding/checklist");
}

export async function updateChecklist(
  items: { key: string; is_done: boolean }[],
): Promise<SetupChecklistItem[]> {
  return apiFetch<SetupChecklistItem[]>("/api/v1/onboarding/checklist", {
    method: "PATCH",
    body: JSON.stringify({ items }),
  });
}

// ─── Wizard Steps ───────────────────────────────────────────────────────────

export async function submitOrgSetup(
  data: OrganizationSetupData,
): Promise<OnboardingProgress> {
  return apiFetch<OnboardingProgress>("/api/v1/onboarding/wizard/org-setup", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function submitWorkspaceSetup(
  data: WorkspaceSetupData,
): Promise<OnboardingProgress> {
  return apiFetch<OnboardingProgress>("/api/v1/onboarding/wizard/workspace", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function submitModuleSelection(
  selectedModules: string[],
): Promise<OnboardingProgress> {
  return apiFetch<OnboardingProgress>("/api/v1/onboarding/wizard/module-selection", {
    method: "POST",
    body: JSON.stringify({ selected_modules: selectedModules }),
  });
}

export async function submitInitialConfig(
  data: InitialConfigData,
): Promise<OnboardingProgress> {
  return apiFetch<OnboardingProgress>("/api/v1/onboarding/wizard/config", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function submitSampleData(
  enable: boolean,
  categories?: string[],
): Promise<OnboardingProgress> {
  return apiFetch<OnboardingProgress>("/api/v1/onboarding/wizard/sample-data", {
    method: "POST",
    body: JSON.stringify({ enable, categories }),
  });
}

// ─── Dashboard Layout ───────────────────────────────────────────────────────

export async function getLayouts(): Promise<DashboardLayout[]> {
  return apiFetch<DashboardLayout[]>("/api/v1/onboarding/layout");
}

export async function createLayout(
  name: string,
  widgets?: Record<string, unknown>[],
): Promise<DashboardLayout> {
  return apiFetch<DashboardLayout>("/api/v1/onboarding/layout", {
    method: "POST",
    body: JSON.stringify({ name, widgets }),
  });
}

export async function updateLayout(
  layoutId: number,
  data: { name?: string; is_active?: boolean; widgets?: Record<string, unknown>[] },
): Promise<DashboardLayout> {
  return apiFetch<DashboardLayout>(`/api/v1/onboarding/layout/${layoutId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteLayout(layoutId: number): Promise<void> {
  await apiFetch(`/api/v1/onboarding/layout/${layoutId}`, { method: "DELETE" });
}

// ─── Modules ────────────────────────────────────────────────────────────────

export async function getPinnedModules(): Promise<PinnedModule[]> {
  return apiFetch<PinnedModule[]>("/api/v1/onboarding/modules/pinned");
}

export async function setPinnedModules(slugs: string[]): Promise<PinnedModule[]> {
  return apiFetch<PinnedModule[]>("/api/v1/onboarding/modules/pinned", {
    method: "PUT",
    body: JSON.stringify({ module_slugs: slugs }),
  });
}

export async function getFavouriteModules(): Promise<FavouriteModule[]> {
  return apiFetch<FavouriteModule[]>("/api/v1/onboarding/modules/favourites");
}

export async function addFavouriteModule(slug: string): Promise<FavouriteModule> {
  return apiFetch<FavouriteModule>("/api/v1/onboarding/modules/favourites", {
    method: "POST",
    body: JSON.stringify({ module_slug: slug }),
  });
}

export async function removeFavouriteModule(slug: string): Promise<void> {
  await apiFetch(`/api/v1/onboarding/modules/favourites/${slug}`, { method: "DELETE" });
}

export async function getRecentModules(): Promise<RecentModule[]> {
  return apiFetch<RecentModule[]>("/api/v1/onboarding/modules/recent");
}

export async function recordRecentModule(slug: string): Promise<RecentModule> {
  return apiFetch<RecentModule>("/api/v1/onboarding/modules/recent", {
    method: "POST",
    body: JSON.stringify({ module_slug: slug }),
  });
}

// ─── Tours ──────────────────────────────────────────────────────────────────

export async function getTours(): Promise<GuidedTour[]> {
  return apiFetch<GuidedTour[]>("/api/v1/onboarding/tours");
}

export async function createTour(tourKey: string): Promise<GuidedTour> {
  return apiFetch<GuidedTour>("/api/v1/onboarding/tours", {
    method: "POST",
    body: JSON.stringify({ tour_key: tourKey }),
  });
}

export async function updateTour(
  tourKey: string,
  data: { is_completed?: boolean; current_step?: number },
): Promise<GuidedTour> {
  return apiFetch<GuidedTour>(`/api/v1/onboarding/tours/${tourKey}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// ─── Templates ──────────────────────────────────────────────────────────────

export async function getTemplates(): Promise<WorkspaceTemplate[]> {
  return apiFetch<WorkspaceTemplate[]>("/api/v1/onboarding/templates");
}

// ─── Invitations ────────────────────────────────────────────────────────────

export async function getInvitations(): Promise<TeamInvitation[]> {
  return apiFetch<TeamInvitation[]>("/api/v1/onboarding/invitations");
}

export async function createInvitation(
  email: string,
  role = "member",
): Promise<TeamInvitation> {
  return apiFetch<TeamInvitation>("/api/v1/onboarding/invitations", {
    method: "POST",
    body: JSON.stringify({ email, role }),
  });
}

export async function bulkCreateInvitations(
  invitations: { email: string; role: string }[],
): Promise<TeamInvitation[]> {
  return apiFetch<TeamInvitation[]>("/api/v1/onboarding/invitations/bulk", {
    method: "POST",
    body: JSON.stringify({ invitations }),
  });
}

export async function resendInvitation(id: number): Promise<TeamInvitation> {
  return apiFetch<TeamInvitation>(`/api/v1/onboarding/invitations/${id}/resend`, {
    method: "POST",
  });
}

export async function cancelInvitation(id: number): Promise<TeamInvitation> {
  return apiFetch<TeamInvitation>(`/api/v1/onboarding/invitations/${id}/cancel`, {
    method: "POST",
  });
}

// ─── Overview ───────────────────────────────────────────────────────────────

export async function getOverview(): Promise<OnboardingOverview> {
  return apiFetch<OnboardingOverview>("/api/v1/onboarding/overview");
}

export async function completeOnboarding(): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("/api/v1/onboarding/complete", {
    method: "POST",
  });
}
