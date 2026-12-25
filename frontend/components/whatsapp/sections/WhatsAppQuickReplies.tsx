"use client";

import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { crmService, type QuickReply } from "@/services/crmService";

export default function WhatsAppQuickReplies() {
  return (
    <ResourceScreen<QuickReply>
      title="Quick replies"
      description="Save answers you write often. They will open in the inbox when you type / once WhatsApp is connected."
      noun="quick reply"
      load={crmService.listQuickReplies}
      create={crmService.addQuickReply}
      edit={{ values: ({ shortcut, message }) => ({ shortcut, message }), save: (row, values) => crmService.changeQuickReply(row.id, values) }}
      remove={crmService.deleteQuickReply}
      searchText={(r) => `${r.shortcut} ${r.message}`}
      fields={[
        { name: "shortcut", label: "Shortcut", required: true, placeholder: "/price" },
        { name: "message", label: "Message", type: "textarea", required: true },
      ]}
      columns={[
        { label: "Shortcut", own: true, render: (r) => r.shortcut },
        { label: "Message", own: true, render: (r) => r.message },
      ]}
    />
  );
}
