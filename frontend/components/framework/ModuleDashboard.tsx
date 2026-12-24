"use client";

// ── Enterprise Module Framework – Module Dashboard ──────────────────────────
// Auto-generated dashboard for any module. Shows analytics cards, charts,
// recent activity, notifications, tasks, quick actions, and module health.

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type {
  ModuleManifest,
  AnalyticsMetric,
  ModuleQuickAction,
  ActivityEntry,
  ModuleNotification,
  ModuleHealthStatus,
} from "@/lib/framework/types";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  Clock,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// ── Props ───────────────────────────────────────────────────────────────────
export type ModuleDashboardProps = {
  manifest: ModuleManifest;
  metrics?: AnalyticsMetric[];
  quickActions?: ModuleQuickAction[];
  recentActivity?: ActivityEntry[];
  notifications?: ModuleNotification[];
  isLoading?: boolean;
};

// ── Component ───────────────────────────────────────────────────────────────
export function ModuleDashboard({
  manifest,
  metrics = [],
  quickActions = [],
  recentActivity = [],
  notifications = [],
  isLoading = false,
}: ModuleDashboardProps) {
  return (
    <div className="space-y-6">
      {/* Analytics Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-5">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="mt-3 h-8 w-28" />
                  <Skeleton className="mt-3 h-3 w-24" />
                </CardContent>
              </Card>
            ))
          : metrics.map((metric) => <MetricCard key={metric.id} metric={metric} />)}
      </section>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
            <Link
              href={`${manifest.route}/logs`}
              className="text-xs text-muted-foreground hover:text-foreground transition"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="mt-1 h-3 w-1/2" />
                  </div>
                </div>
              ))
            ) : recentActivity.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No recent activity</p>
            ) : (
              recentActivity.slice(0, 8).map((entry) => (
                <ActivityRow key={entry.id} entry={entry} />
              ))
            )}
          </CardContent>
        </Card>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Module Health */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Module Health</CardTitle>
            </CardHeader>
            <CardContent>
              <HealthBadge status={manifest.health} />
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Version</span>
                  <span className="font-medium">{manifest.version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-medium capitalize">{manifest.status}</span>
                </div>
                {manifest.isBeta && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Beta</span>
                    <Badge variant="outline" className="text-2xs">Beta</Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {quickActions.length === 0 ? (
                <p className="py-3 text-sm text-muted-foreground">No quick actions configured</p>
              ) : (
                quickActions.map((action) => (
                  <QuickActionRow key={action.id} action={action} moduleRoute={manifest.route} />
                ))
              )}
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
              <CardTitle className="text-base font-semibold">Notifications</CardTitle>
              <Link
                href={`${manifest.route}/notifications`}
                className="text-xs text-muted-foreground hover:text-foreground transition"
              >
                View all
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {notifications.length === 0 ? (
                <p className="py-3 text-sm text-muted-foreground">No notifications</p>
              ) : (
                notifications.slice(0, 5).map((n) => (
                  <NotificationRow key={n.id} notification={n} />
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ── Metric Card ─────────────────────────────────────────────────────────────
function MetricCard({ metric }: { metric: AnalyticsMetric }) {
  const trendIcon =
    metric.trend === "up" ? (
      <TrendingUp className="h-3 w-3 text-primary-400" />
    ) : metric.trend === "down" ? (
      <TrendingDown className="h-3 w-3 text-destructive-text" />
    ) : (
      <Minus className="h-3 w-3 text-muted-foreground" />
    );

  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
        <p className="mt-2 text-2xl font-bold tracking-tight">
          {formatMetricValue(metric.value, metric.format)}
        </p>
        {metric.change !== undefined && (
          <div className="mt-2 flex items-center gap-1 text-xs">
            {trendIcon}
            <span className={cn(
              metric.trend === "up" && "text-primary-400",
              metric.trend === "down" && "text-destructive-text",
              metric.trend === "flat" && "text-muted-foreground"
            )}>
              {metric.changeLabel ?? `${metric.change > 0 ? "+" : ""}${metric.change}%`}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Activity Row ────────────────────────────────────────────────────────────
function ActivityRow({ entry }: { entry: ActivityEntry }) {
  const actionIcon: Record<string, React.ReactNode> = {
    create: <Zap className="h-3.5 w-3.5 text-primary-400" />,
    update: <Activity className="h-3.5 w-3.5 text-primary-400" />,
    delete: <XCircle className="h-3.5 w-3.5 text-destructive-text" />,
    status_change: <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />,
  };

  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted">
        {actionIcon[entry.action] ?? <Activity className="h-3.5 w-3.5 text-muted-foreground" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-tight">
          <span className="font-semibold">{entry.actorName}</span>{" "}
          <span className="text-muted-foreground">{entry.action.replace("_", " ")}</span>{" "}
          <span className="font-medium">{entry.resourceLabel}</span>
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {formatRelativeTime(entry.createdAt)}
        </p>
      </div>
    </div>
  );
}

// ── Health Badge ────────────────────────────────────────────────────────────
function HealthBadge({ status }: { status: ModuleHealthStatus }) {
  const config: Record<ModuleHealthStatus, { icon: React.ReactNode; label: string; className: string }> = {
    healthy: { icon: <CheckCircle2 className="h-4 w-4" />, label: "Healthy", className: "text-primary-400" },
    degraded: { icon: <AlertTriangle className="h-4 w-4" />, label: "Degraded", className: "text-warning" },
    down: { icon: <XCircle className="h-4 w-4" />, label: "Down", className: "text-destructive-text" },
    unknown: { icon: <Activity className="h-4 w-4" />, label: "Unknown", className: "text-muted-foreground" },
  };

  const c = config[status];
  return (
    <div className={cn("flex items-center gap-2 text-sm font-medium", c.className)}>
      {c.icon}
      {c.label}
    </div>
  );
}

// ── Quick Action Row ────────────────────────────────────────────────────────
function QuickActionRow({ action, moduleRoute }: { action: ModuleQuickAction; moduleRoute: string }) {
  const href = action.href ?? `${moduleRoute}/${action.id}`;

  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-accent"
    >
      <span className="flex items-center gap-2">
        <action.icon className="h-4 w-4 text-muted-foreground" />
        {action.label}
      </span>
      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
    </Link>
  );
}

// ── Notification Row ────────────────────────────────────────────────────────
function NotificationRow({ notification }: { notification: ModuleNotification }) {
  const typeStyles: Record<string, string> = {
    info: "bg-primary/10 text-primary-400",
    success: "bg-primary/10 text-primary-400",
    warning: "bg-muted text-muted-foreground dark:bg-muted dark:text-muted-foreground",
    error: "bg-destructive/10 text-destructive-text",
  };

  return (
    <div className={cn("flex items-start gap-2 rounded-lg p-2 text-sm", !notification.read && "bg-muted/50")}>
      <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-2xs", typeStyles[notification.type])}>
        {notification.type === "error" ? "!" : notification.type === "warning" ? "⚠" : "i"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-tight">{notification.title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
      </div>
    </div>
  );
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function formatMetricValue(value: number | string, format?: string): string {
  if (typeof value === "string") return value;
  switch (format) {
    case "currency":
      return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
    case "percent":
      return `${value}%`;
    case "duration":
      return `${value}ms`;
    default:
      return new Intl.NumberFormat("en-IN", { notation: value >= 1000 ? "compact" : "standard" }).format(value);
  }
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}
