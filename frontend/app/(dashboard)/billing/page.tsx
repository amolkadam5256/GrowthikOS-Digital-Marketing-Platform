"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CreditCard,
  Download,
  Check,
  BarChart3,
  Receipt,
  Settings2,
  Zap,
  Shield,
  Crown,
  ArrowUpRight,
  AlertCircle,
  Calendar,
  Users,
  HardDrive,
  Globe,
  Bot,
  Mail,
  MessageSquare,
  Workflow,
  X,
} from "lucide-react";

// ─── Static demo data (used when API is unavailable) ──────────────────────────

const demoPlans = [
  {
    id: 1, name: "Free", slug: "free", price_monthly: 0, price_yearly: 0,
    description: "For individuals getting started",
    max_users: 1, max_workspaces: 1, storage_limit_gb: 1,
    api_calls_limit: 1000, ai_credits_limit: 10, email_limit: 500,
    whatsapp_limit: 1000, automation_limit: 5, crm_contacts_limit: 100,
    custom_branding: false, white_label: false, priority_support: false,
    is_trial: false, trial_days: 0, sort_order: 0,
    features: ["1 User", "1 Workspace", "1 GB Storage", "1K API Calls", "10 AI Credits", "Community Support"],
  },
  {
    id: 2, name: "Starter", slug: "starter", price_monthly: 1999, price_yearly: 19990,
    description: "For small teams and startups",
    max_users: 5, max_workspaces: 3, storage_limit_gb: 10,
    api_calls_limit: 50000, ai_credits_limit: 200, email_limit: 10000,
    whatsapp_limit: 25000, automation_limit: 50, crm_contacts_limit: 2500,
    custom_branding: false, white_label: false, priority_support: false,
    is_trial: false, trial_days: 0, sort_order: 1,
    features: ["5 Users", "3 Workspaces", "10 GB Storage", "50K API Calls", "200 AI Credits", "Email Support"],
  },
  {
    id: 3, name: "Professional", slug: "professional", price_monthly: 4999, price_yearly: 49990,
    description: "For growing businesses",
    max_users: 25, max_workspaces: 10, storage_limit_gb: 50,
    api_calls_limit: 250000, ai_credits_limit: 1000, email_limit: 50000,
    whatsapp_limit: 100000, automation_limit: 500, crm_contacts_limit: 10000,
    custom_branding: true, white_label: false, priority_support: true,
    is_trial: false, trial_days: 0, sort_order: 2, popular: true,
    features: ["25 Users", "10 Workspaces", "50 GB Storage", "250K API Calls", "1K AI Credits", "Priority Support", "Custom Branding"],
  },
  {
    id: 4, name: "Business", slug: "business", price_monthly: 9999, price_yearly: 99990,
    description: "For large organizations",
    max_users: 100, max_workspaces: 50, storage_limit_gb: 200,
    api_calls_limit: 1000000, ai_credits_limit: 5000, email_limit: 200000,
    whatsapp_limit: 500000, automation_limit: 2000, crm_contacts_limit: 50000,
    custom_branding: true, white_label: true, priority_support: true,
    is_trial: false, trial_days: 0, sort_order: 3,
    features: ["100 Users", "50 Workspaces", "200 GB Storage", "1M API Calls", "5K AI Credits", "White Label", "Dedicated Support"],
  },
  {
    id: 5, name: "Enterprise", slug: "enterprise", price_monthly: 0, price_yearly: 0,
    description: "Custom pricing for enterprises",
    max_users: 999999, max_workspaces: 999999, storage_limit_gb: 999999,
    api_calls_limit: 999999999, ai_credits_limit: 999999999, email_limit: 999999999,
    whatsapp_limit: 999999999, automation_limit: 999999999, crm_contacts_limit: 999999999,
    custom_branding: true, white_label: true, priority_support: true,
    is_enterprise: true, is_trial: false, trial_days: 0, sort_order: 4,
    features: ["Unlimited Users", "Unlimited Workspaces", "Unlimited Storage", "Unlimited API Calls", "Unlimited AI Credits", "White Label", "Dedicated Account Manager", "Custom SLA"],
  },
];

const demoUsage = [
  { metric: "api_calls", label: "API Calls", icon: Globe, used: 89234, limit: 250000, unit: "count" },
  { metric: "ai_tokens", label: "AI Credits", icon: Bot, used: 180, limit: 1000, unit: "credits" },
  { metric: "email_sends", label: "Emails Sent", icon: Mail, used: 45230, limit: 50000, unit: "count" },
  { metric: "whatsapp_messages", label: "WhatsApp Messages", icon: MessageSquare, used: 12456, limit: 100000, unit: "count" },
  { metric: "automation_runs", label: "Automation Runs", icon: Workflow, used: 342, limit: 500, unit: "count" },
  { metric: "contacts", label: "CRM Contacts", icon: Users, used: 3420, limit: 10000, unit: "count" },
  { metric: "storage", label: "Storage", icon: HardDrive, used: 18.5, limit: 50, unit: "GB" },
];

const demoInvoices = [
  { id: 1, invoice_number: "INV-2025-07-001", status: "paid", total_amount: 4999, currency: "inr", issue_date: "2025-07-01T00:00:00Z", paid_at: "2025-07-01T10:30:00Z", subtotal: 4236.44, tax_amount: 762.56 },
  { id: 2, invoice_number: "INV-2025-06-001", status: "paid", total_amount: 4999, currency: "inr", issue_date: "2025-06-01T00:00:00Z", paid_at: "2025-06-01T09:15:00Z", subtotal: 4236.44, tax_amount: 762.56 },
  { id: 3, invoice_number: "INV-2025-05-001", status: "paid", total_amount: 4999, currency: "inr", issue_date: "2025-05-01T00:00:00Z", paid_at: "2025-05-01T11:45:00Z", subtotal: 4236.44, tax_amount: 762.56 },
  { id: 4, invoice_number: "INV-2025-04-001", status: "paid", total_amount: 4999, currency: "inr", issue_date: "2025-04-01T00:00:00Z", paid_at: "2025-04-01T08:20:00Z", subtotal: 4236.44, tax_amount: 762.56 },
  { id: 5, invoice_number: "INV-2025-03-001", status: "paid", total_amount: 4999, currency: "inr", issue_date: "2025-03-01T00:00:00Z", paid_at: "2025-03-01T14:00:00Z", subtotal: 4236.44, tax_amount: 762.56 },
];

const tabs = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "plans", label: "Plans", icon: Zap },
  { id: "usage", label: "Usage", icon: BarChart3 },
  { id: "invoices", label: "Invoices", icon: Receipt },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "settings", label: "Settings", icon: Settings2 },
];

const metricLabels: Record<string, string> = {
  api_calls: "API Calls",
  ai_tokens: "AI Credits",
  email_sends: "Emails Sent",
  whatsapp_messages: "WhatsApp Messages",
  automation_runs: "Automation Runs",
  contacts: "CRM Contacts",
  storage: "Storage",
};

const metricIcons: Record<string, typeof Globe> = {
  api_calls: Globe,
  ai_tokens: Bot,
  email_sends: Mail,
  whatsapp_messages: MessageSquare,
  automation_runs: Workflow,
  contacts: Users,
  storage: HardDrive,
};

function formatCurrency(amount: number, currency: string = "inr") {
  if (currency === "inr") {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
  return `$${amount.toLocaleString()}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function getStatusColor(status: string) {
  switch (status) {
    case "paid": return "bg-primary/10 text-primary-400";
    case "open": return "bg-muted text-muted-foreground";
    case "overdue": return "bg-destructive/10 text-destructive-text";
    case "active": return "bg-primary/10 text-primary-400";
    case "trialing": return "bg-primary/10 text-primary-400";
    case "canceled": return "bg-muted text-muted-foreground";
    default: return "bg-muted text-muted-foreground";
  }
}

// ─── Tab Components ───────────────────────────────────────────────────────────

function OverviewTab() {
  const currentPlan = demoPlans[2]; // Professional
  return (
    <div className="space-y-6">
      {/* Current Plan Card */}
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary-400">Current Plan</p>
            <h2 className="heading-card text-foreground mt-1">{currentPlan.name}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {formatCurrency(currentPlan.price_monthly)}/mo · Monthly billing
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1 flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Next billing: Aug 1, 2025
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" className="border-border text-foreground">
              Change Plan
            </Button>
            <Button size="sm" className="bg-primary hover:bg-primary-600 text-white">
              <ArrowUpRight className="h-4 w-4 mr-1" /> Upgrade
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Spent", value: "₹24,995", sub: "Last 5 months" },
          { label: "Outstanding", value: "₹0", sub: "No pending dues" },
          { label: "Plan Status", value: "Active", sub: "Renews Aug 1" },
          { label: "Trial Days", value: "—", sub: "Trial expired" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="text-lg font-semibold text-foreground mt-1">{stat.value}</p>
            <p className="text-xs text-muted-foreground/60 mt-0.5">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Usage Preview */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-primary-400" />
          <h3 className="text-base font-semibold text-foreground">Usage This Month</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {demoUsage.slice(0, 6).map((m) => {
            const pct = Math.round((m.used / m.limit) * 100);
            const Icon = m.icon;
            return (
              <div key={m.metric} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm text-foreground/70">{m.label}</span>
                  </div>
                  <span className={cn("text-xs font-semibold", pct > 80 ? "text-muted-foreground" : "text-muted-foreground")}>
                    {pct}%
                  </span>
                </div>
                <Progress value={pct} className="h-1.5" />
                <p className="text-xs text-muted-foreground/60">
                  {typeof m.used === "number" && m.used > 999 ? m.used.toLocaleString() : m.used} / {m.limit.toLocaleString()} {m.unit}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-primary-400" />
            <h3 className="text-base font-semibold text-foreground">Recent Invoices</h3>
          </div>
        </div>
        <div className="space-y-2">
          {demoInvoices.slice(0, 3).map((inv) => (
            <div key={inv.id} className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-semibold text-foreground">{inv.invoice_number}</p>
                <p className="text-xs text-muted-foreground">{formatDate(inv.issue_date)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-foreground/70">{formatCurrency(inv.total_amount, inv.currency)}</span>
                <Badge variant="outline" className={cn("text-xs", getStatusColor(inv.status))}>
                  {inv.status.toUpperCase()}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PlansTab() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const currentPlanSlug = "professional";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">Choose Your Plan</h3>
        <div className="flex items-center gap-2 rounded-lg border border-border p-1">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={cn("rounded-lg px-3 py-1 text-xs font-medium transition", billingCycle === "monthly" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground")}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle("yearly")}
            className={cn("rounded-lg px-3 py-1 text-xs font-medium transition", billingCycle === "yearly" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground")}
          >
            Yearly <span className="text-primary-400 ml-0.5">-17%</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {demoPlans.map((plan) => {
          const isCurrent = plan.slug === currentPlanSlug;
          const price = billingCycle === "yearly" ? plan.price_yearly : plan.price_monthly;
          const isPopular = "popular" in plan && plan.popular;

          return (
            <div
              key={plan.slug}
              className={cn(
                "relative flex flex-col rounded-xl border p-4 transition",
                isCurrent ? "border-primary bg-primary/5" : "border-border bg-card hover:border-border",
                isPopular && !isCurrent && "border-primary/50",
              )}
            >
              {isPopular && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-2xs font-bold uppercase tracking-wider text-white">
                    Popular
                  </span>
                </div>
              )}

              <div className="mb-3">
                <h4 className="text-sm font-semibold text-foreground">{plan.name}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{plan.description}</p>
              </div>

              <div className="mb-4">
                {plan.is_enterprise ? (
                  <p className="text-lg font-semibold text-foreground">Custom</p>
                ) : price === 0 ? (
                  <p className="text-lg font-semibold text-foreground">Free</p>
                ) : (
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-semibold text-foreground">
                      {formatCurrency(price)}
                    </span>
                    <span className="text-xs text-muted-foreground">/{billingCycle === "yearly" ? "yr" : "mo"}</span>
                  </div>
                )}
              </div>

              <ul className="mb-4 flex-1 space-y-1.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Check className="h-3 w-3 text-primary-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Button
                size="sm"
                variant={isCurrent ? "outline" : "default"}
                className={cn(
                  "w-full text-xs",
                  isCurrent ? "border-border text-muted-foreground" : "bg-primary hover:bg-primary-600 text-white",
                )}
                disabled={isCurrent}
              >
                {isCurrent ? "Current Plan" : plan.is_enterprise ? "Contact Sales" : "Switch Plan"}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function UsageTab() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">Usage Metering</h3>
        <p className="text-xs text-muted-foreground">Current billing period: Jul 1 – Jul 31, 2025</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {demoUsage.map((m) => {
          const pct = Math.round((m.used / m.limit) * 100);
          const Icon = m.icon;
          const isWarning = pct > 80;
          const isCritical = pct > 95;

          return (
            <div key={m.metric} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={cn("rounded-lg p-1.5", isCritical ? "bg-destructive/10" : isWarning ? "bg-muted" : "bg-primary/10")}>
                    <Icon className={cn("h-4 w-4", isCritical ? "text-destructive-text" : isWarning ? "text-muted-foreground" : "text-primary-400")} />
                  </div>
                  <span className="text-sm font-semibold text-foreground">{m.label}</span>
                </div>
                <Badge variant="outline" className={cn("text-xs", isCritical ? "border-destructive/30 text-destructive-text" : isWarning ? "border-warning/30 text-muted-foreground" : "border-border text-muted-foreground")}>
                  {pct}%
                </Badge>
              </div>

              <Progress value={Math.min(pct, 100)} className={cn("h-2", isCritical && "bg-destructive/20")} />

              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-muted-foreground">
                  {typeof m.used === "number" && m.used > 999 ? m.used.toLocaleString() : m.used} / {m.limit.toLocaleString()} {m.unit}
                </p>
                <p className="text-xs text-muted-foreground/60">
                  {m.limit - (typeof m.used === "number" ? Math.round(m.used) : m.used)} remaining
                </p>
              </div>

              {isWarning && (
                <div className={cn("mt-2 flex items-center gap-1.5 rounded-lg p-2 text-xs", isCritical ? "bg-destructive/5 text-destructive-text" : "bg-warning/5 text-muted-foreground")}>
                  <AlertCircle className="h-3 w-3" />
                  {isCritical ? "Limit almost reached. Consider upgrading." : "Usage is high. Monitor closely."}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InvoicesTab() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">Invoice History</h3>
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Invoice</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Tax</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {demoInvoices.map((inv) => (
                <tr key={inv.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <p className="text-sm font-semibold text-foreground">{inv.invoice_number}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-muted-foreground">{formatDate(inv.issue_date)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-semibold text-foreground">{formatCurrency(inv.total_amount, inv.currency)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-muted-foreground">{formatCurrency(inv.tax_amount, inv.currency)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={cn("text-xs", getStatusColor(inv.status))}>
                      {inv.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                      <Download className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PaymentTab() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">Payment Methods</h3>
        <Button size="sm" variant="outline" className="border-border text-foreground">
          <CreditCard className="h-4 w-4 mr-1" /> Add Card
        </Button>
      </div>

      {/* Saved Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">💳</div>
              <div>
                <p className="text-sm font-semibold text-foreground">Visa ending in 4242</p>
                <p className="text-xs text-muted-foreground">Expires 12/2026</p>
              </div>
            </div>
            <Badge variant="outline" className="text-xs bg-primary/10 text-primary-400 border-primary/20">
              Default
            </Badge>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">🏦</div>
              <div>
                <p className="text-sm font-semibold text-foreground">HDFC Net Banking</p>
                <p className="text-xs text-muted-foreground">Last used: Jun 15, 2025</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Supported Methods */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h4 className="text-sm font-semibold text-foreground mb-3">Supported Payment Methods</h4>
        <div className="flex flex-wrap gap-2">
          {["Credit Card", "Debit Card", "UPI", "Net Banking", "Wallets", "International Cards"].map((method) => (
            <Badge key={method} variant="outline" className="text-xs border-border text-muted-foreground">
              {method}
            </Badge>
          ))}
        </div>
      </div>

      {/* Payment Gateways */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h4 className="text-sm font-semibold text-foreground mb-3">Payment Gateways</h4>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-lg border border-border p-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Shield className="h-5 w-5 text-primary-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Stripe</p>
              <p className="text-xs text-muted-foreground">Cards, Wallets, International</p>
            </div>
            <Badge variant="outline" className="ml-auto text-xs bg-primary/10 text-primary-400 border-primary/20">Active</Badge>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border p-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Shield className="h-5 w-5 text-primary-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Razorpay</p>
              <p className="text-xs text-muted-foreground">UPI, Cards, Net Banking, Wallets</p>
            </div>
            <Badge variant="outline" className="ml-auto text-xs bg-primary/10 text-primary-400 border-primary/20">Active</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsTab() {
  return (
    <div className="space-y-6">
      <h3 className="text-base font-semibold text-foreground">Billing Settings</h3>

      {/* Billing Contact */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h4 className="text-sm font-semibold text-foreground mb-4">Billing Contact</h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Billing Email</label>
            <input
              type="email"
              placeholder="billing@company.com"
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/50"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Phone</label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/50"
            />
          </div>
        </div>
      </div>

      {/* Tax Details */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h4 className="text-sm font-semibold text-foreground mb-4">Tax Details</h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-muted-foreground">GST Number</label>
            <input
              type="text"
              placeholder="29ABCDE1234F1Z5"
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/50"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">PAN</label>
            <input
              type="text"
              placeholder="ABCDE1234F"
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/50"
            />
          </div>
        </div>
      </div>

      {/* Billing Address */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h4 className="text-sm font-semibold text-foreground mb-4">Billing Address</h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Company Name</label>
            <input
              type="text"
              placeholder="Your company name"
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/50"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Country</label>
            <select className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50">
              <option>India</option>
              <option>United States</option>
              <option>United Kingdom</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">Address</label>
            <textarea
              rows={2}
              placeholder="Street, city, state and PIN code"
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/50 resize-none"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button size="sm" className="bg-primary hover:bg-primary-600 text-white">
            Save Changes
          </Button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5">
        <h4 className="text-sm font-semibold text-destructive-text mb-2">Cancel Subscription</h4>
        <p className="text-xs text-muted-foreground mb-3">
          Cancelling your subscription will downgrade your account to the Free plan at the end of the current billing period.
        </p>
        <Button variant="outline" size="sm" className="border-destructive/30 text-destructive-text hover:bg-destructive/10">
          Cancel Subscription
        </Button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BillingPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // In production, fetch from API
    // billingDashboard.get().then(setDashboard).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="heading-app text-foreground">Billing & Plans</h1>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition whitespace-nowrap",
                activeTab === tab.id
                  ? "bg-primary/10 text-primary-400"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && <OverviewTab />}
      {activeTab === "plans" && <PlansTab />}
      {activeTab === "usage" && <UsageTab />}
      {activeTab === "invoices" && <InvoicesTab />}
      {activeTab === "payment" && <PaymentTab />}
      {activeTab === "settings" && <SettingsTab />}
    </div>
  );
}
