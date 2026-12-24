"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SocialButtons } from "@/components/auth/SocialButtons";
import { signupUser } from "@/services/authService";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type AccountType = "personal" | "organization" | "company" | "agency";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("personal");
  const [orgName, setOrgName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => router.push("/login"), 4000);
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
      const result = await signupUser({
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        password,
        name,
        account_type: accountType,
        org_name: orgName || undefined,
      });
      setSuccess(result.message);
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
        <p className="mt-2 text-sm text-foreground/60">{success} Taking you to sign in...</p>
      </div>
    );
  }

  const strengthColors = ["bg-destructive", "bg-destructive", "bg-muted-foreground", "bg-primary", "bg-primary"];

  return (
    <div>
      <h1 className="heading-app text-foreground">Create your account</h1>
      <p className="mb-6 mt-1 text-sm text-foreground/50">
        Join GrowthikOS to manage campaigns, reporting, and automation.
      </p>

      <SocialButtons />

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
            onChange={(e) => setName(e.target.value)} placeholder="Your name"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">Work email</label>
          <Input
            id="email" type="email" autoComplete="email" required={!phone.trim()} value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1.5">Mobile number</label>
          <Input
            id="phone" type="tel" autoComplete="tel" required={!email.trim()} value={phone} aria-describedby="phone-help"
            onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210"
          />
          <p id="phone-help" className="mt-1 text-xs text-muted-foreground">
            One of the two is enough. A forgotten password can only be reset by email.
          </p>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">Password</label>
          <Input
            id="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={password}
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
