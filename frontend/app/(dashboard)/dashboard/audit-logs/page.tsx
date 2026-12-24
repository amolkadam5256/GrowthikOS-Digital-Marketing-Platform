"use client";

import React, { useEffect, useState } from "react";
import { getAuditLogs, type AuditLog } from "@/services/authService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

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

  const actionIcons: Record<string, string> = {
    "auth.login": "🔑",
    "auth.logout": "🚪",
    "auth.signup": "📝",
    "auth.change_password": "🔒",
    "auth.reset_password": "🔑",
    "profile.updated": "👤",
    "org.created": "🏢",
    "org.updated": "🏢",
    "team.invited": "📧",
    "team.member_removed": "👋",
    "role.created": "🛡️",
    "role.assigned": "🛡️",
    "session.revoked": "📱",
    "mfa.disabled": "🔐",
    "social.linked": "🔗",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Audit Logs</h1>
        <p className="text-sm text-foreground/50">Complete history of all account and organization actions</p>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Input
          placeholder="Search logs..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-sm"
        />
        <select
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
            <p className="text-sm text-foreground/50 text-center py-8">No audit logs found</p>
          ) : (
            <div className="space-y-1">
              {filtered.map((log) => (
                <div key={log.id} className="flex items-center gap-3 rounded-lg p-3 hover:bg-accent transition">
                  <span className="text-lg">{actionIcons[log.action] || "📋"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{log.action.replace(/\./g, " → ")}</span>
                      {log.resource_type && (
                        <span className="rounded-lg bg-muted px-1.5 py-0.5 text-xs text-foreground/40">{log.resource_type}</span>
                      )}
                    </div>
                    {log.description && (
                      <p className="text-xs text-foreground/50 truncate">{log.description}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-foreground/40">{new Date(log.created_at).toLocaleDateString()}</p>
                    <p className="text-xs text-foreground/30">{new Date(log.created_at).toLocaleTimeString()}</p>
                    {log.ip_address && (
                      <p className="text-xs text-foreground/20">{log.ip_address}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
