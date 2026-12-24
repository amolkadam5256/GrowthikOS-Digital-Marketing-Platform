"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail } from "lucide-react";
import { forgotPassword } from "@/services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "We could not send the email.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div>
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary/10 mb-4">
            <Mail className="h-6 w-6 text-primary-400" />
          </div>
          <h1 className="heading-app text-foreground">
            Check your email
          </h1>
          <p className="mt-2 text-sm text-foreground/60">
            If <strong>{email}</strong> has an account, a reset link is on its
            way. It works for 1 hour.
          </p>
          <p className="mt-4 text-xs text-foreground/40">
            Didn&apos;t receive the email? Check your spam folder, wait a minute and{" "}
            <button
              onClick={() => setSent(false)}
              className="text-primary-400 hover:underline"
            >
              try again
            </button>
          </p>
        </div>
        <Link
          href="/login"
          className="mt-6 flex items-center justify-center gap-2 text-sm text-foreground/50 hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="heading-app text-foreground">Forgot password?</h1>
      <p className="mt-1 text-sm text-foreground/50">
        Enter your email address and we will send you a reset link.
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {error && (
          <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive-text">
            {error}
          </div>
        )}
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-foreground mb-1.5"
          >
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

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primary-600 text-white"
        >
          {loading ? "Sending..." : "Send reset link"}
        </Button>
      </form>

      <Link
        href="/login"
        className="mt-6 flex items-center justify-center gap-2 text-sm text-foreground/50 hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to login
      </Link>
    </div>
  );
}
