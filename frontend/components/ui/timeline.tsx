"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

// ── Timeline ────────────────────────────────────────────────────────────────
export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  date?: string;
  icon?: React.ReactNode;
  status?: "completed" | "current" | "upcoming" | "error";
  color?: string;
}

interface TimelineProps {
  items: TimelineItem[];
  orientation?: "vertical" | "horizontal";
  className?: string;
}

const statusStyles = {
  completed: "bg-primary border-primary text-primary-foreground",
  current: "bg-primary border-2 border-primary text-primary-foreground animate-pulse",
  upcoming: "bg-muted border-2 border-muted-foreground/20 text-muted-foreground",
  error: "bg-destructive border-destructive text-destructive-foreground",
};

export function Timeline({ items, orientation = "vertical", className }: TimelineProps) {
  if (orientation === "horizontal") {
    return (
      <div className={cn("flex items-start gap-0", className)}>
        {items.map((item, i) => (
          <div key={item.id} className="flex flex-1 flex-col items-center text-center">
            <div className="flex w-full items-center">
              {i > 0 && (
                <div className={cn(
                  "h-0.5 flex-1",
                  item.status === "completed" || item.status === "current"
                    ? "bg-primary"
                    : "bg-muted",
                )} />
              )}
              <div className={cn(
                "relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2",
                statusStyles[item.status || "upcoming"],
              )}>
                {item.icon || <span className="text-xs font-bold">{i + 1}</span>}
              </div>
              {i < items.length - 1 && (
                <div className={cn(
                  "h-0.5 flex-1",
                  item.status === "completed" ? "bg-primary" : "bg-muted",
                )} />
              )}
            </div>
            <div className="mt-3 px-2">
              <p className="text-sm font-medium">{item.title}</p>
              {item.description && (
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {item.description}
                </p>
              )}
              {item.date && (
                <p className="mt-1 text-2xs text-muted-foreground/60">{item.date}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("relative space-y-0", className)}>
      {items.map((item, i) => (
        <div key={item.id} className="relative flex gap-4 pb-8 last:pb-0">
          {/* Line */}
          {i < items.length - 1 && (
            <div className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-muted" />
          )}
          {/* Dot */}
          <div className={cn(
            "relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2",
            statusStyles[item.status || "upcoming"],
          )}>
            {item.icon || <span className="text-xs font-bold">{i + 1}</span>}
          </div>
          {/* Content */}
          <div className="min-w-0 flex-1 pt-1">
            <p className="text-sm font-medium">{item.title}</p>
            {item.description && (
              <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
            )}
            {item.date && (
              <p className="mt-1 text-xs text-muted-foreground/60">{item.date}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Tag ─────────────────────────────────────────────────────────────────────
const tagVariants = cva(
  "inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium transition",
  {
    variants: {
      variant: {
        default: "bg-secondary text-secondary-foreground",
        primary: "bg-primary/10 text-primary-400",
        success: "bg-primary/10 text-primary-400",
        warning: "bg-muted text-muted-foreground",
        destructive: "bg-destructive/10 text-destructive-text",
        info: "bg-primary/10 text-primary-400",
        outline: "border border-border text-foreground",
      },
      size: {
        sm: "px-1.5 py-0 text-2xs",
        md: "px-2 py-0.5 text-xs",
        lg: "px-2.5 py-1 text-sm",
      },
      removable: {
        true: "pe-1",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      removable: false,
    },
  },
);

interface TagProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof tagVariants> {
  onRemove?: () => void;
}

export function Tag({ className, variant, size, removable, onRemove, children, ...props }: TagProps) {
  return (
    <span className={cn(tagVariants({ variant, size, removable, className }))} {...props}>
      {children}
      {(removable || onRemove) && (
        <button
          type="button"
          onClick={onRemove}
          className="ms-0.5 rounded-lg opacity-50 hover:opacity-100 transition"
          aria-label="Remove"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  );
}

// ── Banner ──────────────────────────────────────────────────────────────────
const bannerVariants = cva(
  "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-sm",
  {
    variants: {
      variant: {
        default: "bg-background text-foreground",
        info: "border-primary/30 bg-primary/10 text-primary-400 dark:text-primary-400",
        success: "border-primary/30 bg-primary/10 text-primary-400 dark:text-primary-400",
        warning: "border-border bg-muted text-muted-foreground dark:text-muted-foreground",
        destructive: "border-destructive bg-destructive/10 text-destructive-text dark:text-destructive-text",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

interface BannerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof bannerVariants> {
  icon?: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
}

export function Banner({ className, variant, icon, action, onDismiss, children, ...props }: BannerProps) {
  return (
    <div
      role={variant === "destructive" ? "alert" : variant === "warning" ? "alert" : "status"}
      className={cn(bannerVariants({ variant, className }))}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <div className="flex-1">{children}</div>
      {action && <span className="shrink-0">{action}</span>}
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="shrink-0 rounded-lg opacity-50 hover:opacity-100 transition"
          aria-label="Dismiss"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
