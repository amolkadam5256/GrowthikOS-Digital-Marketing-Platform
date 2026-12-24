"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  Users,
  CreditCard,
  Receipt,
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  PieChart,
} from "lucide-react";

// ─── Demo data ────────────────────────────────────────────────────────────────

const stats = {
  total_subscriptions: 1247,
  active_subscriptions: 986,
  trialing_subscriptions: 184,
  canceled_subscriptions: 77,
  total_invoices: 5832,
  paid_invoices: 5421,
  overdue_invoices: 34,
  total_revenue: 4892340,
  pending_revenue: 128900,
  failed_payments: 42,
};

const revenueMetrics = {
  mrr: 489234,
  arr: 5870808,
  total_revenue: 4892340,
  total_refunds: 45200,
  net_revenue: 4847140,
  customer_count: 986,
  arpu: 496.18,
  churn_rate: 3.2,
  renewal_rate: 92.8,
  payment_success_rate: 97.1,
  plan_distribution: { Free: 261, Starter: 312, Professional: 248, Business: 124, Enterprise: 41 },
};

const recentTransactions = [
  { id: 1, org: "Acme Corp", type: "payment", amount: 4999, status: "completed", date: "2025-07-14T10:30:00Z", gateway: "stripe" },
  { id: 2, org: "TechStart Inc", type: "payment", amount: 9999, status: "completed", date: "2025-07-14T09:15:00Z", gateway: "razorpay" },
  { id: 3, org: "Digital Agency", type: "refund", amount: 1999, status: "completed", date: "2025-07-14T08:45:00Z", gateway: "stripe" },
  { id: 4, org: "StartupXYZ", type: "payment", amount: 4999, status: "failed", date: "2025-07-13T16:20:00Z", gateway: "stripe" },
  { id: 5, org: "MediaHouse", type: "payment", amount: 1999, status: "completed", date: "2025-07-13T14:00:00Z", gateway: "razorpay" },
  { id: 6, org: "CloudServ Ltd", type: "payment", amount: 4999, status: "completed", date: "2025-07-13T11:30:00Z", gateway: "stripe" },
  { id: 7, org: "DataFlow Inc", type: "payment", amount: 9999, status: "pending", date: "2025-07-13T10:00:00Z", gateway: "razorpay" },
];

const failedPayments = [
  { id: 1, org: "StartupXYZ", amount: 4999, date: "2025-07-13T16:20:00Z", reason: "Card declined", retries: 2 },
  { id: 2, org: "SmallBiz Co", amount: 1999, date: "2025-07-12T14:30:00Z", reason: "Insufficient funds", retries: 1 },
  { id: 3, org: "TestOrg", amount: 9999, date: "2025-07-11T09:00:00Z", reason: "3D Secure failed", retries: 3 },
];

function formatCurrency(amount: number) {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)}L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function getTransactionIcon(type: string) {
  switch (type) {
    case "payment": return <ArrowUpRight className="h-4 w-4 text-primary-400" />;
    case "refund": return <ArrowDownRight className="h-4 w-4 text-muted-foreground" />;
    case "credit": return <DollarSign className="h-4 w-4 text-primary-400" />;
    default: return <Activity className="h-4 w-4 text-muted-foreground" />;
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "completed":
    case "succeeded":
      return <Badge variant="outline" className="text-xs bg-primary/10 text-primary-400 border-primary/20">Completed</Badge>;
    case "pending":
      return <Badge variant="outline" className="text-xs bg-muted text-muted-foreground border-warning/20">Pending</Badge>;
    case "failed":
      return <Badge variant="outline" className="text-xs bg-destructive/10 text-destructive-text border-destructive/20">Failed</Badge>;
    default:
      return <Badge variant="outline" className="text-xs">{status}</Badge>;
  }
}

export default function AdminBillingPage() {
  const [activeSection, setActiveSection] = useState("overview");

  const sections = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "revenue", label: "Revenue", icon: TrendingUp },
    { id: "subscriptions", label: "Subscriptions", icon: Users },
    { id: "failed", label: "Failed Payments", icon: XCircle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="heading-app text-foreground">Billing Administration</h1>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1">
        {sections.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition whitespace-nowrap",
                activeSection === s.id ? "bg-primary/10 text-primary-400" : "text-muted-foreground hover:text-foreground hover:bg-accent",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {s.label}
            </button>
          );
        })}
      </div>

      {activeSection === "overview" && <OverviewSection />}
      {activeSection === "revenue" && <RevenueSection />}
      {activeSection === "subscriptions" && <SubscriptionsSection />}
      {activeSection === "failed" && <FailedPaymentsSection />}
    </div>
  );
}

function OverviewSection() {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="MRR" value={`₹${(revenueMetrics.mrr / 1000).toFixed(1)}K`} change="+12.5%" positive icon={DollarSign} />
        <KpiCard label="ARR" value={`₹${(revenueMetrics.arr / 100000).toFixed(2)}L`} change="+15.2%" positive icon={TrendingUp} />
        <KpiCard label="Active Subs" value={stats.active_subscriptions.toLocaleString()} change="+8.3%" positive icon={Users} />
        <KpiCard label="Churn Rate" value={`${revenueMetrics.churn_rate}%`} change="-0.5%" positive icon={TrendingDown} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="ARPU" value={`₹${revenueMetrics.arpu.toFixed(0)}`} change="+3.1%" positive icon={DollarSign} />
        <KpiCard label="Renewal Rate" value={`${revenueMetrics.renewal_rate}%`} change="+1.2%" positive icon={CheckCircle2} />
        <KpiCard label="Payment Success" value={`${revenueMetrics.payment_success_rate}%`} change="+0.3%" positive icon={Activity} />
        <KpiCard label="Failed Payments" value={stats.failed_payments.toString()} change="-12%" positive icon={XCircle} />
      </div>

      {/* Plan Distribution */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <PieChart className="h-4 w-4 text-primary-400" />
          <h3 className="text-base font-semibold text-foreground">Plan Distribution</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-5">
          {Object.entries(revenueMetrics.plan_distribution).map(([plan, count]) => {
            const total = Object.values(revenueMetrics.plan_distribution).reduce((a, b) => a + b, 0);
            const pct = Math.round((count / total) * 100);
            return (
              <div key={plan} className="rounded-lg border border-border p-3 text-center">
                <p className="text-sm font-semibold text-foreground">{plan}</p>
                <p className="text-lg font-semibold text-primary-400 mt-1">{count}</p>
                <p className="text-xs text-muted-foreground">{pct}%</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-primary-400" />
            <h3 className="text-base font-semibold text-foreground">Recent Transactions</h3>
          </div>
        </div>
        <div className="space-y-2">
          {recentTransactions.map((txn) => (
            <div key={txn.id} className="flex items-center justify-between rounded-lg border border-border p-3">
              <div className="flex items-center gap-3">
                {getTransactionIcon(txn.type)}
                <div>
                  <p className="text-sm font-semibold text-foreground">{txn.org}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(txn.date)} · {txn.gateway}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn("text-sm font-semibold", txn.type === "refund" ? "text-muted-foreground" : "text-foreground")}>
                  {txn.type === "refund" ? "-" : "+"}₹{txn.amount.toLocaleString("en-IN")}
                </span>
                {getStatusBadge(txn.status)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RevenueSection() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Total Revenue</p>
          <p className="text-xl font-semibold text-foreground mt-1">₹{(revenueMetrics.total_revenue / 100000).toFixed(2)}L</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Net Revenue</p>
          <p className="text-xl font-semibold text-primary-400 mt-1">₹{(revenueMetrics.net_revenue / 100000).toFixed(2)}L</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Total Refunds</p>
          <p className="text-xl font-semibold text-muted-foreground mt-1">₹{(revenueMetrics.total_refunds / 1000).toFixed(1)}K</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Pending Revenue</p>
          <p className="text-xl font-semibold text-foreground mt-1">₹{(stats.pending_revenue / 1000).toFixed(1)}K</p>
          <p className="text-xs text-muted-foreground/60 mt-1">{stats.overdue_invoices} overdue invoices</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Customer Lifetime Value</p>
          <p className="text-xl font-semibold text-foreground mt-1">₹{(revenueMetrics.arpu * 12).toFixed(0)}</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Based on 12-month ARPU</p>
        </div>
      </div>
    </div>
  );
}

function SubscriptionsSection() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-lg font-semibold text-foreground mt-1">{stats.total_subscriptions.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-xs text-muted-foreground">Active</p>
          <p className="text-lg font-semibold text-primary-400 mt-1">{stats.active_subscriptions.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-xs text-muted-foreground">Trialing</p>
          <p className="text-lg font-semibold text-primary-400 mt-1">{stats.trialing_subscriptions.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
          <p className="text-xs text-muted-foreground">Canceled</p>
          <p className="text-lg font-semibold text-destructive-text mt-1">{stats.canceled_subscriptions.toLocaleString()}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-foreground mb-4">Invoice Summary</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border p-3 text-center">
            <p className="text-xs text-muted-foreground">Total Invoices</p>
            <p className="text-lg font-semibold text-foreground mt-1">{stats.total_invoices.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-primary/20 p-3 text-center">
            <p className="text-xs text-muted-foreground">Paid</p>
            <p className="text-lg font-semibold text-primary-400 mt-1">{stats.paid_invoices.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-destructive/20 p-3 text-center">
            <p className="text-xs text-muted-foreground">Overdue</p>
            <p className="text-lg font-semibold text-destructive-text mt-1">{stats.overdue_invoices.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FailedPaymentsSection() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle className="h-5 w-5 text-destructive-text" />
          <h3 className="text-base font-semibold text-destructive-text">Failed Payments Requiring Attention</h3>
        </div>
        <p className="text-xs text-muted-foreground">{failedPayments.length} payments need retry or manual intervention</p>
      </div>

      <div className="space-y-3">
        {failedPayments.map((fp) => (
          <div key={fp.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">{fp.org}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{formatDate(fp.date)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-foreground">₹{fp.amount.toLocaleString("en-IN")}</p>
                <p className="text-xs text-destructive-text mt-0.5">{fp.reason}</p>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
              <span className="text-xs text-muted-foreground">Retries: {fp.retries}/3</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="text-xs border-border">
                  Retry
                </Button>
                <Button size="sm" variant="outline" className="text-xs border-border">
                  Contact Customer
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function KpiCard({ label, value, change, positive, icon: Icon }: { label: string; value: string; change: string; positive: boolean; icon: typeof DollarSign }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-muted-foreground">{label}</p>
        <Icon className="h-4 w-4 text-muted-foreground/40" />
      </div>
      <p className="text-xl font-semibold text-foreground">{value}</p>
      <div className={cn("flex items-center gap-1 mt-1", positive ? "text-primary-400" : "text-destructive-text")}>
        {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
        <span className="text-xs font-medium">{change}</span>
        <span className="text-xs text-muted-foreground">vs last month</span>
      </div>
    </div>
  );
}
