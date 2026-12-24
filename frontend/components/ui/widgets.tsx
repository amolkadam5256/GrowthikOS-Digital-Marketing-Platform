"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";
import {
  TrendingUp, TrendingDown, ArrowUpRight, MoreHorizontal,
  Zap, BarChart3, Users, Clock, Bell, CheckCircle2,
  Megaphone, ListTodo, Target, CreditCard, Package,
  Play, Pause, Calendar,
} from "lucide-react";

// ── Revenue Card ────────────────────────────────────────────────────────────

export function RevenueCard({
  amount,
  change,
  changeUp,
  period,
  className,
}: {
  amount: string;
  change: string;
  changeUp: boolean;
  period: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Revenue</p>
      <p className="mt-2 text-xl font-bold tracking-tight text-foreground">{amount}</p>
      <div className="mt-2 flex items-center gap-2">
        <span className={cn(
          "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold",
          changeUp ? "bg-primary/15 text-primary-400" : "bg-destructive/15 text-destructive-text",
        )}>
          {changeUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {change}
        </span>
        <span className="text-xs text-muted-foreground">{period}</span>
      </div>
    </div>
  );
}

// ── Analytics Card ──────────────────────────────────────────────────────────

export function AnalyticsCard({
  title,
  value,
  metrics,
  className,
}: {
  title: string;
  value: string;
  metrics: Array<{ label: string; value: string; trend?: "up" | "down" }>;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</p>
        <button className="text-muted-foreground hover:text-foreground transition-colors">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
      <div className="mt-4 space-y-2">
        {metrics.map((m) => (
          <div key={m.label} className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{m.label}</span>
            <span className="flex items-center gap-1 font-bold text-foreground">
              {m.value}
              {m.trend === "up" && <ArrowUpRight className="h-3 w-3 text-primary-400" />}
              {m.trend === "down" && <TrendingDown className="h-3 w-3 text-destructive-text" />}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Quick Action Card ───────────────────────────────────────────────────────

export function QuickActionCard({
  icon: Icon,
  label,
  description,
  onClick,
  className,
}: {
  icon: LucideIcon;
  label: string;
  description?: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group flex flex-col items-start gap-2 rounded-2xl border border-border bg-card p-4 text-start transition-all hover:border-primary/30 hover:bg-primary/[0.03]",
        className,
      )}
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary-400 transition-colors group-hover:bg-primary/20">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-sm font-bold text-foreground">{label}</p>
        {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      </div>
    </button>
  );
}

// ── Health Status Card ──────────────────────────────────────────────────────

export function HealthStatusCard({
  title,
  status,
  items,
  className,
}: {
  title: string;
  status: "healthy" | "warning" | "critical";
  items: Array<{ label: string; value: string; ok: boolean }>;
  className?: string;
}) {
  const statusColors = {
    healthy: "text-primary-400 bg-primary/15",
    warning: "text-warning bg-warning/15",
    critical: "text-destructive-text bg-destructive/15",
  };

  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-foreground">{title}</p>
        <span className={cn("rounded-full px-2 py-0.5 text-2xs font-bold uppercase", statusColors[status])}>
          {status}
        </span>
      </div>
      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-muted-foreground">
              {item.ok ? (
                <CheckCircle2 className="h-3 w-3 text-primary-400" />
              ) : (
                <span className="h-3 w-3 rounded-full border-2 border-destructive" />
              )}
              {item.label}
            </span>
            <span className="font-bold text-foreground">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Notification Card ───────────────────────────────────────────────────────

export function NotificationCard({
  title,
  description,
  timestamp,
  read,
  icon: Icon,
  className,
}: {
  title: string;
  description?: string;
  timestamp: string;
  read?: boolean;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border p-3 transition-colors",
        read
          ? "border-border bg-transparent"
          : "border-primary/20 bg-primary/[0.03]",
        className,
      )}
    >
      {Icon && (
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface">
          <Icon className="h-4 w-4 text-muted-foreground" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description && <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{description}</p>}
        <p className="mt-1 text-2xs text-muted-foreground/60">{timestamp}</p>
      </div>
    </div>
  );
}

// ── Module Status Card ──────────────────────────────────────────────────────

export function ModuleStatusCard({
  name,
  icon: Icon,
  status,
  metric,
  className,
}: {
  name: string;
  icon: LucideIcon;
  status: "active" | "inactive" | "error";
  metric?: string;
  className?: string;
}) {
  const dotColors = {
    active: "bg-primary",
    inactive: "bg-muted-foreground",
    error: "bg-destructive",
  };

  return (
    <div className={cn("flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3", className)}>
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-surface">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-foreground">{name}</p>
        {metric && <p className="text-xs text-muted-foreground">{metric}</p>}
      </div>
      <span className={cn("h-2 w-2 rounded-full", dotColors[status])} />
    </div>
  );
}

// ── Campaign Card ────────────────────────────────────────────────────────────

export function CampaignCard({
  name,
  status,
  channel,
  reach,
  conversion,
  budget,
  spent,
  className,
}: {
  name: string;
  status: "active" | "paused" | "completed" | "draft";
  channel: string;
  reach: string;
  conversion: string;
  budget: string;
  spent: string;
  className?: string;
}) {
  const statusColors = {
    active: "bg-primary/10 text-primary-400",
    paused: "bg-muted text-muted-foreground",
    completed: "bg-primary/10 text-primary-400",
    draft: "bg-muted text-muted-foreground",
  };
  const spentPct = budget ? Math.round((parseFloat(spent) / parseFloat(budget)) * 100) : 0;

  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-bold text-foreground">{name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{channel}</p>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-2xs font-semibold capitalize", statusColors[status])}>
          {status}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Reach</p>
          <p className="text-sm font-bold text-foreground">{reach}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Conversion</p>
          <p className="text-sm font-bold text-foreground">{conversion}</p>
        </div>
      </div>
      <div className="mt-3">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Budget: {budget}</span>
          <span>Spent: {spent}</span>
        </div>
        <div className="mt-1 h-1.5 rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(spentPct, 100)}%` }} />
        </div>
      </div>
    </div>
  );
}

// ── Task Card ────────────────────────────────────────────────────────────────

export function TaskCard({
  title,
  priority,
  dueDate,
  assignee,
  completed,
  onToggle,
  className,
}: {
  title: string;
  priority: "low" | "medium" | "high" | "urgent";
  dueDate: string;
  assignee?: string;
  completed: boolean;
  onToggle?: () => void;
  className?: string;
}) {
  const priorityColors = {
    low: "text-muted-foreground",
    medium: "text-primary-400",
    high: "text-muted-foreground",
    urgent: "text-primary-400",
  };

  return (
    <div className={cn(
      "flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition",
      completed && "opacity-60",
      className,
    )}>
      <button
        onClick={onToggle}
        className={cn(
          "grid h-5 w-5 shrink-0 place-items-center rounded border-2 transition",
          completed
            ? "border-primary bg-primary text-primary-foreground"
            : "border-muted-foreground/30 hover:border-primary",
        )}
      >
        {completed && <CheckCircle2 className="h-3 w-3" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm font-medium text-foreground", completed && "line-through")}>
          {title}
        </p>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          <span>{dueDate}</span>
          {assignee && (
            <>
              <span>·</span>
              <span>{assignee}</span>
            </>
          )}
        </div>
      </div>
      <span className={cn("text-2xs font-bold uppercase", priorityColors[priority])}>
        {priority}
      </span>
    </div>
  );
}

// ── Performance Card ─────────────────────────────────────────────────────────

export function PerformanceCard({
  title,
  metrics,
  className,
}: {
  title: string;
  metrics: Array<{
    label: string;
    value: string;
    change?: string;
    changeUp?: boolean;
    progress?: number;
  }>;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <p className="text-sm font-bold text-foreground">{title}</p>
      <div className="mt-4 space-y-3">
        {metrics.map((m) => (
          <div key={m.label}>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{m.label}</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground">{m.value}</span>
                {m.change && (
                  <span className={cn(
                    "text-2xs font-semibold",
                    m.changeUp ? "text-primary-400" : "text-primary-400",
                  )}>
                    {m.changeUp ? "+" : ""}{m.change}
                  </span>
                )}
              </div>
            </div>
            {m.progress !== undefined && (
              <div className="mt-1 h-1.5 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${m.progress}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Usage Card ───────────────────────────────────────────────────────────────

export function UsageCard({
  title,
  used,
  total,
  unit,
  limit,
  className,
}: {
  title: string;
  used: number;
  total: number;
  unit: string;
  limit?: number;
  className?: string;
}) {
  const pct = Math.round((used / total) * 100);
  const isWarning = limit && pct >= 80;
  const isCritical = limit && pct >= 95;

  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
        {used.toLocaleString()} <span className="text-sm font-normal text-muted-foreground">/ {total.toLocaleString()} {unit}</span>
      </p>
      <div className="mt-3 h-2 rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            isCritical ? "bg-destructive" : isWarning ? "bg-muted-foreground" : "bg-primary",
          )}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{pct}% used</p>
    </div>
  );
}

// ── Subscription Card ────────────────────────────────────────────────────────

export function SubscriptionCard({
  plan,
  price,
  interval,
  status,
  renewDate,
  features,
  onUpgrade,
  className,
}: {
  plan: string;
  price: string;
  interval: "monthly" | "yearly";
  status: "active" | "trial" | "expired" | "cancelled";
  renewDate: string;
  features: string[];
  onUpgrade?: () => void;
  className?: string;
}) {
  const statusColors = {
    active: "bg-primary/10 text-primary-400",
    trial: "bg-primary/10 text-primary-400",
    expired: "bg-primary/10 text-primary-400",
    cancelled: "bg-muted text-muted-foreground",
  };

  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-lg font-bold text-foreground">{plan}</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {price} <span className="text-sm font-normal text-muted-foreground">/{interval}</span>
          </p>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-2xs font-semibold capitalize", statusColors[status])}>
          {status}
        </span>
      </div>
      <div className="mt-4 space-y-2">
        {features.map((f) => (
          <div key={f} className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary-400" />
            <span className="text-muted-foreground">{f}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between border-t pt-3">
        <p className="text-xs text-muted-foreground">Renews: {renewDate}</p>
        {onUpgrade && (
          <Button size="sm" variant="outline" onClick={onUpgrade}>
            Upgrade
          </Button>
        )}
      </div>
    </div>
  );
}
