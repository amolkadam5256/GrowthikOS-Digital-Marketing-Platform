"use client";

import Link from "next/link";
import { Mail, MousePointerClick, Send, Users } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { EmptyState, StatCard } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/useApi";
import { emailService } from "@/services/emailService";

export default function EmailOverview() {
  const { data: stats, error } = useApi(emailService.getStats);
  const { data: campaigns, loading } = useApi(emailService.listCampaigns);
  const show = (value?: number, suffix = "") => (value === undefined ? "-" : `${value.toLocaleString()}${suffix}`);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="heading-app text-foreground">Email overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">Contacts, campaigns and results for your organization.</p>
        </div>
        <Button asChild size="sm">
          <Link href="/tools/email/campaigns">Go to campaigns</Link>
        </Button>
      </div>
      <ErrorNote>{error}</ErrorNote>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Contacts" value={show(stats?.total_contacts)} detail={`${show(stats?.total_lists)} lists`} icon={Users} />
        <StatCard label="Emails sent" value={show(stats?.emails_sent)} detail={`${show(stats?.total_campaigns)} campaigns`} icon={Send} />
        <StatCard label="Open rate" value={show(stats?.open_rate, "%")} icon={Mail} />
        <StatCard label="Click rate" value={show(stats?.click_rate, "%")} icon={MousePointerClick} />
      </section>
      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="heading-card text-foreground">Recent campaigns</h2>
        {campaigns?.length ? (
          <ul className="mt-4 divide-y divide-border">
            {campaigns.slice(0, 5).map((campaign) => (
              <li key={campaign.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="min-w-0 truncate text-foreground" translate="no">{campaign.name}</span>
                <span className="text-muted-foreground">{campaign.status.toLowerCase()}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState className="py-10" title={loading ? "Loading..." : "No campaigns yet"} />
        )}
      </section>
    </div>
  );
}
