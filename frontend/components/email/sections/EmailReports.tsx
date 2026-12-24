"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Download,
  Calendar,
  Mail,
  Send,
  Eye,
  MousePointerClick,
  AlertTriangle,
  CheckCircle2,
  Globe,
  Smartphone,
  Clock,
  Filter,
} from "lucide-react";

const dateRanges = ["7D", "30D", "90D", "12M"];

const engagementMetrics = [
  {
    label: "Delivery Rate",
    value: "98.8%",
    change: "+0.3%",
    trend: "up" as const,
    icon: Send,
    detail: "Above 95% threshold",
  },
  {
    label: "Open Rate",
    value: "38.4%",
    change: "+3.1%",
    trend: "up" as const,
    icon: Eye,
    detail: "Industry avg: 21%",
  },
  {
    label: "Click Rate",
    value: "6.9%",
    change: "-0.8%",
    trend: "down" as const,
    icon: MousePointerClick,
    detail: "Target: 7.5%",
  },
  {
    label: "CTOR",
    value: "18.0%",
    change: "+1.2%",
    trend: "up" as const,
    icon: TrendingUp,
    detail: "Click-to-open ratio",
  },
];

const weeklyTrend = [
  { week: "W1", open: 34, click: 6, bounce: 1.4 },
  { week: "W2", open: 36, click: 6.5, bounce: 1.2 },
  { week: "W3", open: 38, click: 7.1, bounce: 1.1 },
  { week: "W4", open: 37, click: 6.8, bounce: 1.3 },
  { week: "W5", open: 39, click: 7.2, bounce: 1.0 },
  { week: "W6", open: 40, click: 7.5, bounce: 0.9 },
  { week: "W7", open: 38, click: 6.9, bounce: 1.2 },
  { week: "W8", open: 41, click: 7.8, bounce: 1.0 },
];

const bounceBreakdown = [
  { type: "Hard Bounce", count: 142, pct: 18, color: "bg-primary" },
  { type: "Soft Bounce", count: 386, pct: 49, color: "bg-warning" },
  { type: "Deferred", count: 178, pct: 23, color: "bg-primary" },
  { type: "Auto-Reply", count: 82, pct: 10, color: "bg-primary" },
];

const deviceBreakdown = [
  { device: "Mobile", pct: 64, opens: 45200, icon: Smartphone },
  { device: "Desktop", pct: 28, opens: 19760, icon: Globe },
  { device: "Tablet", pct: 8, opens: 5640, icon: BarChart3 },
];

const emailClients = [
  { name: "Gmail", pct: 42, color: "bg-primary" },
  { name: "Apple Mail", pct: 24, color: "bg-muted-foreground" },
  { name: "Outlook", pct: 16, color: "bg-primary" },
  { name: "Yahoo", pct: 8, color: "bg-primary-300" },
  { name: "Others", pct: 10, color: "bg-surface-strong" },
];

const bestTime = [
  { day: "Mon", score: 62 },
  { day: "Tue", score: 78 },
  { day: "Wed", score: 85 },
  { day: "Thu", score: 91 },
  { day: "Fri", score: 88 },
  { day: "Sat", score: 34 },
  { day: "Sun", score: 28 },
];

const campaignComparison = [
  { name: "Monsoon Launch", sent: 42000, opens: 18420, clicks: 1680, ctr: "4.0%" },
  { name: "Flash Sale", sent: 18500, opens: 8420, clicks: 920, ctr: "5.0%" },
  { name: "Newsletter W12", sent: 32000, opens: 11776, clicks: 640, ctr: "2.0%" },
  { name: "Re-engagement", sent: 15000, opens: 4275, clicks: 215, ctr: "1.4%" },
];

export default function EmailReports() {
  const [activeRange, setActiveRange] = useState("30D");
  const maxWeekOpen = Math.max(...weeklyTrend.map((w) => w.open));
  const maxDayScore = Math.max(...bestTime.map((d) => d.score));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="heading-app text-foreground">Email Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Engagement analytics, deliverability trends, bounce analysis & campaign comparison
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Date range selector */}
          <div className="flex items-center gap-1 rounded-lg border border-border bg-surface p-1">
            {dateRanges.map((range) => (
              <button
                key={range}
                onClick={() => setActiveRange(range)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-bold transition",
                  activeRange === range
                    ? "bg-primary/15 text-primary-400"
                    : "text-muted-foreground hover:text-foreground/80",
                )}
              >
                {range}
              </button>
            ))}
          </div>
          {/* Export */}
          <button className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-bold text-muted-foreground transition hover:bg-surface-strong">
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Engagement Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {engagementMetrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-border bg-surface p-5"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
                <metric.icon className="h-4 w-4 text-primary-400" />
              </span>
              <span
                className={cn(
                  "flex items-center gap-1 text-xs font-bold",
                  metric.trend === "up" ? "text-primary-400" : "text-muted-foreground",
                )}
              >
                {metric.trend === "up" ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {metric.change}
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-foreground">{metric.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{metric.label}</p>
            <p className="text-2xs text-muted-foreground mt-0.5">{metric.detail}</p>
          </div>
        ))}
      </section>

      {/* Weekly Trend Chart */}
      <section className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary-400" />
            <h2 className="heading-card text-foreground">Engagement Trend (8 Weeks)</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-primary-400" />
              <span className="text-xs text-muted-foreground">Open %</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-primary-300" />
              <span className="text-xs text-muted-foreground">Click %</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-warning" />
              <span className="text-xs text-muted-foreground">Bounce %</span>
            </div>
          </div>
        </div>
        <div className="flex items-end gap-4 h-52">
          {weeklyTrend.map((w) => (
            <div key={w.week} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex items-end justify-center gap-1.5" style={{ height: "170px" }}>
                <div
                  className="w-5 rounded-t bg-primary-400/60 transition-all hover:bg-primary-400"
                  style={{ height: `${(w.open / maxWeekOpen) * 100}%` }}
                  title={`Open: ${w.open}%`}
                />
                <div
                  className="w-5 rounded-t bg-primary-300/70 transition-all hover:bg-primary-300"
                  style={{ height: `${(w.click / maxWeekOpen) * 100}%` }}
                  title={`Click: ${w.click}%`}
                />
                <div
                  className="w-5 rounded-t bg-warning/50 transition-all hover:bg-warning"
                  style={{ height: `${(w.bounce / maxWeekOpen) * 100}%` }}
                  title={`Bounce: ${w.bounce}%`}
                />
              </div>
              <span className="text-xs text-muted-foreground">{w.week}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Bounce Analysis */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-5">
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            <h2 className="heading-card text-foreground">Bounce Analysis</h2>
          </div>
          {/* Stacked bar */}
          <div className="mb-5">
            <div className="flex h-4 w-full overflow-hidden rounded-full">
              {bounceBreakdown.map((b) => (
                <div
                  key={b.type}
                  className={cn("h-full", b.color)}
                  style={{ width: `${b.pct}%` }}
                  title={`${b.type}: ${b.count}`}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>Total: 788 bounces</span>
              <span>0.67% bounce rate</span>
            </div>
          </div>
          {/* Breakdown list */}
          <div className="space-y-3">
            {bounceBreakdown.map((b) => (
              <div key={b.type} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={cn("h-3 w-3 rounded-sm", b.color)} />
                  <span className="text-sm text-foreground/80">{b.type}</span>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-muted-foreground">{b.count.toLocaleString()}</span>
                  <span className="font-bold text-muted-foreground">{b.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Best Send Time */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-5">
            <Clock className="h-4 w-4 text-primary-400" />
            <h2 className="heading-card text-foreground">Best Send Time</h2>
          </div>
          <div className="flex items-end gap-2 h-40 mb-4">
            {bestTime.map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex items-end justify-center" style={{ height: "120px" }}>
                  <div
                    className={cn(
                      "w-full rounded-t transition-all",
                      d.score >= 85
                        ? "bg-primary-400"
                        : d.score >= 60
                          ? "bg-primary/50"
                          : "bg-primary/20",
                    )}
                    style={{ height: `${(d.score / maxDayScore) * 100}%` }}
                    title={`Score: ${d.score}/100`}
                  />
                </div>
                <span className="text-xs text-muted-foreground">{d.day}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-3">
            <div>
              <p className="text-xs text-muted-foreground">Recommended window</p>
              <p className="text-sm font-bold text-foreground">Thursday, 10:00 AM</p>
            </div>
            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary-400">
              Score: 91/100
            </span>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Device Breakdown */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-5">
            <Smartphone className="h-4 w-4 text-primary-400" />
            <h2 className="heading-card text-foreground">Device Breakdown</h2>
          </div>
          <div className="space-y-4">
            {deviceBreakdown.map((d) => (
              <div key={d.device}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <d.icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm font-bold text-foreground/80">{d.device}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {d.opens.toLocaleString()} opens · {d.pct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary/60"
                    style={{ width: `${d.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Email Clients */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-5">
            <Mail className="h-4 w-4 text-primary-400" />
            <h2 className="heading-card text-foreground">Email Client Share</h2>
          </div>
          {/* Donut representation */}
          <div className="flex items-center gap-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                {(() => {
                  const colors: Record<string, string> = {
                    Gmail: "#d90b1c",
                    "Apple Mail": "#a3a3a3",
                    Outlook: "#525252",
                    Yahoo: "#7c0814",
                    Others: "rgba(255,255,255,0.2)",
                  };
                  const segments = emailClients.reduce<
                    { key: string; color: string; dash: number; offset: number }[]
                  >((acc, client) => {
                    const dash = (client.pct / 100) * 251.2;
                    const prevOffset = acc.length > 0 ? acc[acc.length - 1].offset + acc[acc.length - 1].dash : 0;
                    acc.push({
                      key: client.name,
                      color: colors[client.name],
                      dash,
                      offset: prevOffset,
                    });
                    return acc;
                  }, []);
                  return segments.map((s) => (
                    <circle
                      key={s.key}
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke={s.color}
                      strokeWidth="12"
                      strokeDasharray={`${s.dash} 251.2`}
                      strokeDashoffset={-s.offset}
                    />
                  ));
                })()}
              </svg>
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <p className="text-xl font-bold text-foreground">118K</p>
                  <p className="text-2xs text-muted-foreground">Total opens</p>
                </div>
              </div>
            </div>
            <div className="flex-1 space-y-2">
              {emailClients.map((client) => (
                <div key={client.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-sm", client.color)} />
                    <span className="text-xs text-muted-foreground">{client.name}</span>
                  </div>
                  <span className="text-xs font-bold text-foreground/80">{client.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Campaign Comparison Table */}
      <section className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-primary-400" />
            <h2 className="heading-card text-foreground">Campaign Comparison</h2>
          </div>
          <button className="text-xs font-bold text-primary-400 hover:text-primary-300 transition">
            View all campaigns →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="pb-3 pr-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Campaign
                </th>
                <th className="pb-3 px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">
                  Sent
                </th>
                <th className="pb-3 px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">
                  Opens
                </th>
                <th className="pb-3 px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">
                  Open Rate
                </th>
                <th className="pb-3 px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">
                  Clicks
                </th>
                <th className="pb-3 pl-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">
                  CTR
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {campaignComparison.map((c) => {
                const openRate = ((c.opens / c.sent) * 100).toFixed(1);
                return (
                  <tr key={c.name} className="group transition hover:bg-surface">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-primary-400/50" />
                        <span className="text-sm font-bold text-foreground/80">{c.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-muted-foreground">
                      {c.sent.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-muted-foreground">
                      {c.opens.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={cn(
                          "text-sm font-bold",
                          parseFloat(openRate) >= 38 ? "text-primary-400" : "text-muted-foreground",
                        )}
                      >
                        {openRate}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-muted-foreground">
                      {c.clicks.toLocaleString()}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <span className="text-sm font-bold text-primary-400">{c.ctr}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
