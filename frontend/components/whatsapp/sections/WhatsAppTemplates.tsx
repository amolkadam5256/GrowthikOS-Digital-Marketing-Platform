"use client";

import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { whatsappService, type WhatsAppTemplate } from "@/services/whatsappService";

export default function WhatsAppTemplates() {
  return (
    <ResourceScreen<WhatsAppTemplate>
      title="WhatsApp templates"
      description="Write and save message templates here. They are not sent to Meta for approval until a WhatsApp Business account is connected."
      noun="template"
      load={whatsappService.listTemplates}
      create={whatsappService.createTemplate}
      searchText={(t) => `${t.name} ${t.body} ${t.category}`}
      fields={[
        { name: "name", label: "Name", required: true, placeholder: "festival_offer" },
        {
          name: "category", label: "Category", required: true,
          options: [
            { value: "MARKETING", label: "Marketing" },
            { value: "UTILITY", label: "Utility" },
            { value: "AUTHENTICATION", label: "Authentication" },
          ],
        },
        {
          name: "language", label: "Language", required: true,
          options: [
            { value: "en", label: "English" },
            { value: "hi", label: "Hindi" },
            { value: "mr", label: "Marathi" },
          ],
        },
        { name: "body", label: "Message", type: "textarea", required: true, placeholder: "Hi {{1}}, ..." },
      ]}
      columns={[
        { label: "Name", own: true, render: (t) => t.name },
        { label: "Category", render: (t) => t.category.toLowerCase() },
        { label: "Language", render: (t) => t.language },
        { label: "Message", own: true, render: (t) => t.body },
        { label: "Status", render: (t) => t.status.toLowerCase() },
      ]}
    />
  );
}
