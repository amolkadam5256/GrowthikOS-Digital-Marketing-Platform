"use client";

import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { whatsappService, type WhatsAppContact } from "@/services/whatsappService";

const load = () => whatsappService.listContacts(0, 500);

export default function WhatsAppContacts() {
  return (
    <ResourceScreen<WhatsAppContact>
      title="WhatsApp contacts"
      description="People you can message on WhatsApp. Only add people who agreed to hear from you."
      noun="contact"
      load={load}
      create={whatsappService.createContact}
      remove={whatsappService.deleteContact}
      searchText={(c) => `${c.phone} ${c.name ?? ""} ${c.tags ?? ""}`}
      fields={[
        { name: "phone", label: "Phone", type: "tel", required: true, placeholder: "+91 98765 43210" },
        { name: "name", label: "Name" },
        { name: "tags", label: "Tags", placeholder: "customer, pune" },
      ]}
      columns={[
        { label: "Name", own: true, render: (c) => c.name },
        { label: "Phone", render: (c) => c.phone },
        { label: "Tags", own: true, render: (c) => c.tags },
        { label: "Consent", render: (c) => (c.opt_in ? "Opted in" : "Opted out") },
      ]}
    />
  );
}
