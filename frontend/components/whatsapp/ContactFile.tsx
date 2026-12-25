"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { downloadText } from "@/lib/download";
import { crmService, type ImportResult } from "@/services/crmService";

const example = "phone,name,tags\n9876543210,Ravi,customer\n";
const problem = (err: unknown) => (err instanceof Error ? err.message : "That did not work. Please try again.");

/** Bring contacts in from Excel or Google Sheets, and take them out again. */
export function ContactFile({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  const show = (next: boolean) => {
    setOpen(next);
    setError(null);
    setResult(null);
  };

  const read = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const file = form.get("file") as File;
    setBusy(true);
    setError(null);
    try {
      if (file.size > 800_000) throw new Error("This file is too large. Split it into parts.");
      setResult(await crmService.importContacts(await file.text(), String(form.get("group") ?? "").trim()));
      onDone();
    } catch (err: unknown) {
      setError(problem(err));
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setBusy(true);
    try {
      downloadText("contacts.csv", (await crmService.exportContacts()).csv);
    } catch (err: unknown) {
      show(true);
      setError(problem(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => show(true)}>
        <Upload className="me-1 h-4 w-4" aria-hidden="true" /> Import
      </Button>
      <Button size="sm" variant="outline" disabled={busy} onClick={() => void save()}>
        <Download className="me-1 h-4 w-4" aria-hidden="true" /> Export
      </Button>
      <Dialog open={open} onOpenChange={show}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import contacts</DialogTitle>
            <DialogDescription>In Excel or Google Sheets, save your list as CSV. The first row needs a column named phone. Columns name and tags are optional.</DialogDescription>
          </DialogHeader>
          <ErrorNote>{error}</ErrorNote>
          {result ? (
            <div className="space-y-4">
              <dl role="status" className="grid grid-cols-3 gap-3 text-center">
                {[["Added", result.added], ["Already there", result.already_there], ["Wrong number", result.wrong]].map(([label, value]) => (
                  <div key={label} className="rounded-lg border border-border p-3">
                    <dd className="text-xl font-bold text-foreground">{value}</dd>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                  </div>
                ))}
              </dl>
              {result.wrong > 0 && <p className="text-sm text-muted-foreground">{`Check these rows in your file: ${result.wrong_rows.join(", ")}`}</p>}
              <Button onClick={() => show(false)}>Done</Button>
            </div>
          ) : (
            <form onSubmit={(e) => void read(e)} className="space-y-4">
              <Field label="CSV file">{(id) => <Input id={id} name="file" type="file" accept=".csv,text/csv" required />}</Field>
              <Field label="Put them in a group (optional)">{(id) => <Input id={id} name="group" maxLength={80} />}</Field>
              <label className="flex items-start gap-2 text-sm text-foreground">
                <input type="checkbox" required className="mt-1 h-4 w-4 accent-primary" />
                <span>These people agreed to get WhatsApp messages from us.</span>
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={busy}>{busy ? "Reading the file..." : "Import contacts"}</Button>
                <Button type="button" variant="outline" onClick={() => downloadText("example.csv", example)}>Example file</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
