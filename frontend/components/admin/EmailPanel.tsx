"use client";

import { useState } from "react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/useApi";
import { adminService } from "@/services/adminService";

const kinds: Record<string, string> = {
  welcome: "Welcome", verification: "Confirm address", test: "Test email", invitation: "Invitation",
  password_reset: "New password", new_device: "New device", admin_notice: "Notice to owners",
};

/** Is email connected, a test button, and what happened to the latest emails. */
export function EmailPanel() {
  const { data, error, reload } = useApi(adminService.email);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const test = async () => {
    setBusy(true);
    setSent(false);
    setProblem(null);
    try {
      await adminService.testEmail();
      setSent(true);
    } catch (err: unknown) {
      setProblem(err instanceof Error ? err.message : "This did not work.");
    } finally {
      setBusy(false);
      reload();
    }
  };

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <div className="h-40 animate-pulse rounded-xl bg-muted" />;
  return (
    <div className="space-y-4">
      <section className="space-y-3 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="heading-card text-foreground">Account emails</h2>
            <p className={data.configured ? "text-sm text-success" : "text-sm text-warning"}>
              {data.configured ? "Connected" : "Not connected. The server has no mail password yet."}
            </p>
          </div>
          <Button onClick={() => void test()} disabled={!data.configured || busy}>Send a test email to me</Button>
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted-foreground">Sent from</dt><dd className="break-all text-foreground" translate="no">{data.sender || "-"}</dd></div>
          <div><dt className="text-muted-foreground">Notices go to</dt><dd className="break-all text-foreground" translate="no">{data.admins.join(", ") || "-"}</dd></div>
        </dl>
        {sent && <p role="status" className="text-sm text-success">The mail server accepted it. Check your inbox and the spam folder.</p>}
        <ErrorNote>{problem}</ErrorNote>
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="heading-card text-foreground">Latest emails</h2>
        <p className="mb-3 text-sm text-muted-foreground">Kept for 90 days. The text and links of an email are never stored.</p>
        {data.deliveries.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No emails sent yet</p>
        ) : (
          <ul className="divide-y divide-border">
            {data.deliveries.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-sm">
                <span className="font-medium text-foreground">{kinds[row.kind] ?? row.kind}</span>
                <span className="min-w-0 break-all text-muted-foreground" translate="no">{row.recipient}</span>
                <span className="ms-auto text-xs text-muted-foreground">{new Date(row.created_at).toLocaleString()}</span>
                <Badge variant={row.status === "sent" ? "outline" : "destructive"}>{row.status === "sent" ? "Accepted" : "Failed"}</Badge>
                {row.reason && <span className="w-full text-xs text-destructive-text" translate="no">{row.reason}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
