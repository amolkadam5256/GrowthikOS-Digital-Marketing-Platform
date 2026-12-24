"use client";

import { useState } from "react";
import { Settings, Loader2 } from "lucide-react";
import * as onboardingApi from "@/services/onboardingService";
import { cn } from "@/lib/utils";

interface ConfigStepProps {
  onNext: () => void;
  onAdvance: () => void;
}

const DATE_FORMATS = ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD", "DD.MM.YYYY"];
const TIME_FORMATS = ["12-hour (AM/PM)", "24-hour"];

export function ConfigStep({ onNext, onAdvance }: ConfigStepProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    date_format: "MM/DD/YYYY",
    time_format: "12-hour (AM/PM)",
    theme: "dark",
    language: "en",
    default_dashboard: "overview",
  });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onboardingApi.submitInitialConfig({
        date_format: form.date_format,
        time_format: form.time_format,
        theme: form.theme,
        language: form.language,
        default_dashboard: form.default_dashboard,
      });
      onAdvance();
    } catch { /* ignore */ }
    setLoading(false);
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <Settings className="h-6 w-6 text-primary-400" />
        </div>
        <h2 className="heading-card text-foreground">Initial Configuration</h2>
        <p className="text-xs text-foreground/50">Set your preferences</p>
      </div>

      <div className="space-y-4">
        {/* Theme */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-2 block">Theme</label>
          <div className="rounded-lg border border-border bg-muted px-3 py-2 text-xs font-medium text-foreground/70">
            Dark mode is enforced across the platform.
          </div>
        </div>

        {/* Date Format */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Date Format</label>
          <select
            value={form.date_format}
            onChange={(e) => setForm((f) => ({ ...f, date_format: e.target.value }))}
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            {DATE_FORMATS.map((df) => <option key={df} value={df}>{df}</option>)}
          </select>
        </div>

        {/* Time Format */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Time Format</label>
          <select
            value={form.time_format}
            onChange={(e) => setForm((f) => ({ ...f, time_format: e.target.value }))}
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            {TIME_FORMATS.map((tf) => <option key={tf} value={tf}>{tf}</option>)}
          </select>
        </div>

        {/* Language */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Language</label>
          <select
            value={form.language}
            onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))}
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="mr">Marathi</option>
            <option value="ta">Tamil</option>
            <option value="te">Telugu</option>
            <option value="kn">Kannada</option>
            <option value="ml">Malayalam</option>
            <option value="gu">Gujarati</option>
            <option value="bn">Bengali</option>
            <option value="pa">Punjabi</option>
          </select>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className={cn(
          "w-full rounded-lg py-2.5 text-sm font-bold text-foreground transition",
          loading ? "bg-primary/50 cursor-not-allowed" : "bg-primary hover:bg-primary-600",
        )}
      >
        {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Save Preferences"}
      </button>
    </div>
  );
}
