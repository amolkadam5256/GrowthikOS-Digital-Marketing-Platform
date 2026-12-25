"use client";

import React, { useEffect, useState } from "react";
import { Building2, KeyRound, Link2, Lock, ScrollText, ShieldCheck, Smartphone, UserRound, Users, type LucideIcon } from "lucide-react";
import { getAuditLogs, type AuditLog } from "@/services/authService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const icons: Record<string, LucideIcon> = {
  auth: KeyRound, profile: UserRound, org: Building2, team: Users, role: ShieldCheck, session: Smartphone, mfa: Lock, social: Link2,
};

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");

  useEffect(() => {
    getAuditLogs({ action: actionFilter || undefined, limit: 100 })
      .then(setLogs)
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, [actionFilter]);

  const filtered = filter
    ? logs.filter((l) =>
        l.action.toLowerCase().includes(filter.toLowerCase()) ||
        l.description?.toLowerCase().includes(filter.toLowerCase()) ||
        l.ip_address?.includes(filter)
      )
    : logs;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Audit Logs</h1>
        <p className="text-sm text-muted-foreground">Complete history of all account and organization actions</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
        <Input
          placeholder="Search logs..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-sm"
        />
        <select
          aria-label="All Actions"
          className="rounded-lg border border-border px-3 py-2 text-sm"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
        >
          <option value="">All Actions</option>
          <option value="auth">Authentication</option>
          <option value="profile">Profile</option>
          <option value="org">Organization</option>
          <option value="team">Team</option>
          <option value="role">Roles</option>
          <option value="session">Sessions</option>
        </select>
      </div>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-12 rounded-lg bg-muted animate-pulse" />)}</div>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No audit logs found</p>
          ) : (
            <div className="space-y-1">
              {filtered.map((log) => {
                const Icon = icons[log.action.split(".")[0]] ?? ScrollText;
                return (
                <div key={log.id} className="flex items-center gap-3 rounded-lg p-3 hover:bg-accent transition">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-400"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{log.description || log.action.replace(/[._]/g, " ")}</span>
                      {log.resource_type && (
                        <span className="rounded-lg bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{log.resource_type}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <p className="text-xs text-muted-foreground">{new Date(log.created_at).toLocaleDateString()}</p>
                    <p className="text-xs text-muted-foreground">{new Date(log.created_at).toLocaleTimeString()}</p>
                    {log.ip_address && (
                      <p className="text-xs text-muted-foreground">{log.ip_address}</p>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
