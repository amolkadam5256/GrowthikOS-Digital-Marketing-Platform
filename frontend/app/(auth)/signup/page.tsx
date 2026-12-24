"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signupUser } from "@/services/authService";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type AccountType = "personal" | "organization" | "company" | "agency";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("personal");
  const [orgName, setOrgName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => router.push("/login"), 1500);
      return () => clearTimeout(timer);
    }
  }, [router, success]);

  // Password strength checker
  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: "", suggestions: [] as string[] };
    let score = 0;
    const suggestions: string[] = [];
    if (password.length >= 8) score++; else suggestions.push("Use at least 8 characters");
    if (/[A-Z]/.test(password)) score++; else suggestions.push("Add uppercase letters");
    if (/[a-z]/.test(password)) score++; else suggestions.push("Add lowercase letters");
    if (/\d/.test(password)) score++; else suggestions.push("Add numbers");
    if (/[^a-zA-Z0-9]/.test(password)) score++; else suggestions.push("Add special characters");
    const labels = ["weak", "weak", "fair", "good", "strong", "very_strong"];
    return { score: Math.min(score, 4), label: labels[Math.min(score, 4)], suggestions };
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signupUser(email, password, name, {
        account_type: accountType,
        org_name: orgName || undefined,
      });
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "We could not create your account.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-xl border border-primary/30 bg-primary/10 p-6 text-center">
        <h3 className="text-lg font-bold text-primary-400">Account Created!</h3>
        <p className="mt-2 text-sm text-foreground/60">Check your email to verify your account. Redirecting to login...</p>
      </div>
    );
  }

  const strengthColors = ["bg-destructive", "bg-destructive", "bg-muted-foreground", "bg-primary", "bg-primary"];

  return (
    <div>
      <h1 className="heading-app text-foreground">Create your account</h1>
      <p className="mt-1 text-sm text-foreground/50">
        Join GrowthikOS to manage campaigns, reporting, and automation.
      </p>

      {/* Social Signup */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        <SocialButton provider="google" label="Google" />
        <SocialButton provider="microsoft" label="Microsoft" />
        <SocialButton provider="github" label="GitHub" />
      </div>

      <div className="my-6 flex items-center gap-3">
        <div className="flex-1 border-t border-border" />
        <span className="text-xs text-foreground/40">or sign up with email</span>
        <div className="flex-1 border-t border-border" />
      </div>

      {/* Account Type */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-foreground mb-1.5">Account type</label>
        <div className="grid grid-cols-2 gap-2">
          {(["personal", "organization", "company", "agency"] as AccountType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setAccountType(type)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                accountType === type
                  ? "border-primary bg-primary/5 text-primary-400"
                  : "border-border text-foreground/60 hover:border-border"
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive-text">
            {error}
          </div>
        )}

        {(accountType === "organization" || accountType === "company" || accountType === "agency") && (
          <div>
            <label htmlFor="orgName" className="block text-sm font-medium text-foreground mb-1.5">
              {accountType === "organization" ? "Organization" : accountType === "company" ? "Company" : "Agency"} name
            </label>
            <Input
              id="orgName"
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder={`Enter ${accountType} name`}
            />
          </div>
        )}

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">Full name</label>
          <Input
            id="name" type="text" required value={name}
            onChange={(e) => setName(e.target.value)} placeholder="John Doe"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">Work email</label>
          <Input
            id="email" type="email" autoComplete="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">Password</label>
          <Input
            id="password" type="password" required minLength={8} value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 8 characters"
          />
          {/* Password strength meter */}
          {password && (
            <div className="mt-2">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition ${
                      i < passwordStrength.score ? strengthColors[passwordStrength.score] : "bg-muted"
                    }`}
                  />
                ))}
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className={`text-xs ${
                  passwordStrength.score <= 1 ? "text-destructive-text" :
                  passwordStrength.score === 2 ? "text-muted-foreground" : "text-primary-400"
                }`}>
                  {passwordStrength.label}
                </span>
                {passwordStrength.suggestions.length > 0 && (
                  <span className="text-xs text-foreground/40">{passwordStrength.suggestions[0]}</span>
                )}
              </div>
            </div>
          )}
        </div>

        <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-600 text-white">
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-4 text-xs text-center text-foreground/40">
        By creating an account, you agree to our{" "}
        <Link href="/terms" className="text-primary-400 hover:underline">Terms of Service</Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-primary-400 hover:underline">Privacy Policy</Link>
      </p>

      <p className="mt-4 text-center text-sm text-foreground/50">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary-400 hover:underline">Sign in</Link>
      </p>
    </div>
  );
}

function SocialButton({ provider, label }: { provider: string; label: string }) {
  const icons: Record<string, React.ReactNode> = {
    google: (
      <svg className="h-5 w-5" viewBox="0 0 24 24">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
      </svg>
    ),
    microsoft: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.4 24H0V12.6C0 5.64 5.64 0 12.6 0H24v11.4c0 6.96-5.64 12.6-12.6 12.6z" />
      </svg>
    ),
    github: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
      </svg>
    ),
  };

  return (
    <button type="button" className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-accent">
      {icons[provider]}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

