"use client";

import { useCallback, useState } from "react";
import { PlaceText } from "@/components/security/PlaceText";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/useApi";
import { getBuiltInRoles, getTeamLogins, signOutMember, type TeamLogin } from "@/services/authService";
import { useOrgStore } from "@/store";

const filters: { label: string; keep: (row: TeamLogin) => boolean }[] = [
  { label: "Everyone", keep: () => true },
  { label: "Active now", keep: (row) => row.active_sessions > 0 },
  { label: "New device or state", keep: (row) => row.new_device || row.new_place },
  { label: "Wrong tries", keep: (row) => row.wrong_tries > 0 },
  { label: "Without two-step sign-in", keep: (row) => !row.two_step },
];

export default function TeamLoginsPage() {
  const orgId = useOrgStore((s) => s.currentOrg?.id);
  return orgId ? <TeamLogins key={orgId} orgId={orgId} /> : null;
}

function TeamLogins({ orgId }: { orgId: number }) {
  const load = useCallback(() => Promise.all([getTeamLogins(orgId), getBuiltInRoles()]), [orgId]);
  const { data, error, loading, reload } = useApi(load);
  const [filter, setFilter] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const [rows, roles] = data ?? [[], []];
  const shown = rows.filter(filters[filter].keep);

  const signOut = async (row: TeamLogin, name: string) => {
    if (!confirm(`Sign out ${name} on every device?`)) return;
    setProblem(null);
    await signOutMember(orgId, row.user_id).catch((err: unknown) =>
      setProblem(err instanceof Error ? err.message : "This did not work. Please try again."));
    reload();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Logins of the team</h1>
        <p className="text-sm text-muted-foreground">Who is signed in, on how many devices, and from where</p>
      </div>
      <ErrorNote>{problem ?? error}</ErrorNote>

      <div role="group" aria-label="Filter" className="flex flex-wrap gap-2">
        {filters.map(({ label, keep }, i) => (
          <Button key={label} size="sm" variant={i === filter ? "default" : "outline"} aria-pressed={i === filter} onClick={() => setFilter(i)}>
            <span>{label}</span> <span translate="no">{rows.filter(keep).length}</span>
          </Button>
        ))}
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {data && shown.length === 0 && <p className="text-sm text-muted-foreground">Nobody here.</p>}
      <ul className="space-y-3">
        {shown.map((row) => {
          const name = row.name || row.email || "Member";
          return (
            <li key={row.user_id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                    <span translate="no">{name}</span>
                    <Badge variant="outline">{roles.find((r) => r.slug === row.role)?.name ?? row.role}</Badge>
                    {row.active_sessions > 0 && <Badge>Active now</Badge>}
                    {row.new_device && <Badge variant="outline">New device</Badge>}
                    {row.new_place && <Badge variant="outline">New state</Badge>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground" translate="no">{row.email}</p>
                </div>
                {row.can_sign_out && row.active_sessions > 0 && (
                  <Button variant="ghost" size="sm" className="text-destructive-text" onClick={() => signOut(row, name)}>Sign out everywhere</Button>
                )}
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm lg:grid-cols-[1fr_1fr_2fr_1fr_1fr]">
                <Fact label="Devices"><span translate="no">{row.active_sessions} / {row.devices_allowed}</span></Fact>
                <Fact label="Last active"><span translate="no">{row.last_active ? new Date(row.last_active).toLocaleString() : "–"}</span></Fact>
                <Fact label="Last sign-in" wide>
                  {row.device && <span translate="no" className="block">{row.device}</span>}
                  <span className="text-xs text-muted-foreground"><PlaceText login={row} /></span>
                </Fact>
                <Fact label="Wrong tries in 7 days"><span translate="no">{row.wrong_tries}</span></Fact>
                <Fact label="Two-step sign-in"><span>{row.two_step ? "On" : "Off"}</span></Fact>
              </dl>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">
        A place is only the nearest town. A guess from the internet connection can be wrong, above all on mobile data.
      </p>
    </div>
  );
}

function Fact({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "col-span-2 min-w-0 lg:col-span-1" : "min-w-0"}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-foreground">{children}</dd>
    </div>
  );
}
