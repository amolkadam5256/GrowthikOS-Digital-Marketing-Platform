"use client";

import { useState } from "react";
import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { Button } from "@/components/ui/button";
import { SendBroadcast } from "@/components/whatsapp/SendBroadcast";
import { useApi } from "@/hooks/useApi";
import { broadcastStatus, problemText } from "@/lib/whatsapp";
import { crmService } from "@/services/crmService";
import { whatsappService, type WhatsAppBroadcast } from "@/services/whatsappService";

const load = () => whatsappService.listBroadcasts();

export default function WhatsAppBroadcasts() {
  const { data: templates } = useApi(whatsappService.listTemplates);
  const { data: groups } = useApi(crmService.listGroups);
  const [open, setOpen] = useState<WhatsAppBroadcast | null>(null);
  const [version, setVersion] = useState(0);

  return (
    <>
      <ResourceScreen<WhatsAppBroadcast>
        key={version}
        title="Broadcasts"
        description="Send one approved template to many people who agreed to hear from you. Save it first, then press Send to check and start it."
        noun="broadcast"
        load={load}
        every={5000}
        create={whatsappService.createBroadcast}
        searchText={(b) => `${b.name} ${b.status}`}
        fields={[
          { name: "name", label: "Name", required: true, placeholder: "Festival offer" },
          {
            name: "template_id", label: "Template", required: true,
            options: (templates ?? []).filter((t) => !t.problem).map((t) => ({ value: String(t.id), label: `${t.name} (${t.language})` })),
          },
          { name: "group_id", label: "Group", empty: "Everyone who agreed", options: (groups ?? []).map((g) => ({ value: String(g.id), label: g.name })) },
        ]}
        rowTools={(b, run, busy) => (
          <span className="inline-flex gap-2">
            {(b.status === "DRAFT" || b.status === "FAILED") && <Button size="sm" disabled={busy} onClick={() => setOpen(b)}>Send</Button>}
            {b.status === "PAUSED" && <Button size="sm" disabled={busy} onClick={() => run(() => whatsappService.resumeBroadcast(b.id))}>Continue</Button>}
            {["SCHEDULED", "SENDING", "PAUSED"].includes(b.status) && (
              <Button
                size="sm" variant="outline" disabled={busy}
                onClick={() => window.confirm("Stop this broadcast? People who have not got it yet will not get it.") && run(() => whatsappService.stopBroadcast(b.id))}
              >
                Stop
              </Button>
            )}
          </span>
        )}
        columns={[
          { label: "Name", own: true, render: (b) => b.name },
          {
            label: "Status",
            render: (b) => (
              <span className="block whitespace-normal">
                {broadcastStatus[b.status] ?? b.status}
                {b.status === "SCHEDULED" && b.scheduled_at && <span translate="no" className="block text-xs text-muted-foreground">{new Date(b.scheduled_at).toLocaleString()}</span>}
                {b.problem && <span className="block min-w-48 text-xs text-warning">{problemText(b.problem)}</span>}
              </span>
            ),
          },
          { label: "People", render: (b) => b.total_recipients.toLocaleString() },
          { label: "Sent", render: (b) => b.sent_count.toLocaleString() },
          { label: "Delivered", render: (b) => b.delivered_count.toLocaleString() },
          { label: "Read", render: (b) => b.read_count.toLocaleString() },
          { label: "Failed", render: (b) => b.failed_count.toLocaleString() },
        ]}
      />
      {open && <SendBroadcast broadcast={open} onClose={(sent) => { setOpen(null); if (sent) setVersion((v) => v + 1); }} />}
    </>
  );
}
