"use client";

import { useEffect, useState } from "react";
import { getCurrentUser, getUserOrganizations } from "@/services/authService";

export function DashboardWelcome() {
  const [userName, setUserName] = useState<string | null>(null);
  const [orgCount, setOrgCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const user = await getCurrentUser();
        setUserName(user.name ?? user.email);
        const orgs = await getUserOrganizations();
        setOrgCount(orgs.length);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Unable to load dashboard welcome.");
      }
    }
    loadData();
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 text-sm text-primary-200">
        {error}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card/95 p-6 shadow-xl backdrop-blur">
      <p className="text-sm uppercase tracking-[0.3em] text-primary-400">Welcome back</p>
      <h1 className="heading-app text-foreground mt-3">Hello, {userName ?? "Growthik user"}</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        You are managing {orgCount ?? "..."} workspace{orgCount === 1 ? "" : "s"} today.
      </p>
    </div>
  );
}
