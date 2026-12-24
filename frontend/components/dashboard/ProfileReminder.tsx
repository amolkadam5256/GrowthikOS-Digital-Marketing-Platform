"use client";

import { useState } from "react";
import Link from "next/link";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/useApi";
import { claimProfileReward, getProfileCompletion, type ProfileCompletion } from "@/services/authService";

/** Asks for the missing profile details until everything is filled in and the credits are collected. */
export function ProfileReminder({ showBalance = false }: { showBalance?: boolean }) {
  const { data, reload } = useApi(getProfileCompletion);
  const [claimed, setClaimed] = useState<ProfileCompletion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const state = claimed ?? data;
  if (!state) return null;

  if (state.reward_received) {
    if (!showBalance && !claimed) return null;
    return (
      <p role="status" className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm text-foreground">
        {claimed ? `${state.reward} credits were added. ` : "Your profile is complete. "}Balance: {state.credits} credits.
      </p>
    );
  }

  const claim = async () => {
    setError(null);
    try {
      setClaimed(await claimProfileReward());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "This did not work. Please try again.");
      reload();
    }
  };

  return (
    <section className="space-y-3 rounded-xl border border-primary/30 bg-card p-5" aria-label="Complete your profile">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="heading-card text-foreground">Complete your profile, get {state.reward} credits</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {state.missing.length ? `Still missing: ${state.missing.join(", ")}.` : (state.note ?? "Everything is filled in.")}
          </p>
        </div>
        {state.can_claim ? (
          <Button onClick={claim}>Collect {state.reward} credits</Button>
        ) : (
          !showBalance && <Button asChild><Link href="/settings/profile">Complete now</Link></Button>
        )}
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar"
        aria-label="Profile" aria-valuenow={state.percent} aria-valuemin={0} aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${state.percent}%` }} />
      </div>
      <ErrorNote>{error}</ErrorNote>
    </section>
  );
}
