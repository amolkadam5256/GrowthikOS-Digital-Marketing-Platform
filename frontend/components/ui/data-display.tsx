"use client";

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react";

// ── Stat Card ───────────────────────────────────────────────────────────────

export type StatCardProps = {
  label: string;
  value: string | number;
  change?: { value: string; up: boolean };
  icon?: LucideIcon;
  accentColor?: string;
  className?: string;
};

export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  accentColor = "text-primary-400 bg-primary/10",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-5 transition-colors hover:border-border",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">{value}</p>
        </div>
        {Icon && (
          <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", accentColor)}>
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      {change && (
        <div className="mt-3 flex items-center gap-1.5">
          {change.up ? (
            <TrendingUp className="h-3.5 w-3.5 text-primary-400" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-destructive-text" />
          )}
          <span className={cn("text-xs font-bold", change.up ? "text-primary-400" : "text-destructive-text")}>
            {change.value}
          </span>
          <span className="text-xs text-muted-foreground">vs last period</span>
        </div>
      )}
    </div>
  );
}

// ── Metric Tile ─────────────────────────────────────────────────────────────

export function MetricTile({
  label,
  value,
  subtitle,
  className,
}: {
  label: string;
  value: string | number;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-card px-4 py-3", className)}>
      <p className="text-2xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-bold text-foreground">{value}</p>
      {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

// ── Activity Feed ───────────────────────────────────────────────────────────

export type ActivityItem = {
  id: string;
  icon?: LucideIcon;
  title: string;
  description?: string;
  timestamp: string;
  href?: string;
};

export function ActivityFeed({
  items,
  className,
}: {
  items: ActivityItem[];
  className?: string;
}) {
  return (
    <div className={cn("space-y-0", className)}>
      {items.map((item, idx) => {
        const Icon = item.icon;
        const isLast = idx === items.length - 1;
        return (
          <div key={item.id} className="relative flex gap-3 pb-4">
            {/* Timeline line */}
            {!isLast && (
              <div className="absolute left-[15px] top-8 h-[calc(100%-24px)] w-px bg-surface" />
            )}
            {/* Icon */}
            <div className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border bg-card">
              {Icon ? (
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
              ) : (
                <div className="h-2 w-2 rounded-full bg-primary" />
              )}
            </div>
            {/* Content */}
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-medium text-foreground">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
              )}
              <p className="mt-1 text-2xs font-medium text-muted-foreground/60">{item.timestamp}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Status Panel ────────────────────────────────────────────────────────────

export type StatusType = "online" | "offline" | "warning" | "error" | "maintenance";

const statusConfig: Record<StatusType, { color: string; label: string }> = {
  online:      { color: "bg-primary", label: "Online" },
  offline:     { color: "bg-muted-foreground", label: "Offline" },
  warning:     { color: "bg-warning", label: "Warning" },
  error:       { color: "bg-destructive", label: "Error" },
  maintenance: { color: "bg-info", label: "Maintenance" },
};

export function StatusIndicator({
  status,
  label,
  className,
}: {
  status: StatusType;
  label?: string;
  className?: string;
}) {
  const config = statusConfig[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="relative flex h-2 w-2">
        <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", config.color)} />
        <span className={cn("relative inline-flex h-2 w-2 rounded-full", config.color)} />
      </span>
      <span className="text-xs font-medium text-muted-foreground">{label ?? config.label}</span>
    </span>
  );
}

// ── Information Panel ───────────────────────────────────────────────────────

export function InfoPanel({
  title,
  children,
  icon: Icon,
  variant = "default",
  className,
}: {
  title: string;
  children: React.ReactNode;
  icon?: LucideIcon;
  variant?: "default" | "warning" | "success" | "info";
  className?: string;
}) {
  const variants = {
    default: "border-border bg-card",
    warning: "border-warning/20 bg-warning/5",
    success: "border-primary/20 bg-primary/5",
    info: "border-info/20 bg-info/5",
  };

  return (
    <div className={cn("rounded-xl border p-4", variants[variant], className)}>
      <div className="flex items-center gap-2 mb-2">
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
        <h4 className="text-sm font-bold text-foreground">{title}</h4>
      </div>
      <div className="text-sm text-muted-foreground">{children}</div>
    </div>
  );
}
