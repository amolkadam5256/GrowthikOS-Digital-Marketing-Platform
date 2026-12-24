"use client";

import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

// ── Skeleton Primitives ─────────────────────────────────────────────────────

export function SkeletonBox({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("shimmer rounded-lg", className)} {...props} />;
}

export function SkeletonLine({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("shimmer h-4 rounded", className)} {...props} />;
}

export function SkeletonCircle({ size = 40, className }: { size?: number; className?: string }) {
  return <div className={cn("shimmer rounded-full", className)} style={{ width: size, height: size }} />;
}

// ── Composite Skeletons ─────────────────────────────────────────────────────

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 space-y-4", className)}>
      <div className="flex items-center gap-3">
        <SkeletonCircle size={36} />
        <div className="flex-1 space-y-2">
          <SkeletonLine className="w-2/3" />
          <SkeletonLine className="w-1/3 h-3" />
        </div>
      </div>
      <SkeletonLine className="w-full" />
      <SkeletonLine className="w-4/5" />
      <SkeletonLine className="w-3/5 h-3" />
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4, className }: { rows?: number; cols?: number; className?: string }) {
  return (
    <div className={cn("space-y-3", className)}>
      {/* Header */}
      <div className="flex gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <SkeletonLine key={i} className="flex-1 h-5" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, ri) => (
        <div key={ri} className="flex gap-4">
          {Array.from({ length: cols }).map((_, ci) => (
            <SkeletonLine key={ci} className="flex-1 h-4" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonForm({ fields = 4, className }: { fields?: number; className?: string }) {
  return (
    <div className={cn("space-y-5", className)}>
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <SkeletonLine className="w-24 h-3" />
          <SkeletonBox className="w-full h-10" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonChart({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <SkeletonLine className="w-32 h-5" />
        <SkeletonLine className="w-20 h-4" />
      </div>
      <SkeletonBox className="w-full h-48" />
    </div>
  );
}

export function SkeletonStatCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 space-y-3", className)}>
      <div className="flex items-center justify-between">
        <SkeletonLine className="w-20 h-3" />
        <SkeletonCircle size={32} />
      </div>
      <SkeletonLine className="w-24 h-7" />
      <SkeletonLine className="w-16 h-3" />
    </div>
  );
}

// ── Loading Overlays ────────────────────────────────────────────────────────

export function LoadingOverlay({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-sm",
        className,
      )}
    >
      <Loader2 className="h-6 w-6 animate-spin text-primary-400" />
      {label && <p className="text-sm font-medium text-muted-foreground">{label}</p>}
    </div>
  );
}

export function FullscreenLoader({ label }: { label?: string }) {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-4 bg-background">
      <div className="relative">
        <div className="h-12 w-12 rounded-full border-2 border-border" />
        <div className="absolute inset-0 h-12 w-12 animate-spin rounded-full border-2 border-transparent border-t-primary-600" />
      </div>
      {label && <p className="text-sm font-medium text-muted-foreground">{label}</p>}
    </div>
  );
}

export function InlineLoader({ className }: { className?: string }) {
  return <Loader2 className={cn("h-4 w-4 animate-spin", className)} />;
}
