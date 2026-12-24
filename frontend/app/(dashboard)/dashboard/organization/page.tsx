"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAccessStore, useOrgStore } from "@/store";
import { CompanyForm } from "@/components/dashboard/CompanyForm";
import { updateOrganization } from "@/services/authService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function OrgSettingsPage() {
  // The form starts from the saved values, so it needs a fresh start once they arrive.
  const orgId = useOrgStore((state) => state.currentOrg?.id);
  return <OrgSettings key={orgId} />;
}

function OrgSettings() {
  const { currentOrg, setCurrentOrg } = useOrgStore();
  const [form, setForm] = useState(() => ({
    name: currentOrg?.name || "", logo_url: currentOrg?.logo_url || "",
    domain: currentOrg?.domain || "", locale: currentOrg?.locale || "en",
    timezone: currentOrg?.timezone || "UTC", billing_email: currentOrg?.billing_email || "",
  }));
  const seats = useAccessStore((state) => state.access?.seats);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrg) return;
    setSaving(true);
    try {
      const updated = await updateOrganization(currentOrg.id, { ...form, billing_email: form.billing_email || null });
      setCurrentOrg(updated);
      setMsg("Settings saved");
      setTimeout(() => setMsg(""), 3000);
    } catch (err: unknown) { setMsg(err instanceof Error ? err.message : "Could not save."); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Organization Settings</h1>
        <p className="text-sm text-foreground/50">Manage your organization&apos;s profile and settings</p>
      </div>

      {msg && (
        <div className={`rounded-lg p-3 text-sm ${msg.includes("saved") ? "bg-primary/10 text-primary-400" : "bg-destructive/10 text-destructive-text"}`}>{msg}</div>
      )}

      {currentOrg && (
        <Card>
          <CardHeader><CardTitle>About the company</CardTitle></CardHeader>
          <CardContent><CompanyForm org={currentOrg} /></CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>General</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Organization Name</label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Logo URL</label>
                <Input value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="https://..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Domain</label>
                <Input value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} placeholder="company.com" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Locale</label>
                  <select className="w-full rounded-lg border border-border px-3 py-2 text-sm" value={form.locale} onChange={(e) => setForm({ ...form, locale: e.target.value })}>
                    <option value="en">English</option><option value="hi">Hindi</option><option value="ta">Tamil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Timezone</label>
                  <select className="w-full rounded-lg border border-border px-3 py-2 text-sm" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })}>
                    <option value="UTC">UTC</option><option value="Asia/Kolkata">IST</option><option value="America/New_York">EST</option>
                  </select>
                </div>
              </div>
              <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary-600 text-white">
                {saving ? "Saving..." : "Save Settings"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Billing Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Billing Email</label>
              <Input value={form.billing_email} onChange={(e) => setForm({ ...form, billing_email: e.target.value })} placeholder="billing@company.com" />
            </div>
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm font-medium text-foreground">Current Plan</p>
              <Link href="/billing" className="mt-1 inline-block text-sm font-semibold text-primary-400 hover:underline">See plan and billing</Link>
              <p className="text-xs text-foreground/50 mt-1">{seats ? `${seats.plan}: ${seats.used} of ${seats.limit} seats used` : ""}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
