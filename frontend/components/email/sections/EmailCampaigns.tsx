"use client";

import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { useApi } from "@/hooks/useApi";
import { emailService, type EmailCampaign } from "@/services/emailService";

export default function EmailCampaigns() {
  const { data: lists } = useApi(emailService.listLists);
  const { data: templates } = useApi(emailService.listTemplates);

  return (
    <ResourceScreen<EmailCampaign>
      title="Email campaigns"
      description="Prepare campaigns as drafts. Bulk sending is not connected yet, so nothing goes out from here."
      noun="campaign"
      load={emailService.listCampaigns}
      create={emailService.createCampaign}
      searchText={(c) => `${c.name} ${c.subject} ${c.status}`}
      fields={[
        { name: "name", label: "Name", required: true, placeholder: "July newsletter" },
        { name: "subject", label: "Subject", required: true },
        { name: "list_id", label: "List", options: (lists ?? []).map((l) => ({ value: String(l.id), label: l.name })) },
        { name: "template_id", label: "Template", options: (templates ?? []).map((t) => ({ value: String(t.id), label: t.name })) },
        { name: "from_name", label: "From name" },
        { name: "from_email", label: "From email", type: "email" },
      ]}
      columns={[
        { label: "Name", own: true, render: (c) => c.name },
        { label: "Subject", own: true, render: (c) => c.subject },
        { label: "Status", render: (c) => c.status.toLowerCase() },
        { label: "Sent", render: (c) => c.sent_count.toLocaleString() },
        { label: "Opened", render: (c) => c.opened_count.toLocaleString() },
      ]}
    />
  );
}
