"use client";

import { useEffect, useState, useCallback } from "react";
import { GripVertical, Pin, Star, Trash2, Save, Loader2, Layout, Plus } from "lucide-react";
import { useOnboardingStore } from "@/store/onboardingStore";
import * as onboardingApi from "@/services/onboardingService";
import { cn } from "@/lib/utils";

const AVAILABLE_WIDGETS = [
  { id: "stats_overview", label: "Stats Overview", w: "lg" as const, h: "sm" as const },
  { id: "recent_activity", label: "Recent Activity", w: "md" as const, h: "md" as const },
  { id: "quick_actions", label: "Quick Actions", w: "md" as const, h: "sm" as const },
  { id: "usage_meters", label: "Usage Meters", w: "lg" as const, h: "md" as const },
  { id: "upcoming_tasks", label: "Upcoming Tasks", w: "md" as const, h: "md" as const },
  { id: "team_activity", label: "Team Activity", w: "md" as const, h: "sm" as const },
  { id: "module_shortcuts", label: "Module Shortcuts", w: "sm" as const, h: "sm" as const },
  { id: "notifications_feed", label: "Notifications", w: "md" as const, h: "md" as const },
];

export default function PersonalizationPage() {
  const { pinnedModules, setPinnedModules } = useOnboardingStore();
  const [widgets, setWidgets] = useState<string[]>(["stats_overview", "quick_actions", "recent_activity", "usage_meters"]);
  const [availableModules, setAvailableModules] = useState<string[]>(["whatsapp", "email", "crm", "seo", "analytics"]);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const removeWidget = (id: string) => setWidgets((w) => w.filter((x) => x !== id));
  const addWidget = (id: string) => setWidgets((w) => [...w, id]);

  const togglePin = (slug: string) => {
    const current = pinnedModules.map((p) => p.module_slug);
    if (current.includes(slug)) {
      setPinnedModules(pinnedModules.filter((p) => p.module_slug !== slug));
    } else {
      setPinnedModules([...pinnedModules, { id: pinnedModules.length + 1, user_id: 0, module_slug: slug, sort_order: current.length }]);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const pinnedSlugs = pinnedModules.map((p) => p.module_slug);
      await onboardingApi.setPinnedModules(pinnedSlugs);
      await onboardingApi.createLayout("Custom Layout", widgets.map((w, i) => ({ id: w, order: i })));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch { /* ignore */ }
    setLoading(false);
  };

  const unusedWidgets = AVAILABLE_WIDGETS.filter((w) => !widgets.includes(w.id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-app text-foreground">Dashboard Personalization</h1>
          <p className="text-xs text-foreground/50">Customize your dashboard layout and modules</p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className={cn(
            "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-foreground transition",
            saved ? "bg-primary" : loading ? "bg-primary/50" : "bg-primary hover:bg-primary-600",
          )}
        >
          {saved ? "Saved!" : loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saved ? "" : "Save Layout"}
        </button>
      </div>

      {/* Active Widgets */}
      <div className="rounded-xl border border-border bg-muted p-5 space-y-4">
        <h2 className="heading-card text-foreground flex items-center gap-2">
          <Layout className="h-4 w-4 text-primary-400" /> Active Widgets
        </h2>
        <div className="space-y-2">
          {widgets.map((wId) => {
            const widget = AVAILABLE_WIDGETS.find((w) => w.id === wId);
            if (!widget) return null;
            return (
              <div
                key={wId}
                className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 px-3 py-2"
              >
                <GripVertical className="h-4 w-4 text-foreground/20 cursor-grab" />
                <span className="flex-1 text-xs font-medium text-foreground">{widget.label}</span>
                <button
                  onClick={() => removeWidget(wId)}
                  className="p-1 text-foreground/30 hover:text-destructive-text transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Add Widget */}
        {unusedWidgets.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-foreground/40">Add widgets:</p>
            <div className="flex flex-wrap gap-2">
              {unusedWidgets.map((w) => (
                <button
                  key={w.id}
                  onClick={() => addWidget(w.id)}
                  className="flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-2xs font-medium text-foreground/60 hover:border-primary/30 hover:text-foreground transition"
                >
                  <Plus className="h-3 w-3" /> {w.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Pinned Modules */}
      <div className="rounded-xl border border-border bg-muted p-5 space-y-4">
        <h2 className="heading-card text-foreground flex items-center gap-2">
          <Pin className="h-4 w-4 text-primary-400" /> Pinned Modules
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {availableModules.map((slug) => {
            const isPinned = pinnedModules.some((p) => p.module_slug === slug);
            return (
              <button
                key={slug}
                onClick={() => togglePin(slug)}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3 py-2 text-start transition",
                  isPinned
                    ? "border-primary bg-primary/10"
                    : "border-border bg-muted/50 hover:border-primary/30",
                )}
              >
                <Pin className={cn("h-4 w-4", isPinned ? "text-primary-400" : "text-foreground/20")} />
                <span className="flex-1 text-xs font-medium capitalize text-foreground">{slug.replace("-", " ")}</span>
                {isPinned && <Star className="h-3 w-3 text-primary-400 fill-primary-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
