"use client";

import { useState } from "react";
import { Users, Plus, X, Send, Loader2 } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { bulkInvite } from "@/services/authService";
import { useAccessStore, useOrgStore } from "@/store";
import { cn } from "@/lib/utils";

interface TeamInviteStepProps {
  onNext: () => void;
  onAdvance: () => void;
}

type Invitee = { email: string; role: string };

export function TeamInviteStep({ onNext, onAdvance }: TeamInviteStepProps) {
  const [loading, setLoading] = useState(false);
  const [invitees, setInvitees] = useState<Invitee[]>([{ email: "", role: "member" }]);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const orgId = useOrgStore((state) => state.currentOrg?.id);
  const seats = useAccessStore((state) => state.access?.seats);
  const free = seats ? seats.limit - seats.used - seats.invited : 1;

  const addRow = () => setInvitees((rows) => [...rows, { email: "", role: "member" }]);
  const removeRow = (idx: number) => setInvitees((rows) => rows.filter((_, i) => i !== idx));
  const updateRow = (idx: number, field: keyof Invitee, value: string) =>
    setInvitees((rows) => rows.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));

  const handleSend = async () => {
    const valid = invitees.filter((i) => i.email.trim());
    if (!valid.length || !orgId) return;
    setLoading(true);
    setError(null);
    try {
      const results = await bulkInvite(orgId, valid);
      onAdvance();
      setSent(
        results[0].email_sent
          ? "Your team members will receive an email shortly."
          : "They were not emailed, because email is not set up on the server yet.",
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not send the invitations.");
    }
    setLoading(false);
  };

  const handleSkip = () => {
    onAdvance();
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <Users className="h-6 w-6 text-primary-400" />
        </div>
        <h2 className="heading-card text-foreground">Invite Your Team</h2>
        <p className="text-xs text-foreground/50">Add team members to collaborate (optional)</p>
      </div>

      {sent ? (
        <div className="rounded-xl border border-primary/30 bg-primary/10 p-6 text-center space-y-2">
          <p className="text-sm font-medium text-primary-400">Invitations saved</p>
          <p className="text-xs text-foreground/50">{sent}</p>
        </div>
      ) : free < 1 ? (
        <p className="rounded-xl border border-border bg-muted p-6 text-center text-sm text-muted-foreground">
          Your {seats?.plan} plan is for {seats?.limit === 1 ? "one person" : `${seats?.limit} people`}, and every seat is taken.
          You can invite people after upgrading the plan.
        </p>
      ) : (
        <div className="space-y-3">
          <ErrorNote>{error}</ErrorNote>
          {invitees.map((inv, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="email"
                value={inv.email}
                onChange={(e) => updateRow(idx, "email", e.target.value)}
                placeholder="colleague@company.com"
                className="flex-1 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-foreground/30 focus:border-primary focus:outline-none"
              />
              <select
                value={inv.role}
                onChange={(e) => updateRow(idx, "role", e.target.value)}
                className="rounded-lg border border-border bg-muted px-2 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option value="member">Member</option>
                <option value="viewer">Viewer</option>
                <option value="sub_admin">Sub-admin</option>
                <option value="admin">Admin</option>
              </select>
              {invitees.length > 1 && (
                <button onClick={() => removeRow(idx)} className="p-2 text-foreground/40 hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}

          <button
            onClick={addRow}
            disabled={invitees.length >= free}
            className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors"
          >
            <Plus className="h-3 w-3" /> Add another
          </button>
        </div>
      )}

      <div className="flex gap-2">
        {!sent && free > 0 && (
          <button
            onClick={handleSend}
            disabled={loading || !invitees.some((i) => i.email.trim())}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold text-foreground transition",
              loading || !invitees.some((i) => i.email.trim())
                ? "bg-primary/50 cursor-not-allowed"
                : "bg-primary hover:bg-primary-600",
            )}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send Invitations
          </button>
        )}
        <button
          onClick={handleSkip}
          className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground/60 hover:text-foreground transition-colors"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}
