"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readSocialResult, SocialButtons } from "@/components/auth/SocialButtons";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/services/api";
import { continueSocialLogin, loginUser } from "@/services/authService";

/** Page to open after signing in. Only our own pages, never another website. */
function nextPage() {
  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  return /^\/(?![/\\])[\w\-/[\]]*$/.test(next) ? next : "/dashboard";
}

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"password" | "code" | "devices">("password");
  const [social, setSocial] = useState(false);
  const [code, setCode] = useState("");
  const [signOutOthers, setSignOutOthers] = useState(false);
  const [devices, setDevices] = useState("");

  useEffect(() => {
    const result = readSocialResult(window.location.hash);
    if (!result) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    const waiting = result.code === "device_limit" || result.code === "mfa_required";
    /* eslint-disable react-hooks/set-state-in-effect -- the address is only known in the browser */
    setSocial(waiting);
    if (result.code === "device_limit") {
      setStep("devices");
      setDevices(result.text);
    } else if (result.code === "mfa_required") setStep("code");
    else setError(result.text);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const signIn = async (others: boolean) => {
    setLoading(true);
    setError(null);
    setSignOutOthers(others);
    try {
      if (social) await continueSocialLogin({ signOutOthers: others, code });
      else await loginUser(identifier, password, { rememberMe: remember, signOutOthers: others, code });
      window.location.assign(nextPage());
    } catch (err: unknown) {
      setLoading(false);
      const reason = err instanceof ApiError ? err.code : undefined;
      if (reason === "device_limit") {
        setStep("devices");
        setDevices((err as ApiError).message);
      } else if (reason === "mfa_required" || reason === "mfa_wrong") {
        setStep("code");
        setCode("");
        if (reason === "mfa_wrong") setError((err as ApiError).message);
      } else {
        startAgain();
        setError(err instanceof ApiError ? err.message : "The server cannot be reached. Please try again.");
      }
    }
  };

  const startAgain = () => {
    setStep("password");
    setSocial(false);
    setCode("");
    setSignOutOthers(false);
    setError(null);
  };

  if (step === "code") {
    return (
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void signIn(signOutOthers); }}>
        <h1 className="heading-app text-foreground">Enter your sign-in code</h1>
        <p className="text-sm text-muted-foreground">
          Open your authenticator app and type the 6 numbers. Phone lost? Type one of your recovery codes.
        </p>
        <ErrorNote>{error}</ErrorNote>
        <Field label="Code">
          {(id) => (
            <Input
              id={id} name="code" autoComplete="one-time-code" autoCapitalize="none" autoFocus required minLength={6} maxLength={20}
              className="text-lg tracking-widest" value={code} onChange={(e) => setCode(e.target.value)}
            />
          )}
        </Field>
        <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
        <Button type="button" variant="outline" className="w-full" disabled={loading} onClick={startAgain}>Cancel</Button>
      </form>
    );
  }

  if (step === "devices") {
    return (
      <div className="space-y-4">
        <h1 className="heading-app text-foreground">You are signed in on another device</h1>
        <p className="text-sm text-muted-foreground">{devices}</p>
        <Button className="w-full" disabled={loading} onClick={() => signIn(true)}>
          {loading ? "Signing in..." : "Sign out there and continue here"}
        </Button>
        <Button variant="outline" className="w-full" disabled={loading} onClick={startAgain}>
          Cancel
        </Button>
        <p className="text-sm text-muted-foreground">
          Need more devices or people?{" "}
          <Link href="/pricing" className="font-semibold text-primary-400 hover:underline">Compare plans</Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="heading-app text-foreground">Welcome back</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">Sign in to your GrowthikOS account</p>

      <SocialButtons />

      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void signIn(false); }}>
        <ErrorNote>{error}</ErrorNote>
        <div>
          <label htmlFor="identifier" className="mb-1.5 block text-sm font-medium text-foreground">Email or mobile number</label>
          <Input
            id="identifier" name="username" autoComplete="username" autoCapitalize="none" required
            value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@company.com or 98765 43210"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-foreground">Password</label>
            <Link href="/forgot-password" className="text-xs font-medium text-primary-400 hover:underline">Forgot password?</Link>
          </div>
          <Input
            id="password" name="password" type="password" autoComplete="current-password" required maxLength={128}
            value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-primary" />
          Keep me signed in on this device for 7 days
        </label>
        <Button type="submit" disabled={loading} className="w-full">{loading ? "Signing in..." : "Sign in"}</Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-primary-400 hover:underline">Create one</Link>
      </p>
    </div>
  );
}
