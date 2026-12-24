"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Settings2,
  Shield,
  Mail,
  Server,
  Webhook,
  Ban,
  CheckCircle2,
  AlertTriangle,
  Copy,
  RefreshCw,
  Plus,
  Trash2,
  ExternalLink,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

type Tab = "sender" | "authentication" | "providers" | "webhooks" | "suppression" | "compliance";

const tabs: { id: Tab; label: string; icon: typeof Settings2 }[] = [
  { id: "sender", label: "Sender Identity", icon: Mail },
  { id: "authentication", label: "Authentication", icon: Shield },
  { id: "providers", label: "API Providers", icon: Server },
  { id: "webhooks", label: "Webhooks", icon: Webhook },
  { id: "suppression", label: "Suppression", icon: Ban },
  { id: "compliance", label: "Compliance", icon: Lock },
];

const dnsRecords = [
  {
    type: "SPF",
    host: "@",
    value: "v=spf1 include:_spf.google.com include:sendgrid.net ~all",
    status: "valid",
    ttl: "3600s",
  },
  {
    type: "DKIM",
    host: "s1._domainkey.growthikmedia.com",
    value: "v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQ...",
    status: "valid",
    ttl: "3600s",
  },
  {
    type: "DMARC",
    host: "_dmarc.growthikmedia.com",
    value: "v=DMARC1; p=quarantine; rua=mailto:reports@growthikmedia.com; pct=100",
    status: "valid",
    ttl: "3600s",
  },
  {
    type: "MX",
    host: "@",
    value: "mail.growthikmedia.com (priority: 10)",
    status: "valid",
    ttl: "3600s",
  },
];

const providers = [
  {
    name: "SendGrid",
    status: "connected",
    sentThisMonth: 84200,
    limit: 100000,
    color: "bg-primary",
  },
  {
    name: "Amazon SES",
    status: "connected",
    sentThisMonth: 34220,
    limit: 62000,
    color: "bg-muted-foreground",
  },
  {
    name: "Mailgun",
    status: "disconnected",
    sentThisMonth: 0,
    limit: 50000,
    color: "bg-primary",
  },
];

const webhookEvents = [
  { event: "email.sent", url: "https://api.growthikmedia.com/webhooks/email/sent", active: true },
  { event: "email.delivered", url: "https://api.growthikmedia.com/webhooks/email/delivered", active: true },
  { event: "email.opened", url: "https://api.growthikmedia.com/webhooks/email/opened", active: true },
  { event: "email.clicked", url: "https://api.growthikmedia.com/webhooks/email/clicked", active: true },
  { event: "email.bounced", url: "https://api.growthikmedia.com/webhooks/email/bounced", active: true },
  { event: "email.complained", url: "https://api.growthikmedia.com/webhooks/email/complained", active: false },
  { event: "email.unsubscribed", url: "https://api.growthikmedia.com/webhooks/email/unsub", active: true },
];

const suppressionEntries = [
  { email: "user1@example.com", reason: "Hard bounce", addedAt: "2 days ago" },
  { email: "user2@example.com", reason: "Spam complaint", addedAt: "1 week ago" },
  { email: "user3@example.com", reason: "Manual", addedAt: "2 weeks ago" },
  { email: "user4@example.com", reason: "Hard bounce", addedAt: "3 weeks ago" },
  { email: "user5@example.com", reason: "Unsubscribe", addedAt: "1 month ago" },
];

export default function EmailSettings() {
  const [activeTab, setActiveTab] = useState<Tab>("sender");
  const [showApiKey, setShowApiKey] = useState(false);
  const [fromName, setFromName] = useState("Growthik Media");
  const [fromEmail, setFromEmail] = useState("noreply@growthikmedia.com");
  const [replyTo, setReplyTo] = useState("support@growthikmedia.com");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="heading-app text-foreground">Email Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure sender identity, DNS authentication, API providers, webhooks & compliance
        </p>
      </div>

      {/* Tab Bar */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-border bg-surface p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition",
              activeTab === tab.id
                ? "bg-primary/15 text-primary-400"
                : "text-muted-foreground hover:bg-surface hover:text-foreground/80",
            )}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "sender" && (
        <section className="rounded-xl border border-border bg-surface p-6">
          <h2 className="heading-card text-foreground mb-1">Sender Identity</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Configure the &ldquo;From&rdquo; name and email address recipients will see
          </p>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-2">
                From Name
              </label>
              <input
                type="text"
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-2">
                From Email
              </label>
              <input
                type="email"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-2">
                Reply-To Address
              </label>
              <input
                type="email"
                value={replyTo}
                onChange={(e) => setReplyTo(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-2">
                Sending Domain
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/[0.04] px-4 py-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary-400 shrink-0" />
                <span className="text-sm text-foreground/80 flex-1">growthikmedia.com</span>
                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-2xs font-bold uppercase text-primary-400">
                  Verified
                </span>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="mt-6 rounded-lg border border-border bg-surface p-4">
            <p className="text-2xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Email Preview
            </p>
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-800 font-bold text-white">
                {fromName.charAt(0) || "G"}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-foreground">{fromName || "Sender"}</span>
                  <span className="text-xs text-muted-foreground">&lt;{fromEmail}&gt;</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">Subject: Your weekly newsletter...</p>
                <p className="text-xs text-muted-foreground mt-1">Reply-To: {replyTo}</p>
              </div>
            </div>
          </div>

          {/* Save */}
          <div className="mt-6 flex justify-end">
            <button className="rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-600">
              Save Changes
            </button>
          </div>
        </section>
      )}

      {activeTab === "authentication" && (
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between mb-1">
            <h2 className="heading-card text-foreground">DNS Authentication</h2>
            <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-muted-foreground transition hover:bg-surface">
              <RefreshCw className="h-3 w-3" />
              Re-check DNS
            </button>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            SPF, DKIM, DMARC & MX records for domain authentication
          </p>

          {/* Status banner */}
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/[0.06] p-4">
            <Shield className="h-5 w-5 text-primary-400 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground">All DNS records valid</p>
              <p className="text-xs text-muted-foreground">
                Your domain is properly authenticated. Emails will pass SPF, DKIM & DMARC checks.
              </p>
            </div>
            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary-400">
              4/4 Passed
            </span>
          </div>

          {/* DNS Records */}
          <div className="space-y-3">
            {dnsRecords.map((record) => (
              <div
                key={record.type}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-primary/15 px-2 py-1 text-2xs font-bold uppercase text-primary-400">
                      {record.type}
                    </span>
                    <span className="text-sm font-bold text-foreground/80">{record.host}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">TTL: {record.ttl}</span>
                    <span
                      className={cn(
                        "flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-2xs font-bold uppercase",
                        record.status === "valid"
                          ? "bg-primary/15 text-primary-400"
                          : "bg-warning/15 text-muted-foreground",
                      )}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {record.status}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 truncate rounded-lg bg-black/30 px-3 py-2 text-xs text-muted-foreground">
                    {record.value}
                  </code>
                  <button
                    className="shrink-0 rounded-lg border border-border p-2 text-muted-foreground hover:bg-surface hover:text-foreground/80 transition"
                    aria-label="Copy DNS record"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "providers" && (
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="heading-card text-foreground">API Providers</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Manage your email sending providers and API keys
              </p>
            </div>
            <button className="flex items-center gap-2 rounded-lg bg-primary/15 px-4 py-2 text-sm font-bold text-primary-400 transition hover:bg-primary/25">
              <Plus className="h-4 w-4" />
              Add Provider
            </button>
          </div>

          {/* API Key */}
          <div className="mb-6 rounded-lg border border-border bg-surface p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-muted-foreground">SendGrid API Key</label>
              <button
                onClick={() => setShowApiKey(!showApiKey)}
                className="text-xs text-muted-foreground hover:text-foreground/80 transition"
              >
                {showApiKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded-lg bg-black/30 px-3 py-2 text-xs text-muted-foreground">
                {showApiKey ? "SG.xxxxxxxx.yyyyyyyyyyyyyyyy" : "••••••••••••••••••••••••"}
              </code>
              <button className="shrink-0 rounded-lg border border-border p-2 text-muted-foreground hover:bg-surface hover:text-foreground/80 transition">
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Providers list */}
          <div className="space-y-3">
            {providers.map((p) => (
              <div
                key={p.name}
                className="flex items-center gap-4 rounded-lg border border-border bg-surface p-4"
              >
                <span className={cn("h-2.5 w-2.5 rounded-full", p.color)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">{p.name}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-2xs font-bold uppercase",
                        p.status === "connected"
                          ? "bg-primary/15 text-primary-400"
                          : "bg-surface-strong text-muted-foreground",
                      )}
                    >
                      {p.status}
                    </span>
                  </div>
                  {p.status === "connected" && (
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">
                        {p.sentThisMonth.toLocaleString()} / {p.limit.toLocaleString()} sent
                      </span>
                      <div className="h-1.5 w-32 rounded-full bg-surface-strong overflow-hidden">
                        <div
                          className={cn("h-full rounded-full", p.color)}
                          style={{ width: `${(p.sentThisMonth / p.limit) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-muted-foreground">
                        {Math.round((p.sentThisMonth / p.limit) * 100)}%
                      </span>
                    </div>
                  )}
                </div>
                <button className="text-muted-foreground hover:text-muted-foreground transition">
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "webhooks" && (
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="heading-card text-foreground">Webhook Endpoints</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Receive real-time event notifications for email activity
              </p>
            </div>
            <button className="flex items-center gap-2 rounded-lg bg-primary/15 px-4 py-2 text-sm font-bold text-primary-400 transition hover:bg-primary/25">
              <Plus className="h-4 w-4" />
              Add Webhook
            </button>
          </div>

          <div className="space-y-2">
            {webhookEvents.map((wh) => (
              <div
                key={wh.event}
                className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3"
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    wh.active ? "bg-primary-400 animate-pulse" : "bg-surface-strong",
                  )}
                />
                <div className="flex-1 min-w-0">
                  <code className="text-xs font-bold text-primary-400">{wh.event}</code>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">{wh.url}</p>
                </div>
                <button
                  className={cn(
                    "relative h-5 w-9 rounded-full transition",
                    wh.active ? "bg-primary" : "bg-surface-strong",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                      wh.active ? "translate-x-4" : "translate-x-0.5",
                    )}
                  />
                </button>
              </div>
            ))}
          </div>

          {/* Signing secret */}
          <div className="mt-6 rounded-lg border border-border bg-surface p-4">
            <label className="block text-xs font-bold text-muted-foreground mb-2">
              Webhook Signing Secret
            </label>
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded-lg bg-black/30 px-3 py-2 text-xs text-muted-foreground">
                whsec_xxxxxxxxxxxxxxxxxxxxxxxx
              </code>
              <button className="shrink-0 rounded-lg border border-border p-2 text-muted-foreground hover:bg-surface hover:text-foreground/80 transition">
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Used to verify webhook payloads via HMAC-SHA256 signature
            </p>
          </div>
        </section>
      )}

      {activeTab === "suppression" && (
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="heading-card text-foreground">Suppression List</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Emails that will never receive campaigns (bounces, complaints, unsubscribes)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground transition hover:bg-surface">
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
              <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground transition hover:bg-surface">
                Import
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="mb-6 grid grid-cols-3 gap-3">
            {[
              { label: "Hard Bounces", count: 142, color: "text-primary-400" },
              { label: "Spam Complaints", count: 38, color: "text-muted-foreground" },
              { label: "Unsubscribes", count: 1086, color: "text-muted-foreground" },
            ].map((s) => (
              <div key={s.label} className="rounded-lg border border-border bg-surface p-3 text-center">
                <p className={cn("text-xl font-bold", s.color)}>{s.count}</p>
                <p className="text-2xs text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Entries */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Email
                  </th>
                  <th className="pb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Reason
                  </th>
                  <th className="pb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Added
                  </th>
                  <th className="pb-2 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {suppressionEntries.map((entry) => (
                  <tr key={entry.email}>
                    <td className="py-3 text-sm text-foreground/80">{entry.email}</td>
                    <td className="py-3 text-sm text-muted-foreground">{entry.reason}</td>
                    <td className="py-3 text-xs text-muted-foreground">{entry.addedAt}</td>
                    <td className="py-3 text-right">
                      <button className="text-muted-foreground hover:text-primary-400 transition">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "compliance" && (
        <section className="space-y-6">
          {/* GDPR / CAN-SPAM */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center gap-2 mb-1">
              <Lock className="h-4 w-4 text-primary-400" />
              <h2 className="heading-card text-foreground">Compliance Settings</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              GDPR, CAN-SPAM Act, and email marketing regulations
            </p>

            <div className="space-y-4">
              {/* Toggle items */}
              {[
                {
                  label: "Double Opt-In",
                  desc: "Require email confirmation before adding subscribers to lists",
                  enabled: true,
                },
                {
                  label: "Unsubscribe Link (Required)",
                  desc: "Automatically insert unsubscribe link in every campaign email",
                  enabled: true,
                  required: true,
                },
                {
                  label: "Physical Mailing Address",
                  desc: "Include postal address in footer (CAN-SPAM requirement)",
                  enabled: true,
                  required: true,
                },
                {
                  label: "Honor Unsubscribe Within 10 Days",
                  desc: "Process unsubscribe requests within 10 business days",
                  enabled: true,
                  required: true,
                },
                {
                  label: "Track Opens & Clicks",
                  desc: "Include tracking pixel and redirect links for analytics",
                  enabled: true,
                },
                {
                  label: "GDPR Consent Banner",
                  desc: "Show consent checkbox on all signup forms",
                  enabled: true,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-lg border border-border bg-surface p-4"
                >
                  <div className="flex-1 min-w-0 mr-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground">{item.label}</span>
                      {item.required && (
                        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-2xs font-bold uppercase text-primary-400">
                          Required
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                  </div>
                  <button
                    className={cn(
                      "relative h-6 w-11 shrink-0 rounded-full transition",
                      item.enabled ? "bg-primary" : "bg-surface-strong",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                        item.enabled ? "translate-x-5" : "translate-x-0.5",
                      )}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Data retention */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="heading-card text-foreground mb-1">Data Retention</h2>
            <p className="text-sm text-muted-foreground mb-6">
              How long to keep engagement data and campaign archives
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-2">
                  Engagement Data
                </label>
                <select className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary/50">
                  <option>90 days</option>
                  <option>1 year</option>
                  <option>2 years</option>
                  <option>Indefinite</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-2">
                  Campaign Archives
                </label>
                <select className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary/50">
                  <option>1 year</option>
                  <option>3 years</option>
                  <option>5 years</option>
                  <option>Indefinite</option>
                </select>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
