"use client";

import { useCallback, useState } from "react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/useApi";
import { crmService, type ContactGroup } from "@/services/crmService";
import { whatsappService } from "@/services/whatsappService";

export default function WhatsAppGroups() {
  const [open, setOpen] = useState<ContactGroup | null>(null);
  const [version, setVersion] = useState(0);

  return (
    <>
      <ResourceScreen<ContactGroup>
        key={version}
        title="Groups"
        description="Put contacts in groups, such as buyers or new enquiries. You will choose a group when you send a broadcast."
        noun="group"
        load={crmService.listGroups}
        create={crmService.addGroup}
        remove={crmService.deleteGroup}
        action={{ label: () => "Choose contacts", run: async (row) => setOpen(row) }}
        searchText={(g) => g.name}
        fields={[{ name: "name", label: "Name", required: true, placeholder: "Buyers" }]}
        columns={[
          { label: "Name", own: true, render: (g) => g.name },
          { label: "Contacts", render: (g) => g.contacts.toLocaleString() },
        ]}
      />
      {open && <Members group={open} onClose={(changed) => { setOpen(null); if (changed) setVersion((v) => v + 1); }} />}
    </>
  );
}

function Members({ group, onClose }: { group: ContactGroup; onClose: (changed: boolean) => void }) {
  const load = useCallback(
    async () => {
      const [people, inside] = await Promise.all([whatsappService.listContacts(0, 500), crmService.groupContacts(group.id)]);
      return { people, inside: new Set(inside) };
    },
    [group.id],
  );
  const { data, error } = useApi(load);
  const [changes, setChanges] = useState<Record<number, boolean>>({});
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    const ids = (wanted: boolean) => Object.entries(changes).filter(([, on]) => on === wanted).map(([id]) => Number(id));
    try {
      await crmService.changeGroup(group.id, ids(true), ids(false));
      onClose(true);
    } catch (err: unknown) {
      setProblem(err instanceof Error ? err.message : "That did not work. Please try again.");
      setSaving(false);
    }
  };

  const shown = (data?.people ?? []).filter((c) => `${c.name ?? ""} ${c.phone ?? ""}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <Dialog open onOpenChange={() => onClose(false)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle translate="no">{group.name}</DialogTitle>
          <DialogDescription>Tick the people who belong in this group. The newest 500 contacts are shown. For more, use Import on the contacts screen.</DialogDescription>
        </DialogHeader>
        <ErrorNote>{problem ?? error}</ErrorNote>
        <Input type="search" aria-label="Search contacts" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <ul className="max-h-72 divide-y divide-border overflow-y-auto">
          {shown.map((c) => (
            <li key={c.id}>
              <label className="flex items-center gap-3 py-2.5 text-sm text-foreground">
                <input
                  type="checkbox"
                  className="h-4 w-4 shrink-0 accent-primary"
                  checked={changes[c.id] ?? data!.inside.has(c.id)}
                  onChange={(e) => setChanges({ ...changes, [c.id]: e.target.checked })}
                />
                <span translate="no" className="min-w-0 flex-1 truncate">{c.name || c.phone}</span>
                <span className="text-muted-foreground">{c.name ? c.phone : ""}</span>
              </label>
            </li>
          ))}
        </ul>
        {data && !shown.length && <p className="text-sm text-muted-foreground">No contacts found.</p>}
        <Button disabled={saving || !Object.keys(changes).length} onClick={() => void save()}>{saving ? "Saving..." : "Save group"}</Button>
      </DialogContent>
    </Dialog>
  );
}
