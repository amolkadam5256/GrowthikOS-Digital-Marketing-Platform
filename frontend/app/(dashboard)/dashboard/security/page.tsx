"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { MyDevices } from "@/components/security/MyDevices";
import { PlaceText } from "@/components/security/PlaceText";
import { TwoStepCard } from "@/components/security/TwoStepCard";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/useApi";
import { changePassword, getLogins, getSecurityDashboard, getSessions, resolveSecurityEvent } from "@/services/authService";
import { useAuthStore, useCan } from "@/store";

const eventNames: Record<string, string> = {
  failed_login: "Wrong password",
  failed_code: "Wrong sign-in code",
  new_device: "Sign-in from a new device",
  new_place: "Sign-in from a new state",
  copied_login: "A copied login was closed",
  password_changed: "Password changed",
  two_step_on: "Two-step sign-in was turned on",
  two_step_off: "Two-step sign-in was turned off",
  recovery_codes_new: "New recovery codes were made",
  signed_out_by_admin: "A manager signed you out",
};
const eventName = (type: string) => eventNames[type] ?? type.replace(/_/g, " ");

const load = () => Promise.all([getSecurityDashboard(), getSessions(), getLogins()]);

export default function SecurityPage() {
  const { data, error, loading, reload } = useApi(load);
  const hasPassword = useAuthStore((state) => state.user?.has_password !== false);
  const canSeeTeam = useCan("audit.read");
  const passwordCard = useRef<HTMLDivElement>(null);
  const [warning, setWarning] = useState(false);

  const askForNewPassword = () => {
    setWarning(true);
    passwordCard.current?.scrollIntoView({ block: "center" });
    passwordCard.current?.querySelector("input")?.focus({ preventScroll: true });
  };

  if (loading) {
    return <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />)}</div>;
  }
  if (!data) return <ErrorNote>{error}</ErrorNote>;
  const [dashboard, sessions, logins] = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="heading-app text-foreground">Security Center</h1>
          <p className="text-sm text-muted-foreground">Who is signed in to your account, from where, and how it is protected</p>
        </div>
        {canSeeTeam && <Button asChild variant="outline"><Link href="/dashboard/security/team">Logins of the team</Link></Button>}
      </div>
      <ErrorNote>{error}</ErrorNote>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatusCard title="Active now" text={String(sessions.length)} />
        <StatusCard title="Two-step sign-in" text={dashboard.mfa_status.enabled ? "On" : "Off"} />
        <StatusCard title="Password" text={dashboard.password_status === "good" ? "Good" : "Change it soon"} />
        <StatusCard title="Wrong tries" text={String(dashboard.failed_attempts)} />
      </div>

      {dashboard.security_alerts.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Please check</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {dashboard.security_alerts.map((alert) => (
                <li key={alert.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="text-sm font-medium text-foreground">{eventName(alert.event_type)}</p>
                    <p className="text-xs text-muted-foreground" translate="no">
                      {[alert.event_type === "new_device" && alert.description, new Date(alert.created_at).toLocaleString(), alert.ip_address].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => resolveSecurityEvent(alert.id).then(reload, reload)}>It was me</Button>
                  <Button variant="ghost" size="sm" className="text-destructive-text" onClick={askForNewPassword}>This was not me</Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <MyDevices sessions={sessions} onChange={reload} onNotMe={askForNewPassword} />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div ref={passwordCard}><PasswordCard hasPassword={hasPassword} warning={warning} onChange={() => { setWarning(false); reload(); }} /></div>
        <TwoStepCard status={dashboard.mfa_status} hasPassword={hasPassword} onChange={reload} />
      </div>

      <Card>
        <CardHeader><CardTitle>Latest sign-ins</CardTitle></CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {logins.map((login) => (
              <li key={login.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                <div className="min-w-0">
                  <p className="text-sm text-foreground" translate="no">{login.browser} · {login.os}</p>
                  <p className="text-xs text-muted-foreground"><PlaceText login={login} /></p>
                </div>
                <p className="text-xs text-muted-foreground">
                  <span translate="no">{new Date(login.created_at).toLocaleString()}</span> · <span>{login.is_active ? "Active now" : "Ended"}</span>
                </p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function PasswordCard({ hasPassword, warning, onChange }: { hasPassword: boolean; warning: boolean; onChange: () => void }) {
  const [form, setForm] = useState({ current: "", fresh: "", again: "" });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setDone(false);
    setError(null);
    if (form.fresh !== form.again) return setError("Passwords do not match.");
    setBusy(true);
    try {
      await changePassword(form.current, form.fresh);
      setDone(true);
      setForm({ current: "", fresh: "", again: "" });
      onChange();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "We could not change your password.");
    }
    setBusy(false);
  };

  const input = (key: keyof typeof form, label: string, complete: string) => (
    <Field label={label}>
      {(id) => (
        <Input
          id={id} type="password" autoComplete={complete} required minLength={key === "current" ? undefined : 8} maxLength={128}
          value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        />
      )}
    </Field>
  );

  return (
    <Card>
      <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          {warning && <ErrorNote>Somebody may know your password. Choose a new one now: every other device is then signed out.</ErrorNote>}
          <ErrorNote>{error}</ErrorNote>
          {done && <p role="status" className="rounded-lg bg-primary/10 p-3 text-sm text-primary-400">Password changed. Other devices were signed out.</p>}
          {hasPassword && input("current", "Current Password", "current-password")}
          {input("fresh", "New Password", "new-password")}
          {input("again", "Confirm New Password", "new-password")}
          <Button type="submit" disabled={busy}>{busy ? "Changing..." : "Change Password"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function StatusCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{title}</p>
      <p className="mt-1 text-lg font-bold text-foreground">{text}</p>
    </div>
  );
}
