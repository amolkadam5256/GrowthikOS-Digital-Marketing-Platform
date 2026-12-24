"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCheck, Eye, MessageCircle, Send } from "lucide-react";
import { whatsappService, type WhatsAppStats, type WhatsAppBroadcast, type WhatsAppTemplate, type WhatsAppContact } from "@/services/whatsappService";
import { EmptyState } from "@/components/shared/PageHeader";

const fallbackStats: WhatsAppStats = {
  total_contacts: 0,
  total_broadcasts: 0,
  messages_sent: 0,
  delivered_rate: 0,
  read_rate: 0,
  failed_count: 0,
};

export default function WhatsAppOverview() {
  const [stats, setStats] = useState<WhatsAppStats | null>(null);
  const [broadcasts, setBroadcasts] = useState<WhatsAppBroadcast[]>([]);
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      whatsappService.getStats(),
      whatsappService.listBroadcasts(),
      whatsappService.listTemplates(),
      whatsappService.listContacts(),
    ])
      .then(([s, b, t, c]) => {
        if (!mounted) return;
        setStats(s);
        setBroadcasts(b);
        setTemplates(t);
        setContacts(c);
      })
      .catch((err: Error) => mounted && setError(err.message));
    return () => {
      mounted = false;
    };
  }, []);

  const data = stats ?? fallbackStats;
  const activeBroadcasts = broadcasts.filter((b) => b.status === "SCHEDULED" || b.status === "SENDING").length;
  const approvedTemplates = templates.filter((t) => t.status === "APPROVED").length;
  const optedInContacts = contacts.filter((c) => c.opt_in).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="heading-app text-foreground">WhatsApp Overview</h1>
          <p className="mt-1 text-sm text-foreground/60">
            Live message health, broadcasts, templates, and contact activity.
          </p>
        </div>
        <Link href="/tools/whatsapp/campaigns" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-600">
          <ArrowUpRight className="h-4 w-4" />
          Go to broadcasts
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive-text">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Messages Sent", value: data.messages_sent.toLocaleString(), icon: Send },
          { label: "Delivery Rate", value: `${data.delivered_rate}%`, icon: CheckCheck },
          { label: "Read Rate", value: `${data.read_rate}%`, icon: Eye },
          { label: "Opted-in Contacts", value: optedInContacts.toLocaleString(), icon: MessageCircle },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary-400">
                <item.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-foreground">{item.value}</p>
            <p className="mt-1 text-xs text-foreground/55">{item.label}</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="heading-card text-foreground">Platform Health</h2>
          <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-bold text-primary-400">
            API-backed
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-border bg-background p-4">
            <p className="text-xs text-foreground/55">Contacts</p>
            <p className="mt-1 text-xl font-bold text-foreground">{data.total_contacts.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-border bg-background p-4">
            <p className="text-xs text-foreground/55">Broadcasts</p>
            <p className="mt-1 text-xl font-bold text-foreground">{data.total_broadcasts.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-border bg-background p-4">
            <p className="text-xs text-foreground/55">Template Approval</p>
            <p className="mt-1 text-xl font-bold text-foreground">{approvedTemplates.toLocaleString()}</p>
          </div>
        </div>
      </section>

      <div>
        <section className="rounded-xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="heading-card text-foreground">Broadcasts</h2>
            <span className="text-xs text-foreground/50">{activeBroadcasts} active</span>
          </div>
          <div className="space-y-3">
            {broadcasts.slice(0, 4).map((broadcast) => (
              <div key={broadcast.id} className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-foreground" translate="no">{broadcast.name}</p>
                    <p className="text-xs text-foreground/55">{broadcast.status}</p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary-400">
                    {broadcast.sent_count}/{broadcast.total_recipients}
                  </span>
                </div>
              </div>
            ))}
            {broadcasts.length === 0 && <EmptyState title="No broadcasts yet" description="Create one from the Broadcasts page." />}
          </div>
        </section>

      </div>
    </div>
  );
}
