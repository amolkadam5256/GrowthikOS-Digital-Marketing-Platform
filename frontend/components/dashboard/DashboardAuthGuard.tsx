"use client";

import { useCallback, useEffect, useState, type PropsWithChildren } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAccessStore, useAuthStore, useOnboardingStore, useOrgStore } from "@/store";
import { adminService } from "@/services/adminService";
import { ApiError, SIGNED_OUT } from "@/services/api";
import { clearLocalAccount, getCurrentUser, getOrganizationAccess, getUserOrganizations, logoutUser } from "@/services/authService";
import * as onboardingApi from "@/services/onboardingService";

type State = "checking" | "ready" | "offline" | { blocked: string };

/**
 * Nothing of the workspace is drawn before the server confirms the login.
 * A copied link in another browser therefore ends on the sign-in page.
 */
export default function DashboardAuthGuard({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<State>("checking");

  const leave = useCallback(() => {
    clearLocalAccount();
    // A full page load, so no data of the old login stays in memory.
    window.location.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
  }, []);

  const check = useCallback(async () => {
    try {
      const [user, orgs] = await Promise.all([getCurrentUser(), getUserOrganizations()]);
      useAuthStore.getState().setUser(user);
      const { currentOrg, setCurrentOrg, setOrganizations } = useOrgStore.getState();
      const org = orgs.find((one) => one.id === currentOrg?.id) ?? orgs[0] ?? null;
      setOrganizations(orgs);
      setCurrentOrg(org);
      if (!org) return setState({ blocked: "No active organization is connected to this account." });
      const { setAccess, setPlatform } = useAccessStore.getState();
      adminService.me().then((me) => setPlatform(me.permissions, me.is_superuser), () => {});
      setAccess(await getOrganizationAccess(org.id));
      setState("ready");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return leave();
      if (error instanceof ApiError && error.status < 500) return setState({ blocked: error.message });
      setState("offline");
    }
  }, [leave]);

  useEffect(() => {
    // Signing out in one tab signs out the others, too.
    const onStorage = (event: StorageEvent) => {
      if (event.key === "growthikos-auth" && !event.newValue) leave();
    };
    window.addEventListener(SIGNED_OUT, leave);
    window.addEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state changes only after the server answered
    void check();
    return () => {
      window.removeEventListener(SIGNED_OUT, leave);
      window.removeEventListener("storage", onStorage);
    };
  }, [check, leave]);

  // First visit: open the setup guide.
  const { isCompleted, skipped, setProgress } = useOnboardingStore();
  useEffect(() => {
    if (state !== "ready" || isCompleted || skipped || pathname === "/onboarding") return;
    onboardingApi.getProgress().then(
      (progress) => {
        setProgress(progress);
        if (!progress.is_completed && !progress.skipped && progress.current_step === 0) router.replace("/onboarding");
      },
      () => {},
    );
  }, [state, isCompleted, skipped, pathname, router, setProgress]);

  if (state === "ready") return <>{children}</>;
  if (state === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background" role="status" aria-label="Opening your workspace">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary motion-reduce:animate-none" />
      </div>
    );
  }
  return <Notice state={state} retry={check} />;
}

function Notice({ state, retry }: { state: "offline" | { blocked: string }; retry: () => void }) {
  const { currentOrg, organizations, setCurrentOrg } = useOrgStore();
  const others = organizations.filter((org) => org.id !== currentOrg?.id);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <div className="w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-8 text-center">
        <h1 className="heading-card">{state === "offline" ? "The server cannot be reached" : "This workspace is not open to you"}</h1>
        <p className="text-sm text-muted-foreground">
          {state === "offline" ? "Check your internet connection, then try again." : state.blocked}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={retry}>Try again</Button>
          {state !== "offline" && others.map((org) => (
            <Button key={org.id} variant="outline" onClick={() => { setCurrentOrg(org); retry(); }}>{`Open ${org.name}`}</Button>
          ))}
          <Button variant="ghost" onClick={() => void logoutUser()}>Sign out</Button>
        </div>
      </div>
    </div>
  );
}
