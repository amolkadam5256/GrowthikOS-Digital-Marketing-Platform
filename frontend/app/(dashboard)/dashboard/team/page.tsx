"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field, NativeSelect } from "@/components/shared/Field";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/useApi";
import {
  avatarUrl, cancelInvitation, changeMemberRole, createInvitation, getBuiltInRoles, getOrganizationAccess,
  getOrgInvitations, getOrgMembers, removeMember,
} from "@/services/authService";
import { useAuthStore, useCan, useOrgStore } from "@/store";

export default function TeamPage() {
  const orgId = useOrgStore((s) => s.currentOrg?.id);
  return orgId ? <Team key={orgId} orgId={orgId} /> : null;
}

function Team({ orgId }: { orgId: number }) {
  const canManage = useCan("team.manage");
  const canSeeLogins = useCan("audit.read");
  const me = useAuthStore((s) => s.user?.id);
  const load = useCallback(
    () => Promise.all([
      getOrgMembers(orgId), getBuiltInRoles(), getOrganizationAccess(orgId), canManage ? getOrgInvitations(orgId) : [],
    ]),
    [orgId, canManage],
  );
  const { data, error, loading, reload } = useApi(load);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async (action: () => Promise<string | void>) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      setNotice((await action()) ?? null);
    } catch (err: unknown) {
      setProblem(err instanceof Error ? err.message : "This did not work. Please try again.");
    }
    setBusy(false);
    reload();
  };

  const [members, roles, access, invitations] = data ?? [[], [], null, []];
  const seats = access?.seats;
  const taken = (seats?.used ?? 0) + (seats?.invited ?? 0);
  const full = !!seats && taken >= seats.limit;
  const assignable = roles.filter((r) => r.can_assign);
  const roleName = (slug: string) => roles.find((r) => r.slug === slug)?.name ?? slug;
  const pending = invitations.filter((i) => i.status === "pending");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="heading-app text-foreground">Team</h1>
          <p className="text-sm text-muted-foreground">Who works in this organization, and what they may do.</p>
        </div>
        {canSeeLogins && <Button asChild variant="outline"><Link href="/dashboard/security/team">Logins of the team</Link></Button>}
      </div>
      <ErrorNote>{problem ?? error}</ErrorNote>
      {notice && <p role="status" className="rounded-lg bg-primary/10 p-3 text-sm text-primary-400">{notice}</p>}

      {seats && (
        <section className="rounded-xl border border-border bg-card p-5" aria-label="Seats">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold text-foreground">{taken} of {seats.limit} seats taken</p>
            <p className="text-sm text-muted-foreground">
              {seats.plan} plan, {seats.devices_per_person} {seats.devices_per_person === 1 ? "device" : "devices"} per person
            </p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (100 * taken) / seats.limit)}%` }} />
          </div>
          {full && (
            <p className="mt-3 text-sm text-muted-foreground">
              Every seat is taken, so nobody else can join.{" "}
              <Link href="/billing" className="font-semibold text-primary-400 hover:underline">Upgrade the plan</Link>
            </p>
          )}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Members</CardTitle></CardHeader>
          <CardContent>
            {loading && <p className="text-sm text-muted-foreground">Loading...</p>}
            <ul className="divide-y divide-border">
              {members.map((member) => {
                const manageable = canManage && member.user_id !== me && assignable.some((r) => r.slug === member.role);
                const name = member.user?.name || member.user?.email || "Member";
                return (
                  <li key={member.id} className="flex flex-wrap items-center gap-3 py-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={avatarUrl(member.user)} alt="" />
                      <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground"><span translate="no">{name}</span>{member.user_id === me && " (you)"}</p>
                      <p className="truncate text-xs text-muted-foreground">{member.user?.email ?? member.user?.phone}</p>
                    </div>
                    {manageable ? (
                      <div className="flex w-full gap-2 sm:w-auto">
                        <NativeSelect
                          aria-label={`Role of ${name}`} value={member.role} disabled={busy} className="sm:w-36"
                          onChange={(e) => run(async () => {
                            await changeMemberRole(orgId, member.user_id, e.target.value);
                            return `${name} is now ${roleName(e.target.value)}.`;
                          })}
                        >
                          {assignable.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
                        </NativeSelect>
                        <Button
                          variant="ghost" disabled={busy} className="text-destructive-text"
                          onClick={() => confirm(`Remove ${name} from this organization?`) && run(() => removeMember(orgId, member.user_id))}
                        >
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <Badge variant="outline">{roleName(member.role)}</Badge>
                    )}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {canManage && (
            <Card>
              <CardHeader><CardTitle>Invite someone</CardTitle></CardHeader>
              <CardContent>
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void run(async () => {
                      const invitation = await createInvitation(orgId, email, role);
                      setEmail("");
                      return invitation.email_sent
                        ? `Invitation sent to ${invitation.email}.`
                        : "Saved, but not emailed: email is not set up on the server yet.";
                    });
                  }}
                >
                  <Field label="Email">
                    {(id) => (
                      <Input id={id} type="email" required disabled={full} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@company.com" />
                    )}
                  </Field>
                  <Field label="Role" hint={roles.find((r) => r.slug === role)?.description}>
                    {(id) => (
                      <NativeSelect id={id} value={role} disabled={full} onChange={(e) => setRole(e.target.value)}>
                        {assignable.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
                      </NativeSelect>
                    )}
                  </Field>
                  <Button type="submit" disabled={busy || full} className="w-full">Send invitation</Button>
                </form>
              </CardContent>
            </Card>
          )}
          {pending.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Open invitations</CardTitle></CardHeader>
              <CardContent>
                <ul className="divide-y divide-border">
                  {pending.map((invitation) => (
                    <li key={invitation.id} className="flex items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm text-foreground">{invitation.email}</p>
                        <p className="text-xs text-muted-foreground">
                          {roleName(invitation.role)}, until {new Date(invitation.expires_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" disabled={busy} onClick={() => run(() => cancelInvitation(orgId, invitation.id))}>
                        Cancel
                      </Button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
