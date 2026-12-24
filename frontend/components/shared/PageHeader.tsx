import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type PageHeaderProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
  breadcrumb?: Array<{ label: string; href?: string }>;
  className?: string;
};

export function PageHeader({
  title,
  description,
  icon: Icon,
  actions,
  breadcrumb,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("mb-8", className)}>
      {breadcrumb && breadcrumb.length > 0 && (
        <nav className="mb-3 flex items-center gap-2 text-xs font-medium text-foreground/45">
          {breadcrumb.map((item, i) => (
            <span key={i} className="flex items-center gap-2">
              {item.href ? (
                <a href={item.href} className="transition hover:text-foreground">
                  {item.label}
                </a>
              ) : (
                <span>{item.label}</span>
              )}
              {i < breadcrumb.length - 1 && (
                <span className="text-foreground/20">/</span>
              )}
            </span>
          ))}
        </nav>
      )}
      <div className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm backdrop-blur">
        <div className="flex items-start gap-3">
          {Icon && (
            <span className="mt-1 grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary-400">
              <Icon className="h-5 w-5" />
            </span>
          )}
          <div>
            <h1 className="heading-app text-foreground">
              {title}
            </h1>
            {description && (
              <p className="mt-1 max-w-2xl text-sm text-foreground/60">
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </div>
    </div>
  );
}

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 text-center",
        className,
      )}
    >
      {Icon && (
        <span className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-primary/10 text-primary-400">
          <Icon className="h-8 w-8" />
        </span>
      )}
      <h3 className="text-lg font-bold text-foreground">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-foreground/60">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

type StatCardProps = {
  label: string;
  value: string;
  detail?: string;
  icon?: LucideIcon;
  trend?: string;
  trendUp?: boolean;
};

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  trend,
  trendUp,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-foreground/55">{label}</p>
          <p className="mt-2 text-xl font-bold text-foreground">{value}</p>
        </div>
        {Icon && (
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/10 text-primary-400">
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      {(detail || trend) && (
        <div className="mt-3 flex items-center gap-2">
          {trend && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-bold",
                trendUp
                  ? "bg-primary/15 text-primary-400"
                  : "bg-destructive/15 text-destructive-text",
              )}
            >
              {trend}
            </span>
          )}
          {detail && <span className="text-xs text-foreground/50">{detail}</span>}
        </div>
      )}
    </div>
  );
}

type MetricBarProps = {
  label: string;
  value: number;
  max?: number;
  color?: string;
};

export function MetricBar({
  label,
  value,
  max = 100,
  color = "bg-primary",
}: MetricBarProps) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-foreground/55">{label}</span>
        <span className="font-bold text-foreground">{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-border/60">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
