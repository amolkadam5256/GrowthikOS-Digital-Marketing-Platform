"use client";

import { useEffect, useState, type PropsWithChildren } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore, useOnboardingStore, useOrgStore } from "@/store";
import { getCurrentUser, getUserOrganizations, logoutUser } from "@/services/authService";
import * as onboardingApi from "@/services/onboardingService";

export default function DashboardAuthGuard({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setUser = useAuthStore((state) => state.setUser);
  const { isCompleted, skipped, setProgress } = useOnboardingStore();

  const allowLocalAuth =
    process.env.NODE_ENV !== "production" &&
    (isAuthenticated || Boolean(user));

  // The saved login is restored after the first render, so readiness is derived
  // from the store and not fixed by the initial value.
  const [sessionValid, setSessionValid] = useState(false);
  const ready = allowLocalAuth || sessionValid;
  const onboardingRoute = pathname === "/onboarding";

  useEffect(() => {
    if (allowLocalAuth && !isAuthenticated && user) setUser(user);
  }, [allowLocalAuth, isAuthenticated, setUser, user]);

  // Check the session once. `user` must stay out of the dependencies: the check
  // stores a new user object, which would start the check again without end.
  useEffect(() => {
    if (ready) return;

    let cancelled = false;

    async function validateSession() {
      try {
        const currentUser = await getCurrentUser();
        if (!cancelled) {
          setUser(currentUser);
          setSessionValid(true);
        }
      } catch {
        if (!cancelled) {
          logoutUser();
          router.replace("/login");
        }
      }
    }

    validateSession();
    return () => {
      cancelled = true;
    };
  }, [ready, router, setUser]);

  // Team and organization pages work on the current organization.
  const userId = user?.id;
  useEffect(() => {
    if (!ready || !userId) return;
    getUserOrganizations().then(
      (orgs) => {
        const { currentOrg, setCurrentOrg, setOrganizations } = useOrgStore.getState();
        setOrganizations(orgs);
        setCurrentOrg(orgs.find((org) => org.id === currentOrg?.id) ?? orgs[0] ?? null);
      },
      () => {}, // Offline: keep what was saved.
    );
  }, [ready, userId]);

  // First-login detection: redirect to onboarding if not completed
  useEffect(() => {
    if (!ready || !user || onboardingRoute) return;
    if (isCompleted || skipped) return;

    async function checkOnboarding() {
      try {
        const progress = await onboardingApi.getProgress();
        setProgress(progress);
        if (!progress.is_completed && !progress.skipped && progress.current_step === 0) {
          router.replace("/onboarding");
        }
      } catch {
        // Backend may not be available; skip redirect
      }
    }
    checkOnboarding();
  }, [ready, user, isCompleted, skipped, onboardingRoute, router, setProgress]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-2xl">
          <p className="text-lg font-semibold">Checking authentication...</p>
          <p className="mt-2 text-sm text-muted-foreground">Redirecting to login if your session is missing.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
