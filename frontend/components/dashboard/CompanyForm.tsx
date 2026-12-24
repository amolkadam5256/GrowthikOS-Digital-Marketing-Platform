"use client";

import { useState } from "react";
import { Field, NativeSelect } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateOrganization, type Organization } from "@/services/authService";
import { useCan, useOrgStore } from "@/store";

// The same choices are checked in backend/app/modules/identity/schemas.py (OrganizationUpdate).
const TEAM = ["1", "2-10", "11-50", "51-200", "200+"];
const BUDGET = ["Under ₹25,000", "₹25,000 - ₹1 lakh", "₹1 - 5 lakh", "₹5 - 25 lakh", "Above ₹25 lakh"];
const REVENUE = ["Under ₹10 lakh", "₹10 lakh - ₹1 crore", "₹1 - 10 crore", "₹10 - 100 crore", "Above ₹100 crore"];

/** Facts about the company. Only people who may manage the organization can change them. */
export function CompanyForm({ org, onSaved }: { org: Organization; onSaved?: () => void }) {
  const canManage = useCan("organization.manage");
  const setCurrentOrg = useOrgStore((state) => state.setCurrentOrg);
  const [form, setForm] = useState({
    industry: org.industry ?? "", website: org.website ?? "", team_size: org.team_size ?? "",
    account_handlers: org.account_handlers?.toString() ?? "", marketing_budget: org.marketing_budget ?? "",
    annual_revenue: org.annual_revenue ?? "",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const pick = (key: "team_size" | "marketing_budget" | "annual_revenue", label: string, options: string[], hint?: string) => (
    <Field label={label} hint={hint}>
      {(id) => (
        <NativeSelect id={id} value={form[key]} onChange={set(key)}>
          <option value="">Choose</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </NativeSelect>
      )}
    </Field>
  );

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      setCurrentOrg(await updateOrganization(org.id, {
        industry: form.industry || null, website: form.website || null, team_size: form.team_size || null,
        account_handlers: form.account_handlers ? Number(form.account_handlers) : null,
        marketing_budget: form.marketing_budget || null, annual_revenue: form.annual_revenue || null,
      }));
      setMessage("Company details saved.");
      onSaved?.();
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : "Could not save.");
    }
    setSaving(false);
  };

  if (!canManage) {
    return <p className="text-sm text-muted-foreground">The owner or an admin fills in the company details.</p>;
  }
  return (
    <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
      <Field label="Industry">{(id) => <Input id={id} maxLength={100} value={form.industry} onChange={set("industry")} placeholder="Real estate" />}</Field>
      <Field label="Website">{(id) => <Input id={id} maxLength={255} value={form.website} onChange={set("website")} placeholder="example.com" />}</Field>
      {pick("team_size", "Team size", TEAM)}
      <Field label="People who will use GrowthikOS">
        {(id) => <Input id={id} type="number" min={1} max={10000} value={form.account_handlers} onChange={set("account_handlers")} />}
      </Field>
      {pick("marketing_budget", "Monthly marketing budget", BUDGET)}
      {pick("annual_revenue", "Yearly revenue", REVENUE, "Optional. Not needed for the credits.")}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save company details"}</Button>
        {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
      </div>
    </form>
  );
}
