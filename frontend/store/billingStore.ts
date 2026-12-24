/**
 * Phase 5 – Billing Zustand Store
 *
 * Manages billing state: plans, subscription, invoices, usage, payment methods.
 */

import { create } from "zustand";
import {
  billingDashboard,
  billingPlans,
  subscriptions,
  invoices as invoicesApi,
  paymentMethods as pmApi,
  usage as usageApi,
  type BillingPlan,
  type SubscriptionWithPlan,
  type Invoice,
  type PaymentMethod,
  type UsageSummary,
  type BillingDashboardOverview,
} from "@/services/billingService";

interface BillingState {
  // Data
  plans: BillingPlan[];
  currentSubscription: SubscriptionWithPlan | null;
  invoices: Invoice[];
  paymentMethods: PaymentMethod[];
  usageMetrics: UsageSummary[];
  dashboard: BillingDashboardOverview | null;

  // UI state
  loading: boolean;
  error: string | null;
  activeTab: string;

  // Actions
  fetchPlans: () => Promise<void>;
  fetchMySubscription: () => Promise<void>;
  fetchInvoices: () => Promise<void>;
  fetchPaymentMethods: () => Promise<void>;
  fetchUsage: () => Promise<void>;
  fetchDashboard: () => Promise<void>;
  setActiveTab: (tab: string) => void;
  cancelSubscription: (subId: number) => Promise<void>;
  changePlan: (subId: number, planId: number) => Promise<void>;
  clearError: () => void;
}

export const useBillingStore = create<BillingState>((set, get) => ({
  // Initial state
  plans: [],
  currentSubscription: null,
  invoices: [],
  paymentMethods: [],
  usageMetrics: [],
  dashboard: null,
  loading: false,
  error: null,
  activeTab: "overview",

  // Fetch all plans
  fetchPlans: async () => {
    try {
      set({ loading: true, error: null });
      const plans = await billingPlans.list();
      set({ plans, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // Fetch current subscription
  fetchMySubscription: async () => {
    try {
      set({ loading: true, error: null });
      const sub = await subscriptions.getMy();
      set({ currentSubscription: sub, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // Fetch invoices
  fetchInvoices: async () => {
    try {
      set({ loading: true, error: null });
      const invs = await invoicesApi.list();
      set({ invoices: invs, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // Fetch payment methods
  fetchPaymentMethods: async () => {
    try {
      set({ loading: true, error: null });
      const pms = await pmApi.list();
      set({ paymentMethods: pms, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // Fetch usage
  fetchUsage: async () => {
    try {
      set({ loading: true, error: null });
      const data = await usageApi.getDashboard();
      set({ usageMetrics: data.metrics, loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // Fetch full dashboard
  fetchDashboard: async () => {
    try {
      set({ loading: true, error: null });
      const data = await billingDashboard.get();
      set({
        dashboard: data,
        plans: data.current_plan ? [data.current_plan] : [],
        currentSubscription: data.subscription as SubscriptionWithPlan | null,
        usageMetrics: data.usage,
        paymentMethods: data.payment_methods,
        invoices: data.recent_invoices,
        loading: false,
      });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // Set active tab
  setActiveTab: (tab: string) => set({ activeTab: tab }),

  // Cancel subscription
  cancelSubscription: async (subId: number) => {
    try {
      set({ loading: true, error: null });
      const updated = await subscriptions.cancel(subId);
      const current = get().currentSubscription;
      if (current && current.id === subId) {
        set({ currentSubscription: { ...current, ...updated } });
      }
      set({ loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // Change plan
  changePlan: async (subId: number, planId: number) => {
    try {
      set({ loading: true, error: null });
      const updated = await subscriptions.update(subId, { plan_id: planId });
      const current = get().currentSubscription;
      if (current && current.id === subId) {
        set({ currentSubscription: { ...current, ...updated } });
      }
      set({ loading: false });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  // Clear error
  clearError: () => set({ error: null }),
}));
