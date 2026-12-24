"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Mail, CheckCircle, RefreshCw } from "lucide-react";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Simulate verification
    const timer = setTimeout(() => {
      setVerifying(false);
      setVerified(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  if (verifying) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <RefreshCw className="h-8 w-8 text-primary-400 mx-auto mb-4 animate-spin" />
        <h1 className="heading-app text-foreground">
          Verifying your email...
        </h1>
        <p className="mt-2 text-sm text-foreground/60">
          Please wait while we confirm your email address.
        </p>
      </div>
    );
  }

  if (verified) {
    return (
      <div>
        <div className="rounded-xl border border-primary/30 bg-primary/10 p-8 text-center">
          <CheckCircle className="h-12 w-12 text-primary-400 mx-auto mb-4" />
          <h1 className="heading-app text-foreground">Email verified!</h1>
          <p className="mt-2 text-sm text-foreground/60">
            Your email has been verified. You can now sign in to your account.
          </p>
        </div>
        <Link href="/login" className="block mt-6">
          <Button className="w-full bg-primary hover:bg-primary-600 text-white">
            Sign in to GrowthikOS
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <Mail className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-app text-foreground">Verify your email</h1>
        <p className="mt-2 text-sm text-foreground/60">
          We sent a verification link to your email address. Click the link to
          activate your account.
        </p>
        <div className="mt-6 space-y-3">
          <Button
            variant="outline"
            className="w-full border-border text-foreground"
            onClick={() => {
              setVerifying(true);
              setError(false);
            }}
          >
            Resend verification email
          </Button>
          <Link
            href="/login"
            className="block text-sm text-foreground/50 hover:text-foreground text-center"
          >
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
