"use client";

import { useState } from "react";
import Link from "next/link";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Button } from "@/components/ui/button";
import { useLinkToken } from "@/hooks/useLinkToken";
import { reportNotMe } from "@/services/authService";

export default function NotMePage() {
  const token = useLinkToken();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const report = async () => {
    setBusy(true);
    setError(null);
    try {
      await reportNotMe(token ?? "");
      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "This did not work. Please try again.");
    }
    setBusy(false);
  };

  if (done) {
    return (
      <div role="status" className="space-y-2">
        <h1 className="heading-app text-foreground">Your account is locked for the stranger</h1>
        <p className="text-sm text-muted-foreground">
          Every device is signed out and the old password no longer works. We sent you an email to choose a new one.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="heading-app text-foreground">Was this sign-in not you?</h1>
      <p className="text-sm text-muted-foreground">
        We then sign out every device, stop the old password and email you a link for a new one.
      </p>
      <ErrorNote>{token === "" ? "This link is not complete" : error}</ErrorNote>
      <Button className="w-full" disabled={busy || !token} onClick={report}>It was not me, lock my account</Button>
      <Button asChild variant="outline" className="w-full"><Link href="/login">It was me</Link></Button>
    </div>
  );
}
