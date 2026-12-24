"use client";

import { useEffect, useState } from "react";
import { Download, Filter, MessageCircle, Plus, Search, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { whatsappService, type WhatsAppContact } from "@/services/whatsappService";
import { EmptyState } from "@/components/shared/PageHeader";

export default function WhatsAppContacts() {
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    whatsappService
      .listContacts()
      .then((data) => mounted && setContacts(data))
      .catch((err: Error) => mounted && setError(err.message))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = contacts.filter((contact) => {
    const q = searchQuery.toLowerCase();
    return (
      contact.phone.toLowerCase().includes(q) ||
      (contact.name ?? "").toLowerCase().includes(q) ||
      (contact.tags ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="heading-app text-foreground">WhatsApp Contacts</h1>
          <p className="mt-1 text-sm text-foreground/60">
            Live contacts from the WhatsApp CRM store.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-bold text-foreground/70 transition hover:bg-accent">
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-bold text-foreground/70 transition hover:bg-accent">
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white transition hover:bg-primary-600">
            <Plus className="h-3.5 w-3.5" />
            Add Contact
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive-text">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search contacts by name, phone, or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/50"
            />
          </div>
          <button className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground/70 transition hover:bg-accent">
            <Filter className="h-3.5 w-3.5" />
            Filters
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="border-b border-border px-5 py-3 text-sm text-foreground/60">
          {loading ? "Loading contacts..." : `${filtered.length} contacts`}
        </div>
        {filtered.length > 0 ? (
          <div className="divide-y divide-border">
            {filtered.map((contact) => (
              <div key={contact.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary-400">
                    {(contact.name ?? contact.phone).charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{contact.name ?? contact.phone}</p>
                    <p className="text-xs text-foreground/55">{contact.phone}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-foreground/70">{contact.opt_in ? "Opted in" : "Opt-out"}</p>
                  <p className="text-xs text-foreground/50">{contact.tags ?? "No tags"}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8">
            <EmptyState
              icon={MessageCircle}
              title={loading ? "Loading contacts" : "No contacts found"}
              description={loading ? "Fetching contacts from the backend..." : "Create or import contacts to populate this inbox view."}
            />
          </div>
        )}
      </div>
    </div>
  );
}
