"use client";

import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { emailService, type EmailTemplate } from "@/services/emailService";

export default function EmailTemplates() {
  return (
    <ResourceScreen<EmailTemplate>
      title="Email templates"
      description="Save the emails you reuse, then pick one when you create a campaign."
      noun="template"
      load={emailService.listTemplates}
      create={emailService.createTemplate}
      searchText={(t) => `${t.name} ${t.subject ?? ""}`}
      fields={[
        { name: "name", label: "Name", required: true, placeholder: "Welcome email" },
        { name: "subject", label: "Subject" },
        { name: "preview_text", label: "Preview text" },
        { name: "html_body", label: "Content (HTML or plain text)", type: "textarea" },
      ]}
      columns={[
        { label: "Name", own: true, render: (t) => t.name },
        { label: "Subject", own: true, render: (t) => t.subject },
        { label: "Preview", render: (t) => t.preview_text },
        { label: "Created", render: (t) => new Date(t.created_at).toLocaleDateString() },
      ]}
    />
  );
}
