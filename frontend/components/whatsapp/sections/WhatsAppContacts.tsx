"use client";

import { useRouter } from "next/navigation";
import { ContactFile } from "@/components/whatsapp/ContactFile";
import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { Button } from "@/components/ui/button";
import { whatsappService, type WhatsAppContact } from "@/services/whatsappService";

const load = () => whatsappService.listContacts(0, 500);

export default function WhatsAppContacts() {
  const router = useRouter();

  return (
    <ResourceScreen<WhatsAppContact>
      title="WhatsApp contacts"
      description="People you can message on WhatsApp. Only add people who agreed to hear from you."
      noun="contact"
      load={load}
      create={whatsappService.createContact}
      tools={(reload) => <ContactFile onDone={reload} />}
      rowTools={(c, run, busy) => (
        <span className="inline-flex gap-2">
          {!c.opt_in && (
            <Button
              size="sm" variant="ghost" disabled={busy}
              onClick={() => window.confirm("Did this person clearly agree to get messages from you?") && run(() => whatsappService.noteConsent(c.id))}
            >
              They agreed
            </Button>
          )}
          <Button size="sm" variant="outline" disabled={busy} onClick={() => run(async () => router.push(`/tools/whatsapp/inbox?chat=${(await whatsappService.openChat(c.id)).id}`))}>
            Message
          </Button>
        </span>
      )}
      remove={whatsappService.deleteContact}
      searchText={(c) => `${c.phone ?? ""} ${c.name ?? ""} ${c.tags ?? ""}`}
      fields={[
        { name: "phone", label: "Phone", type: "tel", required: true, placeholder: "+91 98765 43210" },
        { name: "name", label: "Name" },
        { name: "tags", label: "Tags", placeholder: "customer, pune" },
      ]}
      columns={[
        { label: "Name", own: true, render: (c) => c.name },
        { label: "Phone", render: (c) => c.phone },
        { label: "Tags", own: true, render: (c) => c.tags },
        { label: "Consent", render: (c) => (c.opt_in ? "Opted in" : "Not agreed") },
      ]}
    />
  );
}
