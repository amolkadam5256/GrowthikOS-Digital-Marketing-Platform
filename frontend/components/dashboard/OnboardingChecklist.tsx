"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Circle, Loader2, ChevronRight, ListChecks } from "lucide-react";
import { useOnboardingStore, getChecklistCompletionPercent } from "@/store/onboardingStore";
import * as onboardingApi from "@/services/onboardingService";
import { cn } from "@/lib/utils";

export function OnboardingChecklist() {
  const { checklist, setChecklist, progress } = useOnboardingStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const items = await onboardingApi.getChecklist();
        setChecklist(items);
      } catch { /* ignore */ }
      setLoading(false);
    }
    if (!checklist.length) load();
  }, []);

  const pct = getChecklistCompletionPercent(checklist);
  const isComplete = pct === 100;

  if (loading && !checklist.length) {
    return (
      <div className="rounded-xl border border-border bg-muted p-6">
        <Loader2 className="mx-auto h-5 w-5 animate-spin text-foreground/40" />
      </div>
    );
  }

  if (progress?.is_completed || progress?.skipped) return null;

  return (
    <div className="rounded-xl border border-border bg-muted p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListChecks className="h-5 w-5 text-primary-400" />
          <h3 className="text-sm font-semibold text-foreground">Setup Checklist</h3>
        </div>
        <span className="text-xs font-bold text-primary-400">{pct}%</span>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isComplete ? "bg-primary" : "bg-primary",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Items */}
      <div className="space-y-1.5">
        {checklist.map((item) => (
          <div
            key={item.key}
            className={cn(
              "flex items-center gap-3 rounded-lg border px-3 py-2 transition",
              item.is_done
                ? "border-primary/20 bg-primary/5"
                : "border-border bg-muted/50",
            )}
          >
            {item.is_done ? (
              <Check className="h-4 w-4 text-primary-400 shrink-0" />
            ) : (
              <Circle className="h-4 w-4 text-foreground/20 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className={cn(
                "text-xs font-medium truncate",
                item.is_done ? "text-foreground/40 line-through" : "text-foreground",
              )}>
                {item.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Resume Onboarding */}
      {!isComplete && (
        <Link
          href="/onboarding"
          className="flex items-center justify-center gap-1 rounded-lg bg-primary/10 px-3 py-2 text-xs font-medium text-primary-400 transition hover:bg-primary/20"
        >
          Resume setup <ChevronRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}
