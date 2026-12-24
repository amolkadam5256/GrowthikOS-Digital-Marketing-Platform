"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle, Users } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Button } from "@/components/ui/button";
import { useLinkToken } from "@/hooks/useLinkToken";
import { ApiError } from "@/services/api";
import { acceptInvitation } from "@/services/authService";

export default function AcceptInvitePage() {
  const token = useLinkToken();
  const [state, setState] = useState<"idle" | "saving" | "sign-in" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const handleAccept = async () => {
    setState("saving");
    setError(null);
    try {
      await acceptInvitation(token ?? "");
      setState("done");
    } catch (err: unknown) {
      const signedOut = err instanceof ApiError && err.status === 401;
      setState(signedOut ? "sign-in" : "idle");
      if (!signedOut) setError(err instanceof Error ? err.message : "Could not accept the invitation.");
    }
  };

  if (state === "done") {
    return (
      <div>
        <CheckCircle className="mb-4 h-10 w-10 text-primary-400" aria-hidden="true" />
        <h1 className="heading-app text-foreground">You joined the team</h1>
        <Button asChild className="mt-6 w-full">
          <Link href="/dashboard">Open dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Users className="mb-4 h-10 w-10 text-primary-400" aria-hidden="true" />
      <h1 className="heading-app text-foreground">Join your team</h1>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">
        {token === ""
          ? "This link is not complete. Open the link from your invitation email again."
          : state === "sign-in"
            ? "Sign in or create an account with the email address that was invited, then open the link from the email again."
            : "Accept the invitation to work with your team in GrowthikOS."}
      </p>
      <ErrorNote>{error}</ErrorNote>
      {state === "sign-in" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild><Link href="/login">Sign in</Link></Button>
          <Button asChild variant="outline"><Link href="/signup">Create account</Link></Button>
        </div>
      ) : (
        <Button className="mt-4 w-full" disabled={!token || state === "saving"} onClick={handleAccept}>
          {state === "saving" ? "Joining..." : "Accept invitation"}
        </Button>
      )}
    </div>
  );
}
