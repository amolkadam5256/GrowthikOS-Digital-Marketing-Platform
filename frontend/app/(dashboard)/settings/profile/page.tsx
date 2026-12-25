"use client";

import React, { useEffect, useState } from "react";
import { BrandIcon } from "@/components/shared/BrandIcon";
import { LanguageOptions } from "@/components/shared/LanguageOptions";
import { changeLanguage } from "@/i18n/client";
import { defaultLocale, fullLocales, type Locale } from "@/i18n/config";
import Link from "next/link";
import { CompanyForm } from "@/components/dashboard/CompanyForm";
import { ProfileReminder } from "@/components/dashboard/ProfileReminder";
import { readSocialResult } from "@/components/auth/SocialButtons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useApi } from "@/hooks/useApi";
import { useAuthStore, useOrgStore } from "@/store";
import {
  avatarUrl, getPreferences, getSocialAccounts, getSocialProviders, linkSocialAccount, resendVerification,
  unlinkSocialAccount, updatePreferences, updateProfile, uploadAvatar, type Preferences,
} from "@/services/authService";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const org = useOrgStore((s) => s.currentOrg);
  const [version, setVersion] = useState(0); // Reloads the reminder after a change.
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState(() => ({
    email: user?.email || "", birth_year: user?.birth_year?.toString() || "",
    name: user?.name || "", job_title: user?.job_title || "", department: user?.department || "",
    bio: user?.bio || "", phone: user?.phone || "", language: user?.language || "en", timezone: user?.timezone || "UTC",
  }));
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getPreferences().then(setPrefs).catch(() => {});
    const result = readSocialResult(window.location.hash);
    if (!result) return;
    window.history.replaceState(null, "", window.location.pathname);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    setFailed(result.code !== "connected");
    setMessage(result.text);
  }, []);

  const run = async (action: () => Promise<string>) => {
    setSaving(true);
    try {
      setMessage(await action());
      setFailed(false);
      setVersion((v) => v + 1);
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : "This did not work. Please try again.");
      setFailed(true);
    }
    setSaving(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const { email, birth_year, ...rest } = form;
    void run(async () => {
      setUser(await updateProfile({
        ...rest, phone: rest.phone || null, birth_year: birth_year ? Number(birth_year) : null,
        ...(!user?.email && email ? { email } : {}),
      }));
      return "Profile saved.";
    });
  };

  const handlePhoto = (file?: File) => {
    if (file) void run(async () => { setUser(await uploadAvatar(file)); return "Photo saved."; });
  };

  const handlePrefChange = async (key: string, value: unknown) => {
    try {
      const updated = await updatePreferences({ [key]: value });
      setPrefs(updated);
    } catch { /* ignore */ }
  };

  const language = fullLocales.find((code) => code === (prefs?.language || form.language)) ?? defaultLocale;
  const chooseLanguage = async (code: Locale) => {
    await handlePrefChange("language", code);
    changeLanguage(code);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Profile Settings</h1>
        <p className="text-sm text-foreground/50">Manage your personal information and preferences</p>
      </div>

      {message && (
        <div className={`rounded-lg p-3 text-sm ${!failed ? "bg-primary/10 text-primary-400" : "bg-destructive/10 text-destructive-text"}`}>
          {message}
        </div>
      )}

      <ProfileReminder key={version} showBalance />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Info */}
        <Card>
          <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
          <CardContent>
            <div className="mb-6 flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={avatarUrl(user)} alt="Your photo" />
                <AvatarFallback>{(user?.name || "?").charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <label className="cursor-pointer text-sm font-semibold text-primary-400 focus-within:underline hover:underline">
                {user?.avatar_url ? "Change photo" : "Add a photo"}
                <input
                  type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={saving}
                  onChange={(e) => handlePhoto(e.target.files?.[0])}
                />
              </label>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              {!user?.email && (
                <div>
                  <label htmlFor="profile-email" className="block text-sm font-medium text-foreground mb-1">Email</label>
                  <Input id="profile-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
                </div>
              )}
              <div>
                <label htmlFor="birth-year" className="block text-sm font-medium text-foreground mb-1">Year of birth (optional)</label>
                <Input id="birth-year" type="number" min={1920} max={2015} value={form.birth_year} onChange={(e) => setForm({ ...form, birth_year: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Full Name</label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Job Title</label>
                <Input value={form.job_title} onChange={(e) => setForm({ ...form, job_title: e.target.value })} placeholder="e.g. Marketing Manager" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Department</label>
                <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. Marketing" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Phone</label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Bio</label>
                <textarea
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Tell us about yourself"
                />
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save profile"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Account Info (read-only) */}
        <Card>
          <CardHeader><CardTitle>Account Information</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {user?.email ? (
              <>
                <InfoRow label="Email" value={user.email} badge={user.email_verified ? "Verified" : "Unverified"} />
                {!user.email_verified && (
                  <Button variant="outline" size="sm" disabled={saving} onClick={() => run(async () => { await resendVerification(user.email!); return "We sent you a confirmation email."; })}>
                    Send confirmation email
                  </Button>
                )}
              </>
            ) : null}
            <InfoRow label="Account Type" value={user?.account_type || "personal"} />
            <InfoRow label="Status" value={user?.status || "active"} />
            <InfoRow label="Member Since" value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : ""} />
            <InfoRow label="Last Login" value={user?.last_login ? new Date(user.last_login).toLocaleString() : "Never"} />
          </CardContent>
        </Card>

        {org && (
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>About {org.name}</CardTitle></CardHeader>
            <CardContent><CompanyForm key={org.id} org={org} onSaved={() => setVersion((v) => v + 1)} /></CardContent>
          </Card>
        )}

        <ConnectedAccounts run={run} busy={saving} />

        {/* Preferences */}
        <Card>
          <CardHeader><CardTitle>Preferences</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Language</label>
              <select
                className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                value={language}
                onChange={(e) => chooseLanguage(e.target.value as Locale)}
              >
                <LanguageOptions />
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Timezone</label>
              <select
                className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                value={prefs?.timezone || form.timezone}
                onChange={(e) => handlePrefChange("timezone", e.target.value)}
              >
                <option value="UTC">UTC</option>
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="America/New_York">America/New York (EST)</option>
                <option value="America/Los_Angeles">America/Los Angeles (PST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
                <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Keyboard Shortcuts</span>
              <button
                type="button"
                onClick={() => handlePrefChange("keyboard_shortcuts", !(prefs?.keyboard_shortcuts ?? true))}
                className={`relative h-6 w-11 rounded-full transition ${prefs?.keyboard_shortcuts !== false ? "bg-primary" : "bg-muted"}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background transition ${prefs?.keyboard_shortcuts !== false ? "start-5.5" : "start-0.5"}`} />
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Security Quick Actions */}
        <Card>
          <CardHeader><CardTitle>Security</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Link href="/dashboard/security" className="flex items-center justify-between rounded-lg border border-border p-3 text-sm hover:bg-accent">
              <span>Password & Authentication</span>
              <span className="text-foreground/40">→</span>
            </Link>
            <Link href="/dashboard/security" className="flex items-center justify-between rounded-lg border border-border p-3 text-sm hover:bg-accent">
              <span>Active Sessions</span>
              <span className="text-foreground/40">→</span>
            </Link>
            <Link href="/dashboard/audit-logs" className="flex items-center justify-between rounded-lg border border-border p-3 text-sm hover:bg-accent">
              <span>Audit Logs</span>
              <span className="text-foreground/40">→</span>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ConnectedAccounts({ run, busy }: { run: (action: () => Promise<string>) => Promise<void>; busy: boolean }) {
  const { data: providers } = useApi(getSocialProviders);
  const { data: accounts, reload } = useApi(getSocialAccounts);
  if (!providers?.length) return null;
  return (
    <Card>
      <CardHeader><CardTitle>Sign in with</CardTitle></CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {providers.map((provider) => {
            const account = accounts?.find((a) => a.provider === provider.slug);
            return (
              <li key={provider.slug} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="flex min-w-0 items-center gap-3 text-foreground"><span role="img" aria-label={provider.name} title={provider.name}><BrandIcon name={provider.slug} /></span>{account?.email && <span className="truncate" translate="no">{account.email}</span>}</span>
                <Button
                  variant="outline" size="sm" disabled={busy || !accounts}
                  aria-label={account ? `Disconnect ${provider.name}` : `Connect ${provider.name}`}
                  onClick={() => run(async () => {
                    if (!account) { await linkSocialAccount(provider.slug); return "Opening..."; }
                    await unlinkSocialAccount(provider.slug);
                    reload();
                    return `${provider.name} is disconnected.`;
                  })}
                >
                  {account ? "Disconnect" : "Connect"}
                </Button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value, badge }: { label: string; value: string; badge?: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border">
      <span className="text-sm text-foreground/50">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-foreground">{value}</span>
        {badge && (
          <span className={`rounded-full px-2 py-0.5 text-xs ${badge === "Verified" ? "bg-primary/10 text-primary-400" : "bg-muted text-muted-foreground"}`}>
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
