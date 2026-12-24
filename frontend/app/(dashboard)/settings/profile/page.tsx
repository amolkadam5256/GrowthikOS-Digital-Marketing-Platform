"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store";
import { updateProfile, getPreferences, updatePreferences, type User, type Preferences } from "@/services/authService";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [form, setForm] = useState(() => ({
    name: user?.name || "", job_title: user?.job_title || "", department: user?.department || "",
    bio: user?.bio || "", phone: user?.phone || "", language: user?.language || "en", timezone: user?.timezone || "UTC",
  }));
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getPreferences().then(setPrefs).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile(form);
      setUser(updated);
      setMessage("Profile updated successfully");
      setTimeout(() => setMessage(""), 3000);
    } catch {
      setMessage("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePrefChange = async (key: string, value: unknown) => {
    try {
      const updated = await updatePreferences({ [key]: value });
      setPrefs(updated);
    } catch { /* ignore */ }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="heading-app text-foreground">Profile Settings</h1>
        <p className="text-sm text-foreground/50">Manage your personal information and preferences</p>
      </div>

      {message && (
        <div className={`rounded-lg p-3 text-sm ${message.includes("success") ? "bg-primary/10 text-primary-400" : "bg-destructive/10 text-destructive-text"}`}>
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Info */}
        <Card>
          <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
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
              <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary-600 text-white">
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Account Info (read-only) */}
        <Card>
          <CardHeader><CardTitle>Account Information</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <InfoRow label="Email" value={user?.email || ""} badge={user?.email_verified ? "Verified" : "Unverified"} />
            <InfoRow label="Account Type" value={user?.account_type || "personal"} />
            <InfoRow label="Status" value={user?.status || "active"} />
            <InfoRow label="Member Since" value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : ""} />
            <InfoRow label="Last Login" value={user?.last_login ? new Date(user.last_login).toLocaleString() : "Never"} />
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card>
          <CardHeader><CardTitle>Preferences</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Language</label>
              <select
                className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                value={prefs?.language || form.language}
                onChange={(e) => handlePrefChange("language", e.target.value)}
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="ta">Tamil</option>
                <option value="te">Telugu</option>
                <option value="mr">Marathi</option>
                <option value="gu">Gujarati</option>
                <option value="kn">Kannada</option>
                <option value="ml">Malayalam</option>
                <option value="pa">Punjabi</option>
                <option value="bn">Bengali</option>
                <option value="or">Odia</option>
                <option value="ur">Urdu</option>
                <option value="as">Assamese</option>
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
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background transition ${prefs?.keyboard_shortcuts !== false ? "left-5.5" : "left-0.5"}`} />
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
