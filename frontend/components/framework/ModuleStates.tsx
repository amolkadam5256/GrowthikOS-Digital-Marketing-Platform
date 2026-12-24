"use client";

// ── Enterprise Module Framework – Loading & Error States ────────────────────
// Reusable loading skeleton and error boundary for any module page.

import * as React from "react";
import { cn } from "@/lib/utils";
import type { ModuleManifest } from "@/lib/framework/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, Home, ArrowLeft } from "lucide-react";
import Link from "next/link";

// ── Module Loading Skeleton ─────────────────────────────────────────────────
export type ModuleLoadingProps = {
  manifest?: ModuleManifest | null;
  variant?: "page" | "table" | "dashboard" | "form";
  className?: string;
};

export function ModuleLoading({ manifest, variant = "page", className }: ModuleLoadingProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {/* Header Skeleton */}
      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-9 rounded-lg" />
        <div>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-1 h-3 w-48" />
        </div>
      </div>

      {/* Content Skeleton */}
      {variant === "dashboard" && <DashboardSkeleton />}
      {variant === "table" && <TableSkeleton />}
      {variant === "form" && <FormSkeleton />}
      {variant === "page" && <PageSkeleton />}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="mt-3 h-8 w-28" />
              <Skeleton className="mt-3 h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="mt-1 h-3 w-1/2" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader><Skeleton className="h-5 w-24" /></CardHeader>
            <CardContent><Skeleton className="h-20 w-full" /></CardContent>
          </Card>
          <Card>
            <CardHeader><Skeleton className="h-5 w-28" /></CardHeader>
            <CardContent className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function TableSkeleton() {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-8 w-24" />
      </div>
      <Card>
        <CardContent className="p-0">
          {/* Header */}
          <div className="flex items-center gap-4 border-b px-4 py-3">
            <Skeleton className="h-4 w-4" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-4 flex-1" />
            ))}
          </div>
          {/* Rows */}
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 border-b px-4 py-3">
              <Skeleton className="h-4 w-4" />
              {Array.from({ length: 5 }).map((_, j) => (
                <Skeleton key={j} className="h-4 flex-1" />
              ))}
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

function FormSkeleton() {
  return (
    <Card>
      <CardHeader><Skeleton className="h-5 w-40" /></CardHeader>
      <CardContent className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function PageSkeleton() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="mt-3 h-6 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    </>
  );
}

// ── Module Error ────────────────────────────────────────────────────────────
export type ModuleErrorProps = {
  title?: string;
  description?: string;
  error?: Error | null;
  moduleRoute?: string;
  onRetry?: () => void;
  className?: string;
};

export function ModuleError({
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this module.",
  error,
  moduleRoute,
  onRetry,
  className,
}: ModuleErrorProps) {
  return (
    <div className={cn("flex min-h-[400px] items-center justify-center", className)}>
      <div className="max-w-md text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-destructive/10">
          <AlertCircle className="h-6 w-6 text-destructive-text" />
        </div>
        <h3 className="mt-4 text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>

        {error && process.env.NODE_ENV === "development" && (
          <pre className="mt-3 rounded-lg bg-muted p-3 text-start text-xs text-muted-foreground overflow-auto">
            {error.message}
          </pre>
        )}

        <div className="mt-6 flex items-center justify-center gap-3">
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw className="me-2 h-4 w-4" />
              Try Again
            </Button>
          )}
          {moduleRoute && (
            <Link href={moduleRoute}>
              <Button size="sm">
                <ArrowLeft className="me-2 h-4 w-4" />
                Back to Module
              </Button>
            </Link>
          )}
          <Link href="/dashboard">
            <Button variant="ghost" size="sm">
              <Home className="me-2 h-4 w-4" />
              Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

// ── Module Not Found ────────────────────────────────────────────────────────
export function ModuleNotFound({ moduleSlug }: { moduleSlug: string }) {
  return (
    <ModuleError
      title="Module not found"
      description={`The module "${moduleSlug}" could not be found or is not available for your plan.`}
      moduleRoute="/dashboard"
    />
  );
}

// ── Module Locked ───────────────────────────────────────────────────────────
export function ModuleLocked({ moduleName, requiredPlan }: { moduleName: string; requiredPlan: string }) {
  return (
    <ModuleError
      title={`${moduleName} is not available`}
      description={`This module requires the ${requiredPlan} plan or higher. Upgrade your plan to access this module.`}
      moduleRoute="/dashboard/billing"
    />
  );
}
