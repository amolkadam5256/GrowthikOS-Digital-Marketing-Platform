"use client";

import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { useApi } from "@/hooks/useApi";
import { emailService, type EmailContact, type EmailList } from "@/services/emailService";

export default function EmailContacts() {
  const { data: lists, reload } = useApi(emailService.listLists);
  const listName = (id?: number | null) => lists?.find((list) => list.id === id)?.name;

  return (
    <div className="space-y-10">
      <ResourceScreen<EmailContact>
        title="Email contacts"
        description="Your subscribers. Only add people who agreed to get your emails."
        noun="contact"
        load={emailService.listContacts}
        create={emailService.createContact}
        remove={emailService.deleteContact}
        searchText={(c) => `${c.email} ${c.name ?? ""} ${c.tags ?? ""}`}
        fields={[
          { name: "email", label: "Email", type: "email", required: true, placeholder: "name@company.com" },
          { name: "name", label: "Name" },
          { name: "tags", label: "Tags", placeholder: "customer, pune" },
          { name: "list_id", label: "List", options: (lists ?? []).map((l) => ({ value: String(l.id), label: l.name })) },
        ]}
        columns={[
          { label: "Email", render: (c) => c.email },
          { label: "Name", own: true, render: (c) => c.name },
          { label: "List", own: true, render: (c) => listName(c.list_id) },
          { label: "Tags", own: true, render: (c) => c.tags },
          { label: "Status", render: (c) => (c.subscribed ? "Subscribed" : "Unsubscribed") },
        ]}
      />
      <ResourceScreen<EmailList>
        heading="h2"
        title="Email lists"
        description="Group contacts so a campaign can go to the right people."
        noun="list"
        load={emailService.listLists}
        create={emailService.createList}
        onChange={reload}
        searchText={(l) => `${l.name} ${l.description ?? ""}`}
        fields={[
          { name: "name", label: "Name", required: true, placeholder: "Newsletter" },
          { name: "description", label: "Description" },
        ]}
        columns={[
          { label: "Name", own: true, render: (l) => l.name },
          { label: "Description", own: true, render: (l) => l.description },
          { label: "Created", render: (l) => new Date(l.created_at).toLocaleDateString() },
        ]}
      />
    </div>
  );
}
