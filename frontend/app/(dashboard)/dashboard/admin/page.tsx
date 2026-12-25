"use client";

import { useCallback, useState } from "react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field } from "@/components/shared/Field";
import { EmailPanel } from "@/components/admin/EmailPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApi } from "@/hooks/useApi";
import { adminService, type Page } from "@/services/adminService";
import { useAccessStore } from "@/store";

export default function AdminPage() {
  const { platform, isSuperAdmin } = useAccessStore();
  const can = (permission: string) => platform.includes(permission);
  const tabs = [
    { value: "customers", label: "Customers", show: can("users.read"), body: <Customers canManage={can("users.manage")} /> },
    { value: "organizations", label: "Organizations", show: can("organizations.read"), body: <Organizations canManage={can("organizations.manage")} /> },
    { value: "staff", label: "Sub-admins", show: isSuperAdmin, body: <StaffList /> },
    { value: "email", label: "Email", show: isSuperAdmin, body: <EmailPanel /> },
  ].filter((tab) => tab.show);

  if (!tabs.length) return <p className="text-sm text-muted-foreground">This area is only for Growthik staff.</p>;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Growthik admin</h1>
        <p className="text-sm text-muted-foreground">All customers on the platform. Every change here is written to the activity log.</p>
      </div>
      {can("organizations.read") && <Overview />}
      <Tabs defaultValue={tabs[0].value}>
        <TabsList>{tabs.map((tab) => <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>)}</TabsList>
        {tabs.map((tab) => <TabsContent key={tab.value} value={tab.value} className="mt-4">{tab.body}</TabsContent>)}
      </Tabs>
    </div>
  );
}

function Overview() {
  const { data, error } = useApi(adminService.overview);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  const facts: [string, number | undefined][] = [
    ["Customers", data?.users], ["Organizations", data?.organizations],
    ["Signed in now", data?.signed_in_now], ["Suspended", data?.suspended_users],
  ];
  return (
    <section className="space-y-3">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-2xl font-bold text-foreground">{value ?? "-"}</dd>
          </div>
        ))}
      </dl>
      {!!data?.plans.length && (
        <p className="text-sm text-muted-foreground">
          Plans in use: {data.plans.map((plan) => `${plan.name} ${plan.organizations}`).join(", ")}
        </p>
      )}
    </section>
  );
}

type Row = { id: number; status: string };

/** Searchable list with a suspend button, shared by customers and organizations. */
function Directory<T extends Row>({ load, title, details, badges, locked, onStatus }: {
  load: (q: string, offset: number) => Promise<Page<T>>;
  title: (row: T) => string;
  details: (row: T) => string;
  badges: (row: T) => string[];
  locked: (row: T) => boolean;
  onStatus?: (id: number, status: string) => Promise<unknown>;
}) {
  const [text, setText] = useState("");
  const [search, setSearch] = useState({ q: "", offset: 0 });
  const fetchPage = useCallback(() => load(search.q, search.offset), [load, search]);
  const { data, error, loading, reload } = useApi(fetchPage);
  const [problem, setProblem] = useState<string | null>(null);

  const toggle = async (row: T) => {
    const next = row.status === "suspended" ? "active" : "suspended";
    if (next === "suspended" && !confirm(`Suspend ${title(row)}? They lose access at once.`)) return;
    setProblem(null);
    try {
      await onStatus?.(row.id, next);
      reload();
    } catch (err: unknown) {
      setProblem(err instanceof Error ? err.message : "This did not work.");
    }
  };

  return (
    <div className="space-y-4">
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setSearch({ q: text.trim(), offset: 0 }); }}>
        <Input aria-label="Search" placeholder="Search by name, email or number" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit">Search</Button>
      </form>
      <ErrorNote>{problem ?? error}</ErrorNote>
      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {data?.items.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1 basis-52">
              <p className="truncate text-sm font-medium text-foreground" translate="no">{title(row)}</p>
              <p className="truncate text-xs text-muted-foreground">{details(row)}</p>
            </div>
            {badges(row).map((badge) => <Badge key={badge} variant="outline">{badge}</Badge>)}
            {onStatus && !locked(row) && (
              <Button variant="outline" size="sm" onClick={() => toggle(row)}>
                {row.status === "suspended" ? "Let back in" : "Suspend"}
              </Button>
            )}
          </li>
        ))}
        {!data?.items.length && <li className="p-4 text-sm text-muted-foreground">{loading ? "Loading..." : "Nothing found."}</li>}
      </ul>
      {data && data.total > 25 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{search.offset + 1} to {Math.min(search.offset + 25, data.total)} of {data.total}</span>
          <span className="flex gap-2">
            <Button variant="outline" size="sm" disabled={!search.offset} onClick={() => setSearch({ ...search, offset: search.offset - 25 })}>Back</Button>
            <Button variant="outline" size="sm" disabled={search.offset + 25 >= data.total} onClick={() => setSearch({ ...search, offset: search.offset + 25 })}>Next</Button>
          </span>
        </div>
      )}
    </div>
  );
}

const day = (value: string | null) => (value ? new Date(value).toLocaleDateString() : "never");

function Customers({ canManage }: { canManage: boolean }) {
  return (
    <Directory
      load={adminService.users}
      title={(user) => user.name || user.email || user.phone || `User ${user.id}`}
      details={(user) => [user.email, user.phone, `last sign-in ${day(user.last_login)}`].filter(Boolean).join(" · ")}
      badges={(user) => [user.is_superuser ? "Super admin" : "", user.status !== "active" ? user.status : ""].filter(Boolean)}
      locked={(user) => user.is_superuser}
      onStatus={canManage ? adminService.setUserStatus : undefined}
    />
  );
}

function Organizations({ canManage }: { canManage: boolean }) {
  return (
    <Directory
      load={adminService.organizations}
      title={(org) => org.name}
      details={(org) => `${org.people} of ${org.seats} seats, since ${day(org.created_at)}`}
      badges={(org) => [org.plan, ...(org.status !== "active" ? [org.status] : [])]}
      locked={(org) => org.status === "deleted"}
      onStatus={canManage ? adminService.setOrganizationStatus : undefined}
    />
  );
}

function StaffList() {
  const { data: staff, error, reload } = useApi(adminService.staff);
  const { data: rights } = useApi(adminService.staffPermissions);
  const [email, setEmail] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async (action: () => Promise<unknown>) => {
    setProblem(null);
    try {
      await action();
      reload();
    } catch (err: unknown) {
      setProblem(err instanceof Error ? err.message : "This did not work.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ul className="divide-y divide-border self-start rounded-xl border border-border bg-card">
        {staff?.map((person) => (
          <li key={person.user_id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1 basis-52">
              <p className="truncate text-sm font-medium text-foreground" translate="no">{person.name || person.email}</p>
              <p className="text-xs text-muted-foreground">
                {person.is_superuser ? "Super admin: everything" : person.permissions.join(", ")}
              </p>
            </div>
            {!person.is_superuser && (
              <>
                <Button variant="outline" size="sm" onClick={() => { setEmail(person.email ?? ""); setChosen(person.permissions); }}>Change</Button>
                <Button
                  variant="ghost" size="sm" className="text-destructive-text"
                  onClick={() => confirm(`Take the admin rights of ${person.name || person.email} away?`) && run(() => adminService.removeStaff(person.user_id))}
                >
                  Remove
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
      <form
        className="space-y-4 self-start rounded-xl border border-border bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          void run(async () => {
            await adminService.saveStaff(email, chosen);
            setEmail("");
            setChosen([]);
          });
        }}
      >
        <h2 className="heading-card text-foreground">Add or change a sub-admin</h2>
        <ErrorNote>{problem ?? error}</ErrorNote>
        <Field label="Email of an existing account">
          {(id) => <Input id={id} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium text-foreground">What may this person do?</legend>
          {rights?.map((right) => (
            <label key={right.slug} className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox" className="h-4 w-4 accent-primary" checked={chosen.includes(right.slug)}
                onChange={(e) => setChosen(e.target.checked ? [...chosen, right.slug] : chosen.filter((slug) => slug !== right.slug))}
              />
              {right.description}
            </label>
          ))}
        </fieldset>
        <Button type="submit" disabled={!chosen.length}>Save</Button>
      </form>
    </div>
  );
}
