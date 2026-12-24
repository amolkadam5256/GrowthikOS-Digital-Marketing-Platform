/**
 * Phase 6 – Onboarding Zustand Store
 *
 * Manages client-side onboarding state with persistence.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  OnboardingProgress,
  SetupChecklistItem,
  PinnedModule,
  FavouriteModule,
  RecentModule,
  GuidedTour,
  TeamInvitation,
} from "@/services/onboardingService";

// ── Wizard Step Definitions ─────────────────────────────────────────────────

export type WizardStep =
  | "welcome"
  | "org_setup"
  | "workspace"
  | "team_invite"
  | "module_selection"
  | "config"
  | "sample_data"
  | "tour";

export const WIZARD_STEPS: { key: WizardStep; label: string; description: string }[] = [
  { key: "welcome", label: "Welcome", description: "Get started with GrowthikOS" },
  { key: "org_setup", label: "Organization", description: "Set up your organization" },
  { key: "workspace", label: "Workspace", description: "Create your workspace" },
  { key: "team_invite", label: "Team", description: "Invite team members" },
  { key: "module_selection", label: "Modules", description: "Choose your modules" },
  { key: "config", label: "Configuration", description: "Initial setup" },
  { key: "sample_data", label: "Sample Data", description: "Add demo content" },
  { key: "tour", label: "Tour", description: "Interactive walkthrough" },
];

// ── Store Types ─────────────────────────────────────────────────────────────

type OnboardingState = {
  // Progress
  progress: OnboardingProgress | null;
  currentStep: number;
  isCompleted: boolean;
  skipped: boolean;

  // Checklist
  checklist: SetupChecklistItem[];

  // Modules
  pinnedModules: PinnedModule[];
  favouriteModules: FavouriteModule[];
  recentModules: RecentModule[];

  // Tours
  tours: GuidedTour[];

  // Invitations
  invitations: TeamInvitation[];

  // UI state
  isWizardOpen: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setProgress: (progress: OnboardingProgress | null) => void;
  setCurrentStep: (step: number) => void;
  setCompleted: (completed: boolean) => void;
  setSkipped: (skipped: boolean) => void;
  setChecklist: (items: SetupChecklistItem[]) => void;
  setPinnedModules: (modules: PinnedModule[]) => void;
  setFavouriteModules: (modules: FavouriteModule[]) => void;
  setRecentModules: (modules: RecentModule[]) => void;
  setTours: (tours: GuidedTour[]) => void;
  setInvitations: (invitations: TeamInvitation[]) => void;
  openWizard: () => void;
  closeWizard: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
};

const initialState = {
  progress: null,
  currentStep: 0,
  isCompleted: false,
  skipped: false,
  checklist: [],
  pinnedModules: [],
  favouriteModules: [],
  recentModules: [],
  tours: [],
  invitations: [],
  isWizardOpen: false,
  isLoading: false,
  error: null,
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      ...initialState,

      setProgress: (progress) =>
        set({
          progress,
          currentStep: progress?.current_step ?? 0,
          isCompleted: progress?.is_completed ?? false,
          skipped: progress?.skipped ?? false,
        }),
      setCurrentStep: (currentStep) => set({ currentStep }),
      setCompleted: (isCompleted) => set({ isCompleted }),
      setSkipped: (skipped) => set({ skipped }),
      setChecklist: (checklist) => set({ checklist }),
      setPinnedModules: (pinnedModules) => set({ pinnedModules }),
      setFavouriteModules: (favouriteModules) => set({ favouriteModules }),
      setRecentModules: (recentModules) => set({ recentModules }),
      setTours: (tours) => set({ tours }),
      setInvitations: (invitations) => set({ invitations }),
      openWizard: () => set({ isWizardOpen: true }),
      closeWizard: () => set({ isWizardOpen: false }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      reset: () => set(initialState),
    }),
    {
      name: "growthikos-onboarding",
      partialize: (state) => ({
        currentStep: state.currentStep,
        isCompleted: state.isCompleted,
        skipped: state.skipped,
      }),
    },
  ),
);

// ── Helpers ─────────────────────────────────────────────────────────────────

export function getChecklistCompletionPercent(items: SetupChecklistItem[]): number {
  if (!items.length) return 0;
  const done = items.filter((i) => i.is_done).length;
  return Math.round((done / items.length) * 100);
}

export function isStepCompleted(stepFlags: Record<string, boolean> | null, stepKey: WizardStep): boolean {
  return stepFlags?.[stepKey] === true;
}
