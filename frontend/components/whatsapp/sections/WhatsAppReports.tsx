"use client";

import { cn } from "@/lib/utils";
import { Calendar, Download, TrendingDown, TrendingUp } from "lucide-react";

const reportCards = [
  { title: "Delivery Report", description: "Message delivery performance by day, campaign, and provider", metric: "96.8%", change: "+2.1%", trend: "up" as const, period: "Last 30 days" },
  { title: "Read Rate Report", description: "Message read rates across all campaigns and segments", metric: "74.2%", change: "-3.4%", trend: "down" as const, period: "Last 30 days" },
  { title: "Response Rate", description: "Customer reply rates and average response time", metric: "31.5%", change: "+5.8%", trend: "up" as const, period: "Last 30 days" },
  { title: "Failed Messages", description: "Failed delivery analysis with error code breakdown", metric: "3.2%", change: "-0.8%", trend: "up" as const, period: "Last 30 days" },
];

const campaignPerformance = [
  { name: "Monsoon Offer Blast", sent: 24600, delivered: 23913, read: 17820, replied: 5420, cost: "₹4,920" },
  { name: "Welcome Sequence", sent: 15200, delivered: 14850, read: 11200, replied: 4100, cost: "₹3,040" },
  { name: "Flash Sale Reminder", sent: 8900, delivered: 8633, read: 6200, replied: 1890, cost: "₹1,780" },
];

const dailyMetrics = [
  { day: "Mon", sent: 6200, delivered: 5980, read: 4500, failed: 220 },
  { day: "Tue", sent: 7100, delivered: 6850, read: 5200, failed: 250 },
  { day: "Wed", sent: 5800, delivered: 5600, read: 4100, failed: 200 },
  { day: "Thu", sent: 8200, delivered: 7900, read: 5900, failed: 300 },
];

const errorBreakdown = [
  { code: "131047", reason: "Re-engagement message (user inactive >180 days)", count: 342, pct: "28%" },
  { code: "131026", reason: "Message undeliverable (invalid number)", count: 256, pct: "21%" },
  { code: "131042", reason: "Business eligibility (quality rating low)", count: 198, pct: "16%" },
];

export default function WhatsAppReports() {
  const maxSent = Math.max(...dailyMetrics.map((d) => d.sent));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="heading-app text-foreground">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-foreground/60">Delivery, read, failed, and campaign performance reports.</p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-bold text-foreground/70 transition hover:bg-accent">
            <Calendar className="h-3.5 w-3.5" />
            Last 30 Days
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white transition hover:bg-primary-600">
            <Download className="h-3.5 w-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {reportCards.map((card) => (
          <div key={card.title} className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs text-foreground/45">{card.title}</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{card.metric}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className={cn("flex items-center gap-1 text-xs font-bold", card.trend === "up" ? "text-primary-400" : "text-destructive-text")}>
                {card.trend === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {card.change}
              </span>
              <span className="text-2xs text-foreground/45">{card.period}</span>
            </div>
            <p className="mt-2 text-xs text-foreground/55">{card.description}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="heading-card text-foreground mb-6">Daily Message Trends</h2>
        <div className="flex items-end gap-4 h-48">
          {dailyMetrics.map((d) => (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex items-end justify-center gap-1" style={{ height: "160px" }}>
                <div className="w-5 rounded-t bg-primary/70" style={{ height: `${(d.delivered / maxSent) * 100}%` }} />
                <div className="w-5 rounded-t bg-primary" style={{ height: `${(d.read / maxSent) * 100}%` }} />
                <div className="w-5 rounded-t bg-primary/40" style={{ height: `${(d.failed / maxSent) * 100}%` }} />
              </div>
              <span className="text-xs text-foreground/45">{d.day}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-6 border-t border-border pt-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-primary/70" />
            <span className="text-xs text-foreground/55">Delivered</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-primary" />
            <span className="text-xs text-foreground/55">Read</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-primary/40" />
            <span className="text-xs text-foreground/55">Failed</span>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="heading-card text-foreground mb-4">Campaign Performance</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="p-3 text-left text-xs font-bold uppercase tracking-wider text-foreground/45">Campaign</th>
                <th className="p-3 text-right text-xs font-bold uppercase tracking-wider text-foreground/45">Sent</th>
                <th className="p-3 text-right text-xs font-bold uppercase tracking-wider text-foreground/45">Delivered</th>
                <th className="p-3 text-right text-xs font-bold uppercase tracking-wider text-foreground/45">Read</th>
                <th className="p-3 text-right text-xs font-bold uppercase tracking-wider text-foreground/45">Replied</th>
                <th className="p-3 text-right text-xs font-bold uppercase tracking-wider text-foreground/45">Cost</th>
              </tr>
            </thead>
            <tbody>
              {campaignPerformance.map((c) => (
                <tr key={c.name} className="border-b border-border/60 hover:bg-accent/30">
                  <td className="p-3 text-sm font-bold text-foreground">{c.name}</td>
                  <td className="p-3 text-right text-sm text-foreground/70">{c.sent.toLocaleString()}</td>
                  <td className="p-3 text-right text-sm text-primary-400">{c.delivered.toLocaleString()}</td>
                  <td className="p-3 text-right text-sm text-primary-400">{c.read.toLocaleString()}</td>
                  <td className="p-3 text-right text-sm text-primary-400">{c.replied.toLocaleString()}</td>
                  <td className="p-3 text-right text-sm text-foreground/60">{c.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="heading-card text-foreground mb-4">Error Breakdown</h2>
        <div className="space-y-3">
          {errorBreakdown.map((err) => (
            <div key={err.code} className="rounded-lg border border-border bg-background p-4">
              <div className="mb-1 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <code className="text-xs font-bold text-primary-400">{err.code}</code>
                  <span className="text-sm text-foreground/70">{err.reason}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-foreground">{err.count}</span>
                  <span className="text-xs text-foreground/45">{err.pct}</span>
                </div>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-border/60">
                <div className="h-full rounded-full bg-primary/50" style={{ width: err.pct }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
