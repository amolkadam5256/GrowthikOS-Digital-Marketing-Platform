"use client";

import React, { useEffect, useState } from "react";
import { useOrgStore } from "@/store";
import { getOrgMembers, createInvitation, getOrgInvitations, removeMember, type OrganizationMember, type Invitation } from "@/services/authService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function TeamPage() {
  const currentOrg = useOrgStore((s) => s.currentOrg);
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [inviteMsg, setInviteMsg] = useState("");
  const [inviting, setInviting] = useState(false);

  const orgId = currentOrg?.id;

  useEffect(() => {
    if (!orgId) return;
    Promise.all([getOrgMembers(orgId).catch(() => []), getOrgInvitations(orgId).catch(() => [])])
      .then(([m, i]) => { setMembers(m); setInvitations(i); setLoading(false); });
  }, [orgId]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId || !inviteEmail) return;
    setInviting(true);
    try {
      const inv = await createInvitation(orgId, inviteEmail, inviteRole);
      setInvitations((prev) => [inv, ...prev]);
      setInviteEmail("");
      setInviteMsg("Invitation sent!");
      setTimeout(() => setInviteMsg(""), 3000);
    } catch { setInviteMsg("Failed to send invitation"); }
    finally { setInviting(false); }
  };

  const handleRemove = async (userId: number) => {
    if (!orgId) return;
    if (!confirm("Remove this member?")) return;
    await removeMember(orgId, userId);
    setMembers((prev) => prev.filter((m) => m.user_id !== userId));
  };

  const pending = invitations.filter((i) => i.status === "pending");
  const roleColors: Record<string, string> = {
    owner: "bg-primary/10 text-primary-400",
    admin: "bg-muted text-muted-foreground",
    member: "bg-muted text-foreground/60",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Team Management</h1>
        <p className="text-sm text-foreground/50">Manage your organization&apos;s team members and invitations</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Members List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Members ({members.length})</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />)}</div>
              ) : (
                <div className="space-y-2">
                  {members.map((member) => (
                    <div key={member.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary-400">
                          {(member.user?.name || "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{member.user?.name || "Unknown"}</p>
                          <p className="text-xs text-foreground/50">{member.user?.email || ""}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${roleColors[member.role] || roleColors.member}`}>
                          {member.role}
                        </span>
                        {member.role !== "owner" && (
                          <Button variant="ghost" size="sm" onClick={() => handleRemove(member.user_id)} className="text-destructive-text hover:text-destructive-text h-8">
                            Remove
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Invite Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Invite Member</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleInvite} className="space-y-4">
                {inviteMsg && (
                  <div className={`rounded-lg p-2 text-xs ${inviteMsg.includes("sent") ? "bg-primary/10 text-primary-400" : "bg-destructive/10 text-destructive-text"}`}>
                    {inviteMsg}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Email</label>
                  <Input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colleague@company.com" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Role</label>
                  <select
                    className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </div>
                <Button type="submit" disabled={inviting} className="w-full bg-primary hover:bg-primary-600 text-white">
                  {inviting ? "Sending..." : "Send Invitation"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Pending Invitations */}
          <Card>
            <CardHeader><CardTitle>Pending Invitations ({pending.length})</CardTitle></CardHeader>
            <CardContent>
              {pending.length === 0 ? (
                <p className="text-sm text-foreground/50">No pending invitations</p>
              ) : (
                <div className="space-y-2">
                  {pending.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div>
                        <p className="text-sm text-foreground">{inv.email}</p>
                        <p className="text-xs text-foreground/50">{inv.role} · Expires {new Date(inv.expires_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
