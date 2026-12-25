"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field, NativeSelect } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/useApi";
import { crmService, type Deal } from "@/services/crmService";
import { whatsappService } from "@/services/whatsappService";

const stages = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "qualified", label: "Interested" },
  { id: "proposal", label: "Price sent" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
];
const rupees = (value: number) => value.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const loadContacts = () => whatsappService.listContacts(0, 500);

export default function WhatsAppPipeline() {
  const { data, error, loading, reload } = useApi(crmService.listDeals);
  const { data: contacts } = useApi(loadContacts);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setProblem(null);
    try {
      await action();
      setAdding(false);
      reload();
    } catch (err: unknown) {
      setProblem(err instanceof Error ? err.message : "That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    void run(() => crmService.addDeal({
      title: form.get("title"), value: Number(form.get("value") || 0), contact_id: Number(form.get("contact")) || null,
    }));
  };

  const person = (deal: Deal) => {
    const contact = contacts?.find((c) => c.id === deal.contact_id);
    return contact && (contact.name || contact.phone);
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="heading-app text-foreground">Pipeline</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Every possible sale on one board. Drag a card, or change its stage in the list on the card.</p>
        </div>
        <Button size="sm" aria-expanded={adding} onClick={() => setAdding(!adding)}><Plus className="me-1 h-4 w-4" aria-hidden="true" /> Add deal</Button>
      </div>
      <ErrorNote>{problem ?? error}</ErrorNote>

      {adding && (
        <form onSubmit={add} className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-3">
          <Field label="What do they want?">{(id) => <Input id={id} name="title" required maxLength={160} placeholder="100 gift boxes" />}</Field>
          <Field label="Value in rupees">{(id) => <Input id={id} name="value" type="number" min={0} step="any" />}</Field>
          <Field label="Contact (optional)">
            {(id) => (
              <NativeSelect id={id} name="contact">
                <option value="">None</option>
                {contacts?.map((c) => <option key={c.id} value={c.id} translate="no">{c.name || c.phone}</option>)}
              </NativeSelect>
            )}
          </Field>
          <Button type="submit" disabled={busy} className="justify-self-start">Save deal</Button>
        </form>
      )}

      {loading ? <div className="h-60 animate-pulse rounded-xl bg-muted" /> : (
        <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stages.map((stage) => {
            const deals = (data ?? []).filter((d) => d.stage === stage.id);
            return (
              <section
                key={stage.id}
                aria-label={stage.label}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const id = Number(e.dataTransfer.getData("text/plain"));
                  if (data?.some((d) => d.id === id && d.stage !== stage.id)) void run(() => crmService.moveDeal(id, stage.id));
                }}
                className="min-w-0 rounded-xl border border-border bg-card p-3"
              >
                <div className="mb-3 flex items-baseline justify-between gap-2 px-1">
                  <h2 className="text-sm font-bold text-foreground">{stage.label} <span className="font-normal text-muted-foreground">{deals.length}</span></h2>
                  <p className="text-xs text-muted-foreground">{rupees(deals.reduce((sum, d) => sum + d.value, 0))}</p>
                </div>
                <ul className="space-y-2">
                  {deals.map((deal) => (
                    <li key={deal.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", String(deal.id))} className="cursor-grab space-y-2 rounded-lg border border-border bg-background p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p translate="no" className="min-w-0 break-words text-sm font-medium text-foreground">{deal.title}</p>
                        <button
                          type="button" aria-label="Delete deal" disabled={busy}
                          className="shrink-0 rounded p-1 text-muted-foreground hover:text-foreground"
                          onClick={() => { if (window.confirm("Delete this deal? This cannot be undone.")) void run(() => crmService.deleteDeal(deal.id)); }}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground"><span>{rupees(deal.value)}</span>{person(deal) && <span translate="no"> · {person(deal)}</span>}</p>
                      <NativeSelect aria-label="Stage" value={deal.stage} disabled={busy} className="h-8 text-xs" onChange={(e) => void run(() => crmService.moveDeal(deal.id, e.target.value))}>
                        {stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                      </NativeSelect>
                    </li>
                  ))}
                  {!deals.length && <li className="rounded-lg border border-dashed border-border p-3 text-center text-xs text-muted-foreground">Empty</li>}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
