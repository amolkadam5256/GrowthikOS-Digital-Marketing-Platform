"use client";

import { useState } from "react";
import { Building2, Loader2 } from "lucide-react";
import * as onboardingApi from "@/services/onboardingService";
import { cn } from "@/lib/utils";

interface OrgSetupStepProps {
  onNext: () => void;
  onAdvance: () => void;
}

const INDUSTRIES = [
  "Technology", "Healthcare", "Finance", "Education", "E-commerce",
  "Real Estate", "Marketing", "Consulting", "Manufacturing", "Other",
];
const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-1000", "1000+"];
const TIMEZONES = [
  "UTC", "America/New_York", "America/Chicago", "America/Denver",
  "America/Los_Angeles", "Europe/London", "Europe/Paris", "Europe/Berlin",
  "Asia/Kolkata", "Asia/Tokyo", "Asia/Shanghai", "Australia/Sydney",
];
const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD"];

export function OrgSetupStep({ onNext, onAdvance }: OrgSetupStepProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    business_type: "",
    industry: "",
    company_size: "",
    website: "",
    primary_color: "#d90b1c",
    timezone: "UTC",
    language: "en",
    country: "",
    currency: "USD",
  });

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onboardingApi.submitOrgSetup(form);
      onAdvance();
    } catch { /* ignore */ }
    setLoading(false);
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <Building2 className="h-6 w-6 text-primary-400" />
        </div>
        <h2 className="heading-card text-foreground">Organization Setup</h2>
        <p className="text-xs text-foreground/50">Tell us about your organization</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Org Name */}
        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Organization Name *</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Acme Inc."
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none"
          />
        </div>

        {/* Business Type */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Business Type</label>
          <input
            type="text"
            value={form.business_type}
            onChange={(e) => update("business_type", e.target.value)}
            placeholder="SaaS, Agency, E-commerce..."
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none"
          />
        </div>

        {/* Industry */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Industry</label>
          <select
            value={form.industry}
            onChange={(e) => update("industry", e.target.value)}
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">Select industry</option>
            {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>

        {/* Company Size */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Company Size</label>
          <select
            value={form.company_size}
            onChange={(e) => update("company_size", e.target.value)}
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">Select size</option>
            {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s} employees</option>)}
          </select>
        </div>

        {/* Website */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Website</label>
          <input
            type="url"
            value={form.website}
            onChange={(e) => update("website", e.target.value)}
            placeholder="https://example.com"
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none"
          />
        </div>

        {/* Primary Color */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Brand Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.primary_color}
              onChange={(e) => update("primary_color", e.target.value)}
              className="h-9 w-9 cursor-pointer rounded-lg border border-border"
            />
            <input
              type="text"
              value={form.primary_color}
              onChange={(e) => update("primary_color", e.target.value)}
              className="flex-1 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Timezone */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Timezone</label>
          <select
            value={form.timezone}
            onChange={(e) => update("timezone", e.target.value)}
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
          </select>
        </div>

        {/* Currency */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Currency</label>
          <select
            value={form.currency}
            onChange={(e) => update("currency", e.target.value)}
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Country */}
        <div>
          <label className="text-xs font-medium text-foreground/70 mb-1 block">Country</label>
          <input
            type="text"
            value={form.country}
            onChange={(e) => update("country", e.target.value)}
            placeholder="United States"
            className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none"
          />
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
        {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Continue"}
      </button>
    </div>
  );
}
