"use client";

import { cn } from "@/lib/utils";
import {
  Mail,
  Send,
  Eye,
  MousePointerClick,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  AlertTriangle,
  Workflow,
  CheckCircle2,
  Zap,
} from "lucide-react";

const stats = [
  {
    label: "Emails Sent",
    value: "118,420",
    change: "+12.4%",
    trend: "up" as const,
    icon: Send,
    detail: "This billing cycle",
  },
  {
    label: "Open Rate",
    value: "38.4%",
    change: "+3.1%",
    trend: "up" as const,
    icon: Eye,
    detail: "Above industry avg (21%)",
  },
  {
    label: "Click Rate",
    value: "6.9%",
    change: "-0.8%",
    trend: "down" as const,
    icon: MousePointerClick,
    detail: "Slightly below target (7.5%)",
  },
  {
    label: "Bounce Rate",
    value: "1.2%",
    change: "-0.3%",
    trend: "up" as const,
    icon: Mail,
    detail: "Well below threshold (5%)",
  },
];

const dailyVolume = [
  { day: "Mon", sent: 18200, delivered: 17980, opened: 7100, clicked: 1240 },
  { day: "Tue", sent: 21500, delivered: 21200, opened: 8400, clicked: 1520 },
  { day: "Wed", sent: 14800, delivered: 14650, opened: 5200, clicked: 890 },
  { day: "Thu", sent: 22300, delivered: 22100, opened: 9100, clicked: 1680 },
  { day: "Fri", sent: 19600, delivered: 19400, opened: 7800, clicked: 1310 },
  { day: "Sat", sent: 11200, delivered: 11080, opened: 3900, clicked: 620 },
  { day: "Sun", sent: 10820, delivered: 10690, opened: 3700, clicked: 580 },
];

const activeCampaigns = [
  {
    name: "Monsoon Collection Launch",
    status: "running",
    sent: 24600,
    total: 42000,
    openRate: "42.1%",
    clickRate: "8.3%",
  },
  {
    name: "Weekend Flash Sale",
    status: "scheduled",
    sent: 0,
    total: 18500,
    openRate: "-",
    clickRate: "-",
  },
  {
    name: "Newsletter Weekly Digest",
    status: "completed",
    sent: 32000,
    total: 32000,
    openRate: "36.8%",
    clickRate: "6.2%",
  },
  {
    name: "Re-engagement Series",
    status: "running",
    sent: 8400,
    total: 15000,
    openRate: "28.5%",
    clickRate: "4.1%",
  },
];

const automations = [
  {
    name: "Welcome Series",
    status: "active",
    enrolled: 1240,
    today: 32,
    steps: 5,
  },
  {
    name: "Abandoned Cart Recovery",
    status: "active",
    enrolled: 386,
    today: 18,
    steps: 3,
  },
  {
    name: "Birthday Discount",
    status: "active",
    enrolled: 89,
    today: 4,
    steps: 1,
  },
  {
    name: "Post-Purchase Nurture",
    status: "paused",
    enrolled: 0,
    today: 0,
    steps: 4,
  },
];

const deliverabilityChecks = [
  {
    label: "SPF Record",
    status: "valid",
    detail: "v=spf1 include:_spf.google.com ~all",
  },
  {
    label: "DKIM Signature",
    status: "valid",
    detail: "1024-bit key, rotated 12 days ago",
  },
  {
    label: "DMARC Policy",
    status: "valid",
    detail: "p=quarantine; rua=reports@growthikmedia.com",
  },
  {
    label: "Sender Reputation",
    status: "good",
    detail: "Score: 8.7/10 — Warmup active",
  },
];

const recentAlerts = [
  {
    message: "Bounce rate spiked to 2.1% on 'Flash Sale' campaign",
    time: "1 hour ago",
    severity: "warning",
  },
  {
    message: "DKIM key rotation recommended in 18 days",
    time: "3 hours ago",
    severity: "info",
  },
  {
    message: "Gmail tab categorization: 89% Primary, 8% Promotions",
    time: "Yesterday",
    severity: "info",
  },
];

export default function EmailOverview() {
  const maxSent = Math.max(...dailyVolume.map((d) => d.sent));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-app text-foreground">Email Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Volume, engagement, deliverability, and automation status
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary/15 px-4 py-2 text-sm font-bold text-primary-400 transition hover:bg-primary/25">
          <ArrowUpRight className="h-4 w-4" />
          View Full Report
        </button>
      </div>

      {/* Stats Grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-surface p-5"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
                <stat.icon className="h-4 w-4 text-primary-400" />
              </span>
              <span
                className={cn(
                  "flex items-center gap-1 text-xs font-bold",
                  stat.trend === "up" ? "text-primary-400" : "text-muted-foreground",
                )}
              >
                {stat.trend === "up" ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {stat.change}
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.detail}</p>
          </div>
        ))}
      </section>

      {/* Email Volume Chart */}
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="heading-card text-foreground mb-6">
          Email Volume (Last 7 Days)
        </h2>
        <div className="flex items-end gap-3 h-48">
          {dailyVolume.map((d) => (
            <div
              key={d.day}
              className="flex-1 flex flex-col items-center gap-2"
            >
              <div
                className="w-full relative flex items-end justify-center gap-1"
                style={{ height: "140px" }}
              >
                <div
                  className="w-4 rounded-t bg-primary/30"
                  style={{ height: `${(d.sent / maxSent) * 100}%` }}
                  title={`Sent: ${d.sent.toLocaleString()}`}
                />
                <div
                  className="w-4 rounded-t bg-primary/60"
                  style={{ height: `${(d.delivered / maxSent) * 100}%` }}
                  title={`Delivered: ${d.delivered.toLocaleString()}`}
                />
                <div
                  className="w-4 rounded-t bg-primary-400"
                  style={{ height: `${(d.opened / maxSent) * 100}%` }}
                  title={`Opened: ${d.opened.toLocaleString()}`}
                />
                <div
                  className="w-4 rounded-t bg-primary-300"
                  style={{ height: `${(d.clicked / maxSent) * 100}%` }}
                  title={`Clicked: ${d.clicked.toLocaleString()}`}
                />
              </div>
              <span className="text-xs text-muted-foreground">{d.day}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-6 mt-4 pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-primary/30" />
            <span className="text-xs text-muted-foreground">Sent</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-primary/60" />
            <span className="text-xs text-muted-foreground">Delivered</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-primary-400" />
            <span className="text-xs text-muted-foreground">Opened</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-primary-300" />
            <span className="text-xs text-muted-foreground">Clicked</span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active Campaigns */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="heading-card text-foreground">Active Campaigns</h2>
            <span className="text-xs font-bold text-primary-400 bg-primary/10 px-2 py-1 rounded-full">
              {activeCampaigns.filter((c) => c.status === "running").length}{" "}
              running
            </span>
          </div>
          <div className="space-y-3">
            {activeCampaigns.map((c) => (
              <div
                key={c.name}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-foreground">{c.name}</p>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-2xs font-bold uppercase",
                      c.status === "running" &&
                        "bg-primary/15 text-primary-400",
                      c.status === "scheduled" &&
                        "bg-primary/15 text-primary-400",
                      c.status === "completed" &&
                        "bg-surface-strong text-muted-foreground",
                    )}
                  >
                    {c.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>
                    {c.sent.toLocaleString()} / {c.total.toLocaleString()} sent
                  </span>
                  <span>Open: {c.openRate}</span>
                  <span>Click: {c.clickRate}</span>
                </div>
                {c.status === "running" && (
                  <div className="mt-2 h-1.5 rounded-full bg-surface-strong overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${(c.sent / c.total) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Automations */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Workflow className="h-4 w-4 text-primary-400" />
              <h2 className="heading-card text-foreground">Active Automations</h2>
            </div>
            <span className="text-xs font-bold text-muted-foreground">
              {automations.filter((a) => a.status === "active").length} active
            </span>
          </div>
          <div className="space-y-3">
            {automations.map((a) => (
              <div
                key={a.name}
                className="flex items-center justify-between rounded-lg border border-border bg-surface p-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      a.status === "active" ? "bg-primary-400" : "bg-white/30",
                    )}
                  />
                  <div>
                    <p className="text-sm font-bold text-foreground">{a.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.steps} steps &middot; {a.enrolled} enrolled
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-muted-foreground">
                    {a.today} today
                  </p>
                  <p
                    className={cn(
                      "text-2xs font-bold uppercase",
                      a.status === "active" ? "text-primary-400" : "text-muted-foreground",
                    )}
                  >
                    {a.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Deliverability & Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Deliverability Checks */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="h-4 w-4 text-primary-400" />
            <h2 className="heading-card text-foreground">Deliverability Health</h2>
          </div>
          <div className="space-y-3">
            {deliverabilityChecks.map((check) => (
              <div
                key={check.label}
                className="flex items-center justify-between rounded-lg border border-border bg-surface p-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-lg",
                      check.status === "valid"
                        ? "bg-primary/15"
                        : "bg-warning/15",
                    )}
                  >
                    {check.status === "valid" ? (
                      <CheckCircle2 className="h-4 w-4 text-primary-400" />
                    ) : (
                      <Zap className="h-4 w-4 text-muted-foreground" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {check.label}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {check.detail}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "text-2xs font-bold uppercase rounded-full px-2 py-0.5",
                    check.status === "valid"
                      ? "bg-primary/15 text-primary-400"
                      : "bg-warning/15 text-muted-foreground",
                  )}
                >
                  {check.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Alerts */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            <h2 className="heading-card text-foreground">Recent Alerts</h2>
          </div>
          <div className="space-y-2">
            {recentAlerts.map((alert, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg border border-border bg-surface p-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      alert.severity === "warning"
                        ? "bg-warning"
                        : "bg-primary-400",
                    )}
                  />
                  <p className="text-sm text-foreground/80">{alert.message}</p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0 ml-4">
                  {alert.time}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
