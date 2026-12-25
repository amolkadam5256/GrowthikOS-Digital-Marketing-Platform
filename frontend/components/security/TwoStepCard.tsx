"use client";

import { useState } from "react";
import { Check, Copy, ShieldCheck } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field } from "@/components/shared/Field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { confirmTwoStep, renewRecoveryCodes, startTwoStep, turnOffTwoStep, type MFAStatus } from "@/services/authService";

type Step = "idle" | "password" | "key" | "codes" | "renew" | "off";

export function TwoStepCard({ status, hasPassword, onChange }: { status: MFAStatus; hasPassword: boolean; onChange: () => void }) {
  const [step, setStep] = useState<Step>("idle");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [key, setKey] = useState({ secret: "", uri: "" });
  const [codes, setCodes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const go = (next: Step) => {
    setStep(next);
    setError(null);
    setPassword("");
    setCode("");
    if (next === "idle") {
      setKey({ secret: "", uri: "" });
      setCodes([]);
    }
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "This did not work. Please try again.");
      setCode("");
    }
    setBusy(false);
  };

  const showCodes = (fresh: string[]) => {
    go("codes");
    setCodes(fresh);
    onChange();
  };

  const submitPassword = () => run(async () => {
    const fresh = await startTwoStep(password);
    go("key");
    setKey(fresh);
  });
  const submitCode = () => run(async () => {
    if (step === "key") showCodes((await confirmTwoStep(code)).codes);
    else if (step === "renew") showCodes((await renewRecoveryCodes(code)).codes);
    else {
      await turnOffTwoStep(code);
      go("idle");
      onChange();
    }
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Two-step sign-in</CardTitle>
          <Badge variant={status.enabled ? "default" : "outline"}>{status.enabled ? "On" : "Off"}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ErrorNote>{error}</ErrorNote>

        {step === "idle" && (
          <>
            <p className="text-sm text-muted-foreground">
              After your password you also type a code from an app on your phone. A stolen password alone then opens nothing.
            </p>
            {status.enabled ? (
              <>
                <p className="flex items-center gap-2 text-sm text-foreground">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary-400" aria-hidden="true" />
                  <span>{`${status.recovery_codes_remaining} recovery codes left`}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => go("renew")}>New recovery codes</Button>
                  <Button variant="ghost" className="text-destructive-text" onClick={() => go("off")}>Turn off</Button>
                </div>
              </>
            ) : (
              <Button onClick={() => (hasPassword ? go("password") : void submitPassword())} disabled={busy}>Turn on</Button>
            )}
          </>
        )}

        {step === "password" && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void submitPassword(); }}>
            <Field label="Current Password">
              {(id) => (
                <Input id={id} type="password" autoComplete="current-password" required autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
              )}
            </Field>
            <Buttons busy={busy} label="Continue" onCancel={() => go("idle")} />
          </form>
        )}

        {(step === "key" || step === "renew" || step === "off") && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void submitCode(); }}>
            {step === "key" && (
              <ol className="list-decimal space-y-3 ps-5 text-sm text-muted-foreground">
                <li>Install an authenticator app on your phone, for example Google Authenticator or Microsoft Authenticator.</li>
                <li>
                  <span>In the app choose &quot;Enter a setup key&quot;, type any account name and this key:</span>
                  <span className="mt-2 flex items-center gap-2 rounded-lg bg-muted p-3">
                    <code className="min-w-0 flex-1 break-words font-mono text-foreground">{key.secret.match(/.{1,4}/g)?.join(" ")}</code>
                    <CopyButton text={key.secret} />
                  </span>
                  <a href={key.uri} className="mt-2 inline-block font-semibold text-primary-400 hover:underline lg:hidden">
                    On this phone? Open the app directly
                  </a>
                </li>
                <li>Type the 6 numbers that the app shows now.</li>
              </ol>
            )}
            {step === "renew" && <p className="text-sm text-muted-foreground">Your old recovery codes stop working.</p>}
            {step === "off" && <p className="text-sm text-muted-foreground">After this, your password alone opens the account.</p>}
            <Field label="Code">
              {(id) => (
                <Input id={id} autoComplete="one-time-code" autoCapitalize="none" required minLength={6} maxLength={20} value={code} onChange={(e) => setCode(e.target.value)} />
              )}
            </Field>
            <Buttons busy={busy} label={step === "off" ? "Turn off" : "Continue"} onCancel={() => go("idle")} />
          </form>
        )}

        {step === "codes" && (
          <div className="space-y-4">
            <p className="text-sm text-foreground">
              Save these recovery codes now, away from your phone. Each one works once. We cannot show them again.
            </p>
            <ul translate="no" className="grid grid-cols-1 gap-2 rounded-lg bg-muted p-4 font-mono text-sm text-foreground sm:grid-cols-2">
              {codes.map((one) => <li key={one}>{one}</li>)}
            </ul>
            <div className="flex flex-wrap gap-2">
              <CopyButton text={codes.join("\n")} label="Copy the codes" />
              <Button onClick={() => go("idle")}>I have saved them</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Buttons({ busy, label, onCancel }: { busy: boolean; label: string; onCancel: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={busy}>{label}</Button>
      <Button type="button" variant="ghost" disabled={busy} onClick={onCancel}>Cancel</Button>
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Copy;
  return (
    <Button
      type="button" variant="outline" size={label ? "default" : "icon"} aria-label={label ? undefined : "Copy"}
      onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </Button>
  );
}
