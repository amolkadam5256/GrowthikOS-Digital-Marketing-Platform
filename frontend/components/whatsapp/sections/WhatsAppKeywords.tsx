"use client";

import { useState } from "react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Field } from "@/components/shared/Field";
import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { crmService, type KeywordReply } from "@/services/crmService";

const matches = [
  { value: "contains", label: "The message contains it" },
  { value: "starts", label: "The message starts with it" },
  { value: "exact", label: "The message is exactly this" },
];

export default function WhatsAppKeywords() {
  return (
    <div className="space-y-6">
      <ResourceScreen<KeywordReply>
        title="Keywords"
        description="When a customer writes a word, this answer goes out by itself. It starts working once WhatsApp is connected; until then you can test it below."
        noun="keyword"
        load={crmService.listKeywords}
        create={crmService.addKeyword}
        edit={{
          values: ({ keyword, match, reply }) => ({ keyword, match, reply }),
          save: (row, values) => crmService.changeKeyword(row.id, { ...values, active: row.active }),
        }}
        action={{
          label: (k) => (k.active ? "Turn off" : "Turn on"),
          run: ({ id, ...k }) => crmService.changeKeyword(id, { ...k, active: !k.active }),
        }}
        remove={crmService.deleteKeyword}
        searchText={(k) => `${k.keyword} ${k.reply}`}
        fields={[
          { name: "keyword", label: "Word", required: true, placeholder: "price" },
          { name: "match", label: "When", required: true, options: matches },
          { name: "reply", label: "Answer", type: "textarea", required: true },
        ]}
        columns={[
          { label: "Word", own: true, render: (k) => k.keyword },
          { label: "When", render: (k) => matches.find((m) => m.value === k.match)?.label },
          { label: "Answer", own: true, render: (k) => k.reply },
          { label: "Status", render: (k) => (k.active ? "On" : "Off") },
        ]}
      />
      <TryIt />
    </div>
  );
}

function TryIt() {
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState<KeywordReply | null | undefined>();
  const [error, setError] = useState<string | null>(null);

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setAnswer((await crmService.tryKeyword(text)).answer);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "That did not work. Please try again.");
    }
  };

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-5">
      <h2 className="heading-card text-foreground">Test it</h2>
      <form onSubmit={(e) => void ask(e)} className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1 basis-60">
          <Field label="Write like a customer">
            {(id) => <Input id={id} required maxLength={1000} value={text} onChange={(e) => { setText(e.target.value); setAnswer(undefined); }} />}
          </Field>
        </div>
        <Button type="submit">See the answer</Button>
      </form>
      <ErrorNote>{error}</ErrorNote>
      {answer && <p role="status" translate="no" className="whitespace-pre-wrap rounded-lg bg-primary/10 p-3 text-sm text-foreground">{answer.reply}</p>}
      {answer === null && <p role="status" className="text-sm text-muted-foreground">No keyword fits. A person from your team would answer.</p>}
    </section>
  );
}
