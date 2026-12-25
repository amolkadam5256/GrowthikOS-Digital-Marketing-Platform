"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { Button } from "@/components/ui/button";
import { templateLanguages, templateStatus } from "@/lib/whatsapp";
import { whatsappService, type WhatsAppTemplate } from "@/services/whatsappService";

const create = ({ examples, ...values }: Record<string, string>) =>
  whatsappService.createTemplate({ ...values, examples: (examples ?? "").split("\n").map((line) => line.trim()).filter(Boolean) });

export default function WhatsAppTemplates() {
  return (
    <ResourceScreen<WhatsAppTemplate>
      title="WhatsApp templates"
      description="Write a message, then send it to Meta to be checked. Only approved templates can start a chat or go to many people."
      noun="template"
      load={whatsappService.listTemplates}
      every={30000}
      create={create}
      tools={(reload) => <Sync onDone={reload} />}
      remove={whatsappService.deleteTemplate}
      rowTools={(t, run, busy) => t.status === "DRAFT" && (
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run(() => whatsappService.sendTemplateToMeta(t.id))}>Send to Meta</Button>
      )}
      searchText={(t) => `${t.name} ${t.body} ${t.category}`}
      fields={[
        { name: "name", label: "Name in English letters", required: true, placeholder: "festival_offer" },
        {
          name: "category", label: "Category", required: true,
          options: [
            { value: "MARKETING", label: "Marketing" },
            { value: "UTILITY", label: "Utility" },
          ],
        },
        { name: "language", label: "Language", required: true, options: templateLanguages },
        { name: "body", label: "Message", type: "textarea", required: true, placeholder: "Hi {{1}}, ..." },
        { name: "examples", label: "Example for each {{1}}, {{2}}, one on each line", type: "textarea", placeholder: "Ravi" },
      ]}
      columns={[
        { label: "Name", own: true, render: (t) => t.name },
        { label: "Category", render: (t) => t.category.toLowerCase() },
        { label: "Language", render: (t) => t.language },
        { label: "Message", own: true, render: (t) => t.body },
        {
          label: "Status",
          render: (t) => (
            <span className="block whitespace-normal">
              {templateStatus[t.status] ?? t.status.toLowerCase()}
              {t.reason && <span translate="no" className="block min-w-40 text-xs text-muted-foreground">{t.reason}</span>}
            </span>
          ),
        },
      ]}
    />
  );
}

function Sync({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sync = async () => {
    setBusy(true);
    setError(null);
    try {
      await whatsappService.syncTemplates();
      onDone();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <Button size="sm" variant="outline" disabled={busy} onClick={() => void sync()}>
        <RefreshCw className="me-1 h-4 w-4" aria-hidden="true" /> {busy ? "Please wait..." : "Sync from Meta"}
      </Button>
      <ErrorNote>{error}</ErrorNote>
    </div>
  );
}
