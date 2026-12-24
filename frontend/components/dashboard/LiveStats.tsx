"use client";

import { Mail, MessageCircle, Send, Users } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { StatCard } from "@/components/shared/PageHeader";
import { useApi } from "@/hooks/useApi";
import { emailService } from "@/services/emailService";
import { whatsappService } from "@/services/whatsappService";

const load = async () => {
  const [whatsapp, email] = await Promise.all([whatsappService.getStats(), emailService.getStats()]);
  return { whatsapp, email };
};

/** WhatsApp and email totals for the signed-in organization. */
export function LiveStats() {
  const { data, error } = useApi(load);
  const show = (value?: number) => value?.toLocaleString() ?? "-";

  return (
    <div className="space-y-4">
      <ErrorNote>{error}</ErrorNote>
      <section aria-label="Totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="WhatsApp messages sent" value={show(data?.whatsapp.messages_sent)} icon={MessageCircle} />
        <StatCard label="Emails sent" value={show(data?.email.emails_sent)} icon={Mail} />
        <StatCard
          label="Contacts"
          value={show(data ? data.whatsapp.total_contacts + data.email.total_contacts : undefined)}
          icon={Users}
        />
        <StatCard
          label="Campaigns"
          value={show(data ? data.whatsapp.total_broadcasts + data.email.total_campaigns : undefined)}
          icon={Send}
        />
      </section>
    </div>
  );
}
