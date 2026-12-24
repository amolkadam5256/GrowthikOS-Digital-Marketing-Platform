"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, ChevronRight, CreditCard, Palette, Shield, User, Users } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useApi } from "@/hooks/useApi";
import { getPreferences, updatePreferences } from "@/services/authService";

const sections = [
  { label: "Profile", detail: "Your name, phone, language and time zone", href: "/settings/profile", icon: User },
  { label: "Organization", detail: "Company name, domain and billing contact", href: "/dashboard/organization", icon: Building2 },
  { label: "Team", detail: "Members and invitations", href: "/dashboard/team", icon: Users },
  { label: "Security", detail: "Password, sessions and sign-in history", href: "/dashboard/security", icon: Shield },
  { label: "Billing", detail: "Plan, usage and invoices", href: "/billing", icon: CreditCard },
  { label: "Personalization", detail: "Theme and layout", href: "/dashboard/personalization", icon: Palette },
];

const notifications = [
  { key: "email", label: "Email notifications", detail: "Campaign reports and billing alerts" },
  { key: "whatsapp", label: "WhatsApp notifications", detail: "Important alerts on WhatsApp" },
  { key: "weekly_digest", label: "Weekly digest", detail: "A summary every Monday" },
  { key: "product_updates", label: "Product updates", detail: "New features and improvements" },
];

const notConnected = ["Google Analytics", "Google Ads", "Meta Ads and Pixel", "WhatsApp Business", "Slack", "Zapier", "API keys"];

export default function SettingsPage() {
  const { data: prefs, error, loading, reload } = useApi(getPreferences);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const saved = prefs?.notification_preferences ?? {};

  const handleToggle = async (key: string, enabled: boolean) => {
    setSaving(true);
    setSaveError(null);
    try {
      await updatePreferences({ notification_preferences: { ...saved, [key]: enabled } });
      reload();
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Could not save this setting.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-8">
      <h1 className="heading-app text-foreground">Settings</h1>

      <nav aria-label="Settings" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition hover:bg-accent"
          >
            <section.icon className="h-5 w-5 shrink-0 text-primary-400" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-foreground">{section.label}</span>
              <span className="block text-xs text-muted-foreground">{section.detail}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </Link>
        ))}
      </nav>

      <section className="space-y-4 rounded-xl border border-border bg-card p-6">
        <div>
          <h2 className="heading-card text-foreground">Notifications</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your choices are saved now and apply once these notifications start going out.
          </p>
        </div>
        <ErrorNote>{saveError ?? error}</ErrorNote>
        <ul className="divide-y divide-border">
          {notifications.map((item) => (
            <li key={item.key} className="flex items-center justify-between gap-4 py-3">
              <label htmlFor={`notify-${item.key}`}>
                <span className="block text-sm font-medium text-foreground">{item.label}</span>
                <span className="block text-xs text-muted-foreground">{item.detail}</span>
              </label>
              <Switch
                id={`notify-${item.key}`}
                checked={saved[item.key] === true}
                disabled={loading || saving || !prefs}
                onCheckedChange={(enabled) => handleToggle(item.key, enabled)}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="heading-card text-foreground">Integrations</h2>
        <p className="mt-1 text-sm text-muted-foreground">These are planned and cannot be connected yet.</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {notConnected.map((name) => (
            <li key={name}><Badge variant="outline">{name}</Badge></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
