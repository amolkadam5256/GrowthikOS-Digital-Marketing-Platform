"use client";

import { useState } from "react";
import Link from "next/link";
import { useLinkToken } from "@/hooks/useLinkToken";
import { resetPassword } from "@/services/authService";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

export default function ResetPasswordPage() {
  const token = useLinkToken();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await resetPassword(token ?? "", password);
      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "We could not change your password.");
    } finally {
      setLoading(false);
    }
  };

  if (token === "") {
    return (
      <div>
        <h1 className="heading-app text-foreground">This link is not complete</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Open the link from your email again, or ask for a new one.
        </p>
        <Link href="/forgot-password" className="mt-6 inline-block text-sm font-semibold text-primary-400 hover:underline">
          Get a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-xl border border-primary/30 bg-primary/10 p-6 text-center">
        <CheckCircle className="h-10 w-10 text-primary-400 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-foreground">Password updated!</h3>
        <p className="mt-2 text-sm text-foreground/60">
          Your password has been reset. You can now sign in.
        </p>
        <Link
          href="/login"
          className="inline-block mt-4 text-sm font-semibold text-primary-400 hover:underline"
        >
          Sign in to your account
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="heading-app text-foreground">
        Reset your password
      </h1>
      <p className="mt-1 text-sm text-foreground/50">
        Enter your new password below.
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive-text">
            {error}
          </div>
        )}
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-foreground mb-1.5"
          >
            New password
          </label>
          <Input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
          />
        </div>
        <div>
          <label
            htmlFor="confirm"
            className="block text-sm font-medium text-foreground mb-1.5"
          >
            Confirm password
          </label>
          <Input
            id="confirm"
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter password"
          />
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primary-600 text-white"
        >
          {loading ? "Resetting..." : "Reset password"}
        </Button>
      </form>
    </div>
  );
}
