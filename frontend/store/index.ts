import { create } from "zustand";
import { persist } from "zustand/middleware";

// ── Re-export types from authService (single source of truth) ───────────────
export type {
  User,
  Organization,
  Workspace,
} from "@/services/authService";

// Import for use in store definitions
import type { User, Organization, Workspace } from "@/services/authService";

// ── Re-export other stores for barrel import convenience ────────────────────
export { useSidebarStore } from "./sidebarStore";
export { useThemeStore, getEffectiveTheme, accentColors } from "./themeStore";
export type { ThemeMode, AccentColor } from "./themeStore";
export { useOnboardingStore, WIZARD_STEPS, getChecklistCompletionPercent, isStepCompleted } from "./onboardingStore";
export type { WizardStep } from "./onboardingStore";

// ── Auth Tokens ─────────────────────────────────────────────────────────────
export type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

type AuthState = {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setTokens: (tokens: AuthTokens | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  getAccessToken: () => string | null;
};

// ── Auth Store ──────────────────────────────────────────────────────────────
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setTokens: (tokens) => set({ tokens }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => {
        set({ user: null, tokens: null, isAuthenticated: false });
        // Clear the persisted auth storage
        if (typeof window !== "undefined") {
          localStorage.removeItem("growthikos-auth");
        }
      },
      getAccessToken: () => get().tokens?.access_token ?? null,
    }),
    {
      name: "growthikos-auth",
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// ── Organization Store ──────────────────────────────────────────────────────
type OrgState = {
  currentOrg: Organization | null;
  organizations: Organization[];
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  setCurrentOrg: (org: Organization | null) => void;
  setOrganizations: (orgs: Organization[]) => void;
  setWorkspaces: (ws: Workspace[]) => void;
  setCurrentWorkspace: (ws: Workspace | null) => void;
  getPlan: () => string;
};

export const useOrgStore = create<OrgState>()(
  persist(
    (set, get) => ({
      currentOrg: null,
      organizations: [],
      workspaces: [],
      currentWorkspace: null,
      setCurrentOrg: (currentOrg) => set({ currentOrg }),
      setOrganizations: (organizations) => set({ organizations }),
      setWorkspaces: (workspaces) => set({ workspaces }),
      setCurrentWorkspace: (currentWorkspace) => set({ currentWorkspace }),
      getPlan: () => get().currentOrg?.plan ?? "free",
    }),
    {
      name: "growthikos-org",
      partialize: (state) => ({
        currentOrg: state.currentOrg,
        organizations: state.organizations,
        workspaces: state.workspaces,
        currentWorkspace: state.currentWorkspace,
      }),
    },
  ),
);

// ── Module Store ────────────────────────────────────────────────────────────
import { type PlanTier } from "@/features/tools/moduleRegistry";
import { type ModuleDefinition } from "@/features/tools/moduleRegistry";

type ModuleState = {
  availableModules: ModuleDefinition[];
  lockedModules: ModuleDefinition[];
  userPlan: PlanTier;
  setAvailableModules: (modules: ModuleDefinition[]) => void;
  setLockedModules: (modules: ModuleDefinition[]) => void;
  setUserPlan: (plan: PlanTier) => void;
  isModuleAvailable: (slug: string) => boolean;
};

export const useModuleStore = create<ModuleState>()((set, get) => ({
  availableModules: [],
  lockedModules: [],
  userPlan: "starter" as PlanTier,
  setAvailableModules: (availableModules) => set({ availableModules }),
  setLockedModules: (lockedModules) => set({ lockedModules }),
  setUserPlan: (userPlan) => set({ userPlan }),
  isModuleAvailable: (slug) =>
    get().availableModules.some((m) => m.slug === slug),
}));

// ── Notification Store ──────────────────────────────────────────────────────
export type Notification = {
  id: string;
  type: "info" | "warning" | "success" | "error";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
};

type NotificationState = {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
};

export const useNotificationStore = create<NotificationState>()((set) => ({
  notifications: [],
  unreadCount: 0,
  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + (notification.read ? 0 : 1),
    })),
  markAsRead: (id) =>
    set((state) => {
      const notification = state.notifications.find((n) => n.id === id);
      const wasUnread = notification && !notification.read;
      return {
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n,
        ),
        unreadCount: wasUnread
          ? Math.max(0, state.unreadCount - 1)
          : state.unreadCount,
      };
    }),
  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),
  removeNotification: (id) =>
    set((state) => {
      const notification = state.notifications.find((n) => n.id === id);
      const wasUnread = notification && !notification.read;
      return {
        notifications: state.notifications.filter((n) => n.id !== id),
        unreadCount: wasUnread
          ? Math.max(0, state.unreadCount - 1)
          : state.unreadCount,
      };
    }),
  clearAll: () => set({ notifications: [], unreadCount: 0 }),
}));

// ── Billing Store ───────────────────────────────────────────────────────────
export type Plan = {
  slug: PlanTier;
  name: string;
  price: number;
  currency: string;
  interval: "monthly" | "yearly";
  features: string[];
  limits: Record<string, number>;
};

type BillingState = {
  currentPlan: Plan | null;
  usage: Record<string, { current: number; limit: number }>;
  invoices: Array<{ id: string; date: string; amount: number; status: string }>;
  setCurrentPlan: (plan: Plan | null) => void;
  setUsage: (usage: Record<string, { current: number; limit: number }>) => void;
  setInvoices: (
    invoices: Array<{
      id: string;
      date: string;
      amount: number;
      status: string;
    }>,
  ) => void;
  getUsagePercent: (key: string) => number;
};

export const useBillingStore = create<BillingState>()((set, get) => ({
  currentPlan: null,
  usage: {},
  invoices: [],
  setCurrentPlan: (currentPlan) => set({ currentPlan }),
  setUsage: (usage) => set({ usage }),
  setInvoices: (invoices) => set({ invoices }),
  getUsagePercent: (key) => {
    const u = get().usage[key];
    if (!u || u.limit === 0) return 0;
    return Math.round((u.current / u.limit) * 100);
  },
}));
