"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field } from "@/components/shared/Field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConnectWithMeta } from "@/components/whatsapp/ConnectWithMeta";
import { useApi } from "@/hooks/useApi";
import { problemText } from "@/lib/whatsapp";
import { whatsappService, type Connection, type WhatsAppAccount } from "@/services/whatsappService";

type Run = (work: () => Promise<unknown>) => Promise<void>;

const quality: Record<string, string> = { GREEN: "Good", YELLOW: "Medium", RED: "Low" };

export default function WhatsAppSettings() {
  const { data, error, reload } = useApi(whatsappService.account);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  const run: Run = async (work) => {
    setBusy(true);
    setFailed(null);
    try {
      await work();
      reload();
    } catch (err: unknown) {
      setFailed(err instanceof Error ? err.message : "That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const account = data?.account;
  const broken = account?.status === "ERROR";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="heading-app text-foreground">WhatsApp settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Connect the WhatsApp number of your business and see how it is doing.</p>
      </div>
      <ErrorNote>{failed ?? error}</ErrorNote>
      {!data && !error && <div className="h-60 animate-pulse rounded-xl bg-muted" />}
      {account && <Number account={account} data={data} busy={busy} run={run} />}
      {data && !data.ready && (
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="heading-card text-foreground">Almost ready</h2>
          <p className="mt-1 text-sm text-muted-foreground">Growthik Media must first switch on its connection with Meta on this server. After that, the button to connect your number appears here.</p>
        </section>
      )}
      {data?.ready && (!account || broken) && (
        data.may_connect
          ? <Connect data={data} busy={busy} run={run} onError={setFailed} />
          : <p className="text-sm text-muted-foreground">Only the owner or an admin of your organization can connect a number.</p>
      )}
    </div>
  );
}

function Number({ account, data, busy, run }: { account: WhatsAppAccount; data: Connection; busy: boolean; run: Run }) {
  const [pin, setPin] = useState("");
  const facts: [string, React.ReactNode][] = [
    ["Name on WhatsApp", <span key="n" translate="no">{account.name ?? "-"}</span>],
    ["Quality at Meta", quality[account.quality ?? ""] ?? "Not known yet"],
    ["Messages left this month", data.messages_left.toLocaleString()],
    ["Templates last read", account.templates_synced_at ? new Date(account.templates_synced_at).toLocaleString() : "Never"],
  ];

  return (
    <section className="space-y-5 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 translate="no" className="heading-card text-foreground">{account.phone}</h2>
        <Badge variant={account.status === "CONNECTED" ? "success" : "warning"}>
          {account.status === "CONNECTED" ? "Connected" : account.status === "PIN_NEEDED" ? "PIN needed" : "Not working"}
        </Badge>
      </div>
      {account.status === "ERROR" && <ErrorNote>{problemText(account.problem)}</ErrorNote>}

      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium text-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      {account.status === "PIN_NEEDED" && data.may_connect && (
        <form
          className="space-y-3 rounded-lg border border-border p-4"
          onSubmit={(e) => { e.preventDefault(); void run(() => whatsappService.register(pin)).then(() => setPin("")); }}
        >
          <Field label="PIN with 6 numbers" hint="If this number already has a two-step PIN on WhatsApp, enter that one. If not, choose a new PIN and keep it safe. We do not save it.">
            {(id) => <Input id={id} className="max-w-40" inputMode="numeric" autoComplete="off" pattern="[0-9]{6}" maxLength={6} required value={pin} onChange={(e) => setPin(e.target.value)} />}
          </Field>
          <Button type="submit" size="sm" disabled={busy}>Register the number</Button>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => void run(whatsappService.refreshAccount)}>Check again</Button>
        <Button size="sm" variant="outline" asChild>
          <a href="https://business.facebook.com/wa/manage/home/" target="_blank" rel="noreferrer">
            WhatsApp Manager <ExternalLink className="ms-1 h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
        {data.may_connect && (
          <Button
            size="sm" variant="outline" disabled={busy}
            onClick={() => window.confirm("Disconnect this number? Sending and receiving stops at once. Your chats and contacts stay here.") && void run(whatsappService.disconnect)}
          >
            Disconnect
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">Meta charges for messages separately. Add a card in WhatsApp Manager before your first broadcast.</p>
    </section>
  );
}

function Connect({ data, busy, run, onError }: { data: Connection; busy: boolean; run: Run; onError: (message: string) => void }) {
  const byHand = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    void run(() => whatsappService.connect({ waba_id: text("waba_id"), phone_number_id: text("phone_number_id"), token: text("token") }));
  };

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="heading-card text-foreground">Connect your WhatsApp number</h2>
        <p className="mt-1 text-sm text-muted-foreground">Sign in at Meta, choose your business and your number. It takes a few minutes.</p>
      </div>
      {data.one_click && (
        <ConnectWithMeta setup={data.one_click} disabled={busy} onError={onError} onDone={(result) => void run(() => whatsappService.connect(result))} />
      )}
      <details open={!data.one_click} className="rounded-lg border border-border p-4">
        <summary className="cursor-pointer text-sm font-medium text-foreground">Connect by hand</summary>
        <form onSubmit={byHand} autoComplete="off" className="mt-4 space-y-4">
          <p className="text-sm text-muted-foreground">You find these three in the Meta app, on the page WhatsApp, API setup.</p>
          <Field label="WhatsApp Business account ID">{(id) => <Input id={id} name="waba_id" inputMode="numeric" pattern="[0-9]{5,30}" required />}</Field>
          <Field label="Phone number ID">{(id) => <Input id={id} name="phone_number_id" inputMode="numeric" pattern="[0-9]{5,30}" required />}</Field>
          <Field label="Access token" hint="We store it encrypted and never show it again.">{(id) => <Input id={id} name="token" type="password" autoComplete="new-password" required />}</Field>
          <Button type="submit" size="sm" disabled={busy}>{busy ? "Please wait..." : "Connect"}</Button>
        </form>
      </details>
    </section>
  );
}
