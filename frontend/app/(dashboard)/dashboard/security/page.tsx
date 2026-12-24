"use client";

import React, { useEffect, useState } from "react";
import { getSecurityDashboard, getSessions, revokeSession, revokeOtherSessions, changePassword, type SecurityDashboard, type Session } from "@/services/authService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store";

export default function SecurityPage() {
  const [dashboard, setDashboard] = useState<SecurityDashboard | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const hasPassword = useAuthStore((state) => state.user?.has_password !== false);
  const [changePw, setChangePw] = useState({ current: "", new1: "", new2: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    Promise.all([getSecurityDashboard().catch(() => null), getSessions().catch(() => [])])
      .then(([dash, sess]) => { setDashboard(dash); setSessions(sess); setLoading(false); });
  }, []);

  const handleRevoke = async (sessionId: number) => {
    await revokeSession(sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (changePw.new1 !== changePw.new2) { setPwMsg("Passwords do not match"); return; }
    if (changePw.new1.length < 8) { setPwMsg("Password must be at least 8 characters"); return; }
    setPwLoading(true);
    try {
      await changePassword(changePw.current, changePw.new1);
      setPwMsg("Password changed successfully");
      setChangePw({ current: "", new1: "", new2: "" });
      setSessions((prev) => prev.filter((s) => s.is_current));
    } catch (err: unknown) { setPwMsg(err instanceof Error ? err.message : "Could not change the password."); }
    finally { setPwLoading(false); }
  };

  if (loading) {
    return <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Security Center</h1>
        <p className="text-sm text-foreground/50">Monitor and manage your account security</p>
      </div>

      {/* Status Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatusCard title="MFA Status" value={dashboard?.mfa_status.enabled ? "Enabled" : "Disabled"} status={dashboard?.mfa_status.enabled ? "good" : "warning"} />
        <StatusCard title="Password" value={dashboard?.password_status || "good"} status={dashboard?.password_status === "good" ? "good" : "warning"} />
        <StatusCard title="Active Sessions" value={String(dashboard?.active_sessions.length || 0)} status="info" />
        <StatusCard title="Failed Attempts" value={String(dashboard?.failed_attempts || 0)} status={dashboard?.failed_attempts ? "warning" : "good"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Change Password */}
        <Card>
          <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4">
              {pwMsg && <div className={`rounded-lg p-3 text-sm ${pwMsg.includes("success") ? "bg-primary/10 text-primary-400" : "bg-destructive/10 text-destructive-text"}`}>{pwMsg}</div>}
              {hasPassword && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Current Password</label>
                  <Input type="password" autoComplete="current-password" value={changePw.current} onChange={(e) => setChangePw({ ...changePw, current: e.target.value })} required />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">New Password</label>
                <Input type="password" value={changePw.new1} onChange={(e) => setChangePw({ ...changePw, new1: e.target.value })} required minLength={8} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Confirm New Password</label>
                <Input type="password" value={changePw.new2} onChange={(e) => setChangePw({ ...changePw, new2: e.target.value })} required minLength={8} />
              </div>
              <Button type="submit" disabled={pwLoading} className="bg-primary hover:bg-primary-600 text-white">
                {pwLoading ? "Changing..." : "Change Password"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* MFA */}
        <Card>
          <CardHeader><CardTitle>Multi-Factor Authentication</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Authenticator App</p>
                <p className="text-xs text-foreground/50">Use an authenticator app to generate codes</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${dashboard?.mfa_status.enabled ? "bg-primary/10 text-primary-400" : "bg-muted text-foreground/50"}`}>
                {dashboard?.mfa_status.enabled ? "Active" : "Inactive"}
              </span>
            </div>
            {dashboard?.mfa_status.enabled && (
              <div className="rounded-lg bg-muted p-3">
                <p className="text-sm text-foreground/60">Recovery codes remaining: <strong>{dashboard.mfa_status.recovery_codes_remaining}</strong></p>
              </div>
            )}
            <Button variant="outline" className="w-full" disabled>
              Two-factor sign-in is coming soon
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Active Sessions */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Signed-in devices</CardTitle>
            {sessions.length > 1 && (
              <Button
                variant="outline" size="sm"
                onClick={async () => { await revokeOtherSessions(); setSessions((prev) => prev.filter((s) => s.is_current)); }}
              >
                Sign out all other devices
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sessions.length === 0 ? (
              <p className="text-sm text-foreground/50">No active sessions found</p>
            ) : (
              sessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div className="flex items-center gap-3">
                    <div className={`h-3 w-3 rounded-full ${session.is_active ? "bg-primary" : "bg-muted"}`} />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {session.browser || "Unknown Browser"} on {session.os || "Unknown OS"}{session.is_current && " (this device)"}
                      </p>
                      <p className="text-xs text-foreground/50">
                        {session.ip_address || "Unknown IP"} · {session.device_type || "desktop"} · Last active: {new Date(session.last_activity_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  {!session.is_current && (
                    <Button variant="ghost" size="sm" onClick={() => handleRevoke(session.id)} className="text-destructive-text hover:text-destructive-text">
                      Sign out
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Security Alerts */}
      {dashboard?.security_alerts && dashboard.security_alerts.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Security Alerts</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dashboard.security_alerts.map((alert) => (
                <div key={alert.id} className={`rounded-lg p-3 text-sm ${alert.severity === "critical" ? "bg-destructive/10 text-destructive-text" : "bg-muted text-muted-foreground"}`}>
                  <p className="font-medium">{alert.event_type.replace(/_/g, " ")}</p>
                  {alert.description && <p className="text-xs mt-1 opacity-70">{alert.description}</p>}
                  <p className="text-xs mt-1 opacity-50">{new Date(alert.created_at).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Login History */}
      {dashboard?.login_history && dashboard.login_history.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Recent Login History</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dashboard.login_history.slice(0, 10).map((event) => (
                <div key={event.id} className="flex items-center justify-between py-2 border-b border-border">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${event.event_type === "failed_login" ? "bg-destructive" : "bg-primary"}`} />
                    <span className="text-sm text-foreground">{event.event_type.replace(/_/g, " ")}</span>
                  </div>
                  <div className="text-xs text-foreground/40">
                    {event.ip_address} · {new Date(event.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatusCard({ title, value, status }: { title: string; value: string; status: "good" | "warning" | "info" }) {
  const colors = { good: "text-primary-400", warning: "text-muted-foreground", info: "text-primary-400" };
  return (
    <Card>
      <CardContent className="pt-4">
        <p className="text-xs text-foreground/50">{title}</p>
        <p className={`text-lg font-bold mt-1 capitalize ${colors[status]}`}>{value}</p>
      </CardContent>
    </Card>
  );
}
