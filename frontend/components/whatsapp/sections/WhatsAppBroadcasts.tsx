"use client";

import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { useApi } from "@/hooks/useApi";
import { whatsappService, type WhatsAppBroadcast } from "@/services/whatsappService";

const load = () => whatsappService.listBroadcasts();

export default function WhatsAppBroadcasts() {
  const { data: templates } = useApi(whatsappService.listTemplates);

  return (
    <ResourceScreen<WhatsAppBroadcast>
      title="Broadcasts"
      description="Prepare broadcasts as drafts. Nothing is sent until a WhatsApp Business account is connected."
      noun="broadcast"
      load={load}
      create={whatsappService.createBroadcast}
      searchText={(b) => `${b.name} ${b.status}`}
      fields={[
        { name: "name", label: "Name", required: true, placeholder: "Festival offer" },
        {
          name: "template_id", label: "Template",
          options: (templates ?? []).map((t) => ({ value: String(t.id), label: t.name })),
        },
      ]}
      columns={[
        { label: "Name", own: true, render: (b) => b.name },
        { label: "Status", render: (b) => b.status.toLowerCase() },
        { label: "Sent", render: (b) => b.sent_count.toLocaleString() },
        { label: "Read", render: (b) => b.read_count.toLocaleString() },
        { label: "Created", render: (b) => new Date(b.created_at).toLocaleDateString() },
      ]}
    />
  );
}
