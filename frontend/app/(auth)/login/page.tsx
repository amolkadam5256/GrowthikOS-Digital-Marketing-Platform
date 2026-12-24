"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readSocialResult, SocialButtons } from "@/components/auth/SocialButtons";
import { ErrorNote } from "@/components/shared/ErrorNote";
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
  const [deviceLimit, setDeviceLimit] = useState<{ message: string; social: boolean } | null>(null);

  useEffect(() => {
    const result = readSocialResult(window.location.hash);
    if (!result) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    if (result.code === "device_limit") setDeviceLimit({ message: result.text, social: true });
    else setError(result.text);
  }, []);

  const signIn = async (signOutOthers: boolean) => {
    setLoading(true);
    setError(null);
    try {
      if (deviceLimit?.social && signOutOthers) await continueSocialLogin();
      else await loginUser(identifier, password, { rememberMe: remember, signOutOthers });
      window.location.assign(nextPage());
    } catch (err: unknown) {
      setLoading(false);
      if (err instanceof ApiError && err.code === "device_limit") {
        setDeviceLimit({ message: err.message, social: false });
      } else {
        setDeviceLimit(null);
        setError(err instanceof ApiError ? err.message : "The server cannot be reached. Please try again.");
      }
    }
  };

  if (deviceLimit) {
    return (
      <div className="space-y-4">
        <h1 className="heading-app text-foreground">You are signed in on another device</h1>
        <p className="text-sm text-muted-foreground">{deviceLimit.message}</p>
        <Button className="w-full" disabled={loading} onClick={() => signIn(true)}>
          {loading ? "Signing in..." : "Sign out there and continue here"}
        </Button>
        <Button variant="outline" className="w-full" disabled={loading} onClick={() => setDeviceLimit(null)}>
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
