"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle, Mail, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field } from "@/components/shared/Field";
import { useLinkToken } from "@/hooks/useLinkToken";
import { ApiError } from "@/services/api";
import { resendVerification, verifyEmail } from "@/services/authService";

export default function VerifyEmailPage() {
  const token = useLinkToken();
  const started = useRef(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [password, setPassword] = useState("");
  const [needsPassword, setNeedsPassword] = useState(false);

  useEffect(() => {
    // The link works once, so it must not be sent twice.
    if (!token || started.current) return;
    started.current = true;
    verifyEmail(token).then(
      () => setVerified(true),
      (err: unknown) => {
        if (err instanceof ApiError && err.code === "password_needed") setNeedsPassword(true);
        else setError(err instanceof Error ? err.message : "We could not confirm your email.");
      },
    );
  }, [token]);

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSending(true);
    setError(null);
    try {
      await verifyEmail(token, password);
      setVerified(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "We could not confirm your email.");
    }
    setSending(false);
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      await resendVerification(email);
      setSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "We could not send the email.");
    } finally {
      setSending(false);
    }
  };

  if (verified) {
    return (
      <div>
        <div className="rounded-xl border border-primary/30 bg-primary/10 p-8 text-center">
          <CheckCircle className="mx-auto mb-4 h-12 w-12 text-primary-400" aria-hidden="true" />
          <h1 className="heading-app text-foreground">Email verified!</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your email address is confirmed.</p>
        </div>
        <Button asChild className="mt-6 w-full">
          <Link href="/login">Sign in to GrowthikOS</Link>
        </Button>
      </div>
    );
  }

  if (needsPassword) {
    return (
      <form className="space-y-4" onSubmit={handlePassword}>
        <div>
          <h1 className="heading-app text-foreground">One last check</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the password of your GrowthikOS account. If you did not create one, close this page.
          </p>
        </div>
        <ErrorNote>{error}</ErrorNote>
        <Field label="Password">
          {(id) => (
            <Input id={id} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          )}
        </Field>
        <Button type="submit" disabled={sending} className="w-full">{sending ? "Checking..." : "Confirm my email"}</Button>
      </form>
    );
  }

  if (token === null || (token && !error && !sent)) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <RefreshCw className="mx-auto mb-4 h-8 w-8 animate-spin text-primary-400" aria-hidden="true" />
        <h1 className="heading-app text-foreground">Verifying your email...</h1>
      </div>
    );
  }

  return (
    <div>
      <Mail className="mb-4 h-10 w-10 text-primary-400" aria-hidden="true" />
      <h1 className="heading-app text-foreground">Verify your email</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {sent
          ? "If this address has an unverified account, a new link is on its way. Check your spam folder too."
          : "Open the link we emailed you, or enter your address to get a new one."}
      </p>
      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive-text">
          {error}
        </div>
      )}
      {!sent && (
        <form className="mt-6 space-y-4" onSubmit={handleResend}>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">
              Email address
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </div>
          <Button type="submit" disabled={sending} className="w-full">
            {sending ? "Sending..." : "Send a new link"}
          </Button>
        </form>
      )}
      <Link href="/login" className="mt-6 block text-center text-sm text-muted-foreground hover:text-foreground">
        Back to login
      </Link>
    </div>
  );
}
