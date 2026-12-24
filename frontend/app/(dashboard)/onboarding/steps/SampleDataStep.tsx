"use client";

import { useState } from "react";
import { Database, Loader2, Check } from "lucide-react";
import * as onboardingApi from "@/services/onboardingService";
import { cn } from "@/lib/utils";

interface SampleDataStepProps {
  onNext: () => void;
  onAdvance: () => void;
}

const CATEGORIES = [
  { key: "contacts", label: "Demo Contacts", desc: "50 sample contacts with various statuses" },
  { key: "campaigns", label: "Demo Campaigns", desc: "3 sample email & WhatsApp campaigns" },
  { key: "reports", label: "Demo Reports", desc: "Pre-built analytics dashboards" },
  { key: "projects", label: "Demo Projects", desc: "Sample project with tasks and milestones" },
];

export function SampleDataStep({ onNext, onAdvance }: SampleDataStepProps) {
  const [loading, setLoading] = useState(false);
  const [enable, setEnable] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set(["contacts", "campaigns"]));

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onboardingApi.submitSampleData(enable, enable ? Array.from(selected) : undefined);
      onAdvance();
    } catch { /* ignore */ }
    setLoading(false);
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <Database className="h-6 w-6 text-primary-400" />
        </div>
        <h2 className="heading-card text-foreground">Sample Data</h2>
        <p className="text-xs text-foreground/50">Add demo content to explore the platform</p>
      </div>

      {/* Toggle */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-muted p-4">
        <div>
          <p className="text-sm font-medium text-foreground">Load sample data</p>
          <p className="text-xs text-foreground/40">You can remove it later</p>
        </div>
        <button
          onClick={() => setEnable(!enable)}
          className={cn(
            "relative h-6 w-11 rounded-full transition-colors",
            enable ? "bg-primary" : "bg-muted-foreground/20",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-5 w-5 rounded-full bg-background transition-transform",
              enable ? "left-[22px]" : "start-0.5",
            )}
          />
        </button>
      </div>

      {/* Categories */}
      {enable && (
        <div className="space-y-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => toggle(cat.key)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border p-3 text-start transition",
                selected.has(cat.key)
                  ? "border-primary bg-primary/10"
                  : "border-border bg-muted hover:border-primary/30",
              )}
            >
              <div className={cn(
                "flex h-5 w-5 items-center justify-center rounded border transition",
                selected.has(cat.key)
                  ? "border-primary bg-primary text-white"
                  : "border-foreground/20",
              )}>
                {selected.has(cat.key) && <Check className="h-3 w-3" />}
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">{cat.label}</p>
                <p className="text-2xs text-foreground/40">{cat.desc}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={loading}
        className={cn(
          "w-full rounded-lg py-2.5 text-sm font-bold text-foreground transition",
          loading ? "bg-primary/50 cursor-not-allowed" : "bg-primary hover:bg-primary-600",
        )}
      >
        {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : enable ? "Load Sample Data" : "Skip"}
      </button>
    </div>
  );
}
