"use client";

import { useCallback, useState } from "react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { isFilled, TemplateValues, type Filled } from "@/components/whatsapp/TemplateValues";
import { useApi } from "@/hooks/useApi";
import { problemText } from "@/lib/whatsapp";
import { whatsappService, type WhatsAppBroadcast } from "@/services/whatsappService";

/** The last look before many people get a message. */
export function SendBroadcast({ broadcast, onClose }: { broadcast: WhatsAppBroadcast; onClose: (sent: boolean) => void }) {
  const load = useCallback(() => whatsappService.checkBroadcast(broadcast.id), [broadcast.id]);
  const { data: check, error } = useApi(load);
  const [filled, setFilled] = useState<Filled>({ values: [], noName: "" });
  const [later, setLater] = useState(false);
  const [at, setAt] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  const tooMany = check && check.people > check.left;
  const blocked = check && (problemText(check.problem) ?? (check.people === 0 ? problemText("nobody") : tooMany ? problemText("plan") : null));
  const complete = check && isFilled(check.variables, filled) && (!later || at);

  const send = async () => {
    setSending(true);
    setFailed(null);
    try {
      await whatsappService.sendBroadcast(broadcast.id, {
        values: check!.variables.length ? filled.values : [], no_name: filled.noName || null, at: later ? new Date(at).toISOString() : null,
      });
      onClose(true);
    } catch (err: unknown) {
      setFailed(err instanceof Error ? err.message : "That did not work. Please try again.");
      setSending(false);
    }
  };

  return (
    <Dialog open onOpenChange={() => onClose(false)}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle translate="no">{broadcast.name}</DialogTitle>
          <DialogDescription>Check everything once more. A message that has left cannot be called back.</DialogDescription>
        </DialogHeader>
        <ErrorNote>{failed ?? error ?? blocked}</ErrorNote>
        {check && (
          <>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-border p-3">
                <dt className="text-muted-foreground">People who will get it</dt>
                <dd className="text-lg font-bold text-foreground">{check.people.toLocaleString()}</dd>
              </div>
              <div className="rounded-lg border border-border p-3">
                <dt className="text-muted-foreground">Messages left this month</dt>
                <dd className="text-lg font-bold text-foreground">{check.left.toLocaleString()}</dd>
              </div>
            </dl>
            {!blocked && (
              <>
                <TemplateValues body={check.body} variables={check.variables} filled={filled} onChange={setFilled} />
                <fieldset className="space-y-2 text-sm text-foreground">
                  <legend className="mb-1.5 font-medium">When</legend>
                  <label className="flex items-center gap-2"><input type="radio" name="when" className="accent-primary" checked={!later} onChange={() => setLater(false)} /> Now</label>
                  <label className="flex items-center gap-2"><input type="radio" name="when" className="accent-primary" checked={later} onChange={() => setLater(true)} /> Later</label>
                </fieldset>
                {later && <Field label="Date and time">{(id) => <Input id={id} type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} />}</Field>}
                <p className="text-xs text-muted-foreground">Meta charges your card for these messages separately from your plan.</p>
                <Button disabled={sending || !complete} onClick={() => void send()}>
                  {sending ? "Please wait..." : later ? "Plan this broadcast" : `Send to ${check.people.toLocaleString()} people`}
                </Button>
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
