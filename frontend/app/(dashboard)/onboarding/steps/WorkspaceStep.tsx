"use client";

import { useState } from "react";
import { Layout, Loader2 } from "lucide-react";
import * as onboardingApi from "@/services/onboardingService";
import { cn } from "@/lib/utils";

interface WorkspaceStepProps {
  onNext: () => void;
  onAdvance: () => void;
}

const COLORS = ["#d90b1c", "#b90918", "#7c0814", "#525252", "#404040", "#262626", "#171717", "#000000"];

export function WorkspaceStep({ onNext, onAdvance }: WorkspaceStepProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "Default Workspace",
    description: "",
    color: "#d90b1c",
  });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onboardingApi.submitWorkspaceSetup(form);
      onAdvance();
    } catch { /* ignore */ }
    setLoading(false);
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <Layout className="h-6 w-6 text-primary-400" />
        </div>
        <h2 className="heading-card text-foreground">Create Your Workspace</h2>
        <p className="text-xs text-foreground/50">Set up your primary workspace</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Workspace Name *</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Marketing Workspace"
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="What will this workspace be used for?"
            rows={3}
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-foreground/70 mb-2 block">Workspace Color</label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setForm((f) => ({ ...f, color }))}
                className={cn(
                  "h-8 w-8 rounded-full border-2 transition-transform",
                  form.color === color ? "border-foreground scale-110" : "border-transparent",
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading || !form.name.trim()}
        className={cn(
          "w-full rounded-lg py-2.5 text-sm font-bold text-foreground transition",
          loading || !form.name.trim()
            ? "bg-primary/50 cursor-not-allowed"
            : "bg-primary hover:bg-primary-600",
        )}
      >
        {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Create Workspace"}
      </button>
    </div>
  );
}
