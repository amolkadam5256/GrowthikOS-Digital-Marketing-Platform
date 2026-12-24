/**
 * Phase 5 – Billing API Service
 *
 * Client-side service for all billing, subscription, payment, and license operations.
 * Uses the shared apiFetch helper with cookie-based auth.
 */

import { apiFetch } from "./api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BillingPlan {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price_monthly: number;
  price_yearly: number;
  currency: string;
  billing_cycle: string;
  max_users: number;
  max_devices_per_user: number;
  max_workspaces: number;
  max_organizations: number;
  storage_limit_gb: number;
  api_calls_limit: number;
  ai_credits_limit: number;
  email_limit: number;
  whatsapp_limit: number;
  automation_limit: number;
  crm_contacts_limit: number;
  seo_projects_limit: number;
  analytics_limit: number;
  custom_branding: boolean;
  white_label: boolean;
  priority_support: boolean;
  feature_flags: Record<string, boolean> | null;
  is_active: boolean;
  is_enterprise: boolean;
  is_trial: boolean;
  trial_days: number;
  sort_order: number;
  created_at: string;
  updated_at: string | null;
}

export interface Subscription {
  id: number;
  org_id: number;
  plan_id: number;
  status: string;
  billing_cycle: string;
  current_period_start: string | null;
  current_period_end: string | null;
  trial_start: string | null;
  trial_end: string | null;
  canceled_at: string | null;
  paused_at: string | null;
  auto_renew: boolean;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface SubscriptionWithPlan extends Subscription {
  plan: BillingPlan | null;
}

export interface Invoice {
  id: number;
  org_id: number;
  subscription_id: number | null;
  invoice_number: string;
  status: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  issue_date: string;
  due_date: string | null;
  paid_at: string | null;
  billing_name: string | null;
  billing_email: string | null;
  billing_address: string | null;
  tax_id: string | null;
  tax_breakdown: { label: string; amount: number }[] | null;
  pdf_url: string | null;
  created_at: string;
}

export interface Payment {
  id: number;
  org_id: number;
  invoice_id: number | null;
  amount: number;
  currency: string;
  status: string;
  payment_method_type: string | null;
  payment_gateway: string | null;
  card_last4: string | null;
  card_brand: string | null;
  failure_reason: string | null;
  created_at: string;
}

export interface PaymentMethod {
  id: number;
  org_id: number;
  type: string;
  gateway: string;
  card_brand: string | null;
  card_last4: string | null;
  card_exp_month: number | null;
  card_exp_year: number | null;
  is_default: boolean;
  status: string;
}

export interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discount_type: string;
  discount_value: number;
  currency: string | null;
  applicable_plans: string[] | null;
  max_redemptions: number | null;
  redemption_count: number;
  per_user_limit: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  coupon_type: string;
  created_at: string;
}

export interface License {
  id: number;
  org_id: number;
  subscription_id: number | null;
  license_key: string;
  license_type: string;
  status: string;
  activated_at: string | null;
  expires_at: string | null;
  max_seats: number;
  current_seats: number;
  created_at: string;
}

export interface UsageSummary {
  metric: string;
  used: number;
  limit: number;
  percentage: number;
  unit: string;
  remaining: number;
}

export interface UsageDashboard {
  org_id: number;
  period: string;
  metrics: UsageSummary[];
  billing_cycle: string;
  plan_name: string;
}

export interface BillingDashboardOverview {
  current_plan: BillingPlan | null;
  subscription: Subscription | null;
  usage: UsageSummary[];
  next_invoice: Invoice | null;
  payment_methods: PaymentMethod[];
  recent_invoices: Invoice[];
  total_spent: number;
  outstanding_amount: number;
  trial_available: boolean;
}

export interface BillingStats {
  total_subscriptions: number;
  active_subscriptions: number;
  trialing_subscriptions: number;
  canceled_subscriptions: number;
  total_invoices: number;
  paid_invoices: number;
  overdue_invoices: number;
  total_revenue: number;
  pending_revenue: number;
  failed_payments: number;
}

export interface RevenueMetrics {
  mrr: number;
  arr: number;
  total_revenue: number;
  total_refunds: number;
  net_revenue: number;
  customer_count: number;
  arpu: number;
  churn_rate: number;
  renewal_rate: number;
  payment_success_rate: number;
  plan_distribution: Record<string, number>;
  revenue_by_period: Record<string, unknown>[];
}

export interface PaymentIntentResponse {
  client_secret: string | null;
  order_id: string | null;
  gateway: string;
  amount: number;
  currency: string;
  publishable_key: string;
}

export interface CouponValidation {
  valid: boolean;
  coupon: Coupon | null;
  discount_amount: number;
  error: string | null;
}

export interface Transaction {
  id: number;
  org_id: number;
  invoice_id: number | null;
  payment_id: number | null;
  type: string;
  amount: number;
  currency: string;
  status: string;
  description: string | null;
  created_at: string;
}

export interface CreditNote {
  id: number;
  org_id: number;
  invoice_id: number;
  credit_note_number: string;
  amount: number;
  currency: string;
  reason: string | null;
  status: string;
  issued_at: string;
}

export interface TaxRule {
  id: number;
  name: string;
  country: string;
  state: string | null;
  tax_type: string;
  rate: number;
  is_active: boolean;
  priority: number;
}

// ─── Plans API ────────────────────────────────────────────────────────────────

export const billingPlans = {
  list: (activeOnly = true) =>
    apiFetch<BillingPlan[]>(`/api/v1/billing/plans?active_only=${activeOnly}`),

  get: (planId: number) =>
    apiFetch<BillingPlan>(`/api/v1/billing/plans/${planId}`),

  create: (data: Partial<BillingPlan>) =>
    apiFetch<BillingPlan>("/api/v1/billing/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  update: (planId: number, data: Partial<BillingPlan>) =>
    apiFetch<BillingPlan>(`/api/v1/billing/plans/${planId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
};

// ─── Subscriptions API ────────────────────────────────────────────────────────

export const subscriptions = {
  getMy: () =>
    apiFetch<SubscriptionWithPlan>("/api/v1/billing/subscriptions/me"),

  create: (data: { org_id: number; plan_id: number; billing_cycle?: string; coupon_code?: string }) =>
    apiFetch<Subscription>("/api/v1/billing/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  update: (subId: number, data: { plan_id?: number; billing_cycle?: string; auto_renew?: boolean }) =>
    apiFetch<Subscription>(`/api/v1/billing/subscriptions/${subId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  cancel: (subId: number) =>
    apiFetch<Subscription>(`/api/v1/billing/subscriptions/${subId}/cancel`, {
      method: "POST",
    }),

  pause: (subId: number) =>
    apiFetch<Subscription>(`/api/v1/billing/subscriptions/${subId}/pause`, {
      method: "POST",
    }),

  resume: (subId: number) =>
    apiFetch<Subscription>(`/api/v1/billing/subscriptions/${subId}/resume`, {
      method: "POST",
    }),

  list: (status?: string) =>
    apiFetch<Subscription[]>(`/api/v1/billing/subscriptions${status ? `?status=${status}` : ""}`),
};

// ─── Invoices API ─────────────────────────────────────────────────────────────

export const invoices = {
  list: (status?: string) =>
    apiFetch<Invoice[]>(`/api/v1/billing/invoices${status ? `?status=${status}` : ""}`),

  get: (invoiceId: number) =>
    apiFetch<Invoice>(`/api/v1/billing/invoices/${invoiceId}`),

  generate: (data: { org_id: number; plan_id?: number; coupon_code?: string; billing_cycle?: string }) =>
    apiFetch<Invoice>("/api/v1/billing/invoices/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
};

// ─── Payments API ─────────────────────────────────────────────────────────────

export const payments = {
  list: () =>
    apiFetch<Payment[]>("/api/v1/billing/payments"),

  createIntent: (data: { invoice_id: number; payment_gateway: string; payment_method_type: string }) =>
    apiFetch<PaymentIntentResponse>("/api/v1/billing/payments/intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  verify: (paymentId: number, gatewayPaymentId: string, orderId?: string, signature?: string) => {
    const params = new URLSearchParams({ gateway_payment_id: gatewayPaymentId });
    if (orderId) params.set("order_id", orderId);
    if (signature) params.set("signature", signature);
    return apiFetch<{ status: string; payment_id: number }>(
      `/api/v1/billing/payments/${paymentId}/verify?${params.toString()}`,
      { method: "POST" },
    );
  },
};

// ─── Payment Methods API ──────────────────────────────────────────────────────

export const paymentMethods = {
  list: () =>
    apiFetch<PaymentMethod[]>("/api/v1/billing/payment-methods"),

  add: (data: Partial<PaymentMethod>) =>
    apiFetch<PaymentMethod>("/api/v1/billing/payment-methods", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  remove: (pmId: number) =>
    apiFetch<void>(`/api/v1/billing/payment-methods/${pmId}`, {
      method: "DELETE",
    }),
};

// ─── Coupons API ──────────────────────────────────────────────────────────────

export const coupons = {
  validate: (code: string, orgId: number, planId?: number, amount?: number) =>
    apiFetch<CouponValidation>("/api/v1/billing/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, org_id: orgId, plan_id: planId, amount }),
    }),

  list: (activeOnly = false) =>
    apiFetch<Coupon[]>(`/api/v1/billing/coupons?active_only=${activeOnly}`),

  create: (data: Partial<Coupon>) =>
    apiFetch<Coupon>("/api/v1/billing/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  update: (couponId: number, data: Partial<Coupon>) =>
    apiFetch<Coupon>(`/api/v1/billing/coupons/${couponId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
};

// ─── Licenses API ─────────────────────────────────────────────────────────────

export const licenses = {
  list: () =>
    apiFetch<License[]>("/api/v1/billing/licenses"),

  activate: (licenseKey: string) =>
    apiFetch<{ license: License; status: string }>("/api/v1/billing/licenses/activate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ license_key: licenseKey }),
    }),

  suspend: (licenseKey: string) =>
    apiFetch<License>(`/api/v1/billing/licenses/${licenseKey}/suspend`, {
      method: "POST",
    }),
};

// ─── Usage API ────────────────────────────────────────────────────────────────

export const usage = {
  getDashboard: () =>
    apiFetch<UsageDashboard>("/api/v1/billing/usage"),
};

// ─── Billing Dashboard API ────────────────────────────────────────────────────

export const billingDashboard = {
  get: () =>
    apiFetch<BillingDashboardOverview>("/api/v1/billing/dashboard"),
};

// ─── Admin API ────────────────────────────────────────────────────────────────

export const billingAdmin = {
  getStats: () =>
    apiFetch<BillingStats>("/api/v1/billing/admin/stats"),

  getRevenue: () =>
    apiFetch<RevenueMetrics>("/api/v1/billing/admin/revenue"),

  getTransactions: () =>
    apiFetch<Transaction[]>("/api/v1/billing/admin/transactions"),
};

// ─── Tax Rules API ────────────────────────────────────────────────────────────

export const taxRules = {
  list: (country?: string) =>
    apiFetch<TaxRule[]>(`/api/v1/billing/tax-rules${country ? `?country=${country}` : ""}`),

  create: (data: Partial<TaxRule>) =>
    apiFetch<TaxRule>("/api/v1/billing/tax-rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
};

// ─── Credit Notes API ─────────────────────────────────────────────────────────

export const creditNotes = {
  list: () =>
    apiFetch<CreditNote[]>("/api/v1/billing/credit-notes"),

  create: (data: { org_id: number; invoice_id: number; amount: number; reason?: string }) =>
    apiFetch<CreditNote>("/api/v1/billing/credit-notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
};
