"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Megaphone,
  Plus,
  Search,
  Filter,
  Clock,
  Eye,
  MousePointerClick,
  Send,
  CheckCircle2,
  XCircle,
  Pause,
  Copy,
  Calendar,
  Users,
  FileText,
  ArrowRight,
  FlaskConical,
} from "lucide-react";

type Campaign = {
  id: string;
  name: string;
  subject: string;
  fromName: string;
  list: string;
  status: "draft" | "scheduled" | "running" | "completed" | "paused" | "failed";
  type: "broadcast" | "ab_test";
  scheduledAt: string | null;
  sent: number;
  total: number;
  openRate: string;
  clickRate: string;
  bounceRate: string;
  unsubscribes: number;
};

const campaigns: Campaign[] = [
  {
    id: "1",
    name: "Monsoon Collection Launch",
    subject: "New arrivals are here — shop the monsoon edit",
    fromName: "Growthik Media",
    list: "Newsletter + Promotions",
    status: "running",
    type: "broadcast",
    scheduledAt: null,
    sent: 24600,
    total: 42000,
    openRate: "42.1%",
    clickRate: "8.3%",
    bounceRate: "0.8%",
    unsubscribes: 12,
  },
  {
    id: "2",
    name: "Weekend Flash Sale",
    subject: "48 hours only — 40% off everything",
    fromName: "Growthik Media",
    list: "Promotions",
    status: "scheduled",
    type: "broadcast",
    scheduledAt: "2025-07-15 10:00 AM",
    sent: 0,
    total: 18500,
    openRate: "-",
    clickRate: "-",
    bounceRate: "-",
    unsubscribes: 0,
  },
  {
    id: "3",
    name: "Newsletter Weekly Digest #42",
    subject: "Your weekly growth digest — July edition",
    fromName: "Growthik Team",
    list: "Newsletter",
    status: "completed",
    type: "broadcast",
    scheduledAt: "2025-07-08 09:00 AM",
    sent: 32000,
    total: 32000,
    openRate: "36.8%",
    clickRate: "6.2%",
    bounceRate: "1.1%",
    unsubscribes: 8,
  },
  {
    id: "4",
    name: "Re-engagement Series — A/B Test",
    subject: "We miss you! Here's 20% off / Don't let these expire",
    fromName: "Growthik Media",
    list: "Winback",
    status: "running",
    type: "ab_test",
    scheduledAt: null,
    sent: 8400,
    total: 15000,
    openRate: "28.5%",
    clickRate: "4.1%",
    bounceRate: "2.3%",
    unsubscribes: 24,
  },
  {
    id: "5",
    name: "Product Launch Announcement",
    subject: "Introducing GrowthikOS v2.0",
    fromName: "Product Team",
    list: "Newsletter + Promotions",
    status: "draft",
    type: "broadcast",
    scheduledAt: null,
    sent: 0,
    total: 42000,
    openRate: "-",
    clickRate: "-",
    bounceRate: "-",
    unsubscribes: 0,
  },
  {
    id: "6",
    name: "Holiday Greeting Campaign",
    subject: "Happy holidays from Growthik Media",
    fromName: "Growthik Media",
    list: "All Subscribers",
    status: "completed",
    type: "broadcast",
    scheduledAt: "2025-06-15 09:00 AM",
    sent: 53000,
    total: 53000,
    openRate: "51.2%",
    clickRate: "12.1%",
    bounceRate: "0.9%",
    unsubscribes: 5,
  },
];

const statusConfig: Record<
  Campaign["status"],
  { color: string; bg: string; icon: typeof Clock }
> = {
  draft: { color: "text-muted-foreground", bg: "bg-surface-strong", icon: FileText },
  scheduled: { color: "text-primary-400", bg: "bg-primary/15", icon: Calendar },
  running: { color: "text-primary-400", bg: "bg-primary/15", icon: Send },
  completed: { color: "text-primary-400", bg: "bg-primary/15", icon: CheckCircle2 },
  paused: { color: "text-muted-foreground", bg: "bg-warning/15", icon: Pause },
  failed: { color: "text-primary-400", bg: "bg-primary/15", icon: XCircle },
};

export default function EmailCampaigns() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [showBuilder, setShowBuilder] = useState(false);

  const filtered = campaigns.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.subject.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-app text-foreground">Email Campaigns</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, schedule, A/B test, and monitor email campaigns
          </p>
        </div>
        <button
          onClick={() => setShowBuilder(!showBuilder)}
          className="flex items-center gap-2 rounded-lg bg-primary/15 px-4 py-2 text-sm font-bold text-primary-400 transition hover:bg-primary/25"
        >
          <Plus className="h-4 w-4" />
          New Campaign
        </button>
      </div>

      {/* Campaign Builder */}
      {showBuilder && (
        <section className="rounded-xl border border-primary/20 bg-primary/[0.04] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="h-4 w-4 text-primary-400" />
            <h2 className="heading-card text-foreground">Campaign Builder</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">
                Campaign Name
              </label>
              <input
                type="text"
                placeholder="e.g. Summer Sale Blast"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder-white/30 outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">
                Subject Line
              </label>
              <input
                type="text"
                placeholder="Your subject line here"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder-white/30 outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">
                From Name
              </label>
              <input
                type="text"
                defaultValue="Growthik Media"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">
                Target List
              </label>
              <select className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50">
                <option>Newsletter (24,600)</option>
                <option>Promotions (18,200)</option>
                <option>Newsletter + Promotions (42,800)</option>
                <option>All Subscribers (53,100)</option>
                <option>Winback (3,100)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">
                Template
              </label>
              <select className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50">
                <option>Blank Template</option>
                <option>Newsletter Digest</option>
                <option>Product Launch</option>
                <option>Promotional Offer</option>
                <option>Transactional</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">
                Schedule
              </label>
              <div className="flex gap-2">
                <button className="flex-1 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm font-bold text-primary-400">
                  Send Now
                </button>
                <button className="flex-1 rounded-lg border border-border px-3 py-2 text-sm font-bold text-muted-foreground hover:bg-surface">
                  Schedule
                </button>
              </div>
            </div>
          </div>
          {/* A/B Test Toggle */}
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
            <FlaskConical className="h-4 w-4 text-primary-400" />
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground">A/B Test</p>
              <p className="text-xs text-muted-foreground">
                Test two subject lines and auto-send the winner
              </p>
            </div>
            <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-muted-foreground hover:bg-surface">
              Enable
            </button>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary-400">
              Create Campaign
            </button>
            <button
              onClick={() => setShowBuilder(false)}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-bold text-muted-foreground hover:bg-surface"
            >
              Cancel
            </button>
          </div>
        </section>
      )}

      {/* Stats Summary */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <Megaphone className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">6</p>
          <p className="text-xs text-muted-foreground mt-1">Total campaigns</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <Send className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">2</p>
          <p className="text-xs text-muted-foreground mt-1">Currently running</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <Calendar className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">1</p>
          <p className="text-xs text-muted-foreground mt-1">Scheduled</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-surface-strong">
              <FileText className="h-4 w-4 text-muted-foreground" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">1</p>
          <p className="text-xs text-muted-foreground mt-1">In draft</p>
        </div>
      </section>

      {/* Search & Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search campaigns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface pl-10 pr-4 py-2 text-sm text-foreground placeholder-white/30 outline-none focus:border-primary/50"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground/80 outline-none focus:border-primary/50"
        >
          <option value="all">All Status</option>
          <option value="running">Running</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="draft">Draft</option>
          <option value="paused">Paused</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* Campaign List */}
      <div className="space-y-3">
        {filtered.map((c) => {
          const config = statusConfig[c.status];
          return (
            <div
              key={c.id}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {c.type === "ab_test" && (
                      <span className="flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-2xs font-bold uppercase text-primary-400">
                        <FlaskConical className="h-3 w-3" />
                        A/B Test
                      </span>
                    )}
                    <h3 className="font-bold text-foreground">{c.name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{c.subject}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {c.list}
                    </span>
                    {c.scheduledAt && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {c.scheduledAt}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Send className="h-3 w-3" />
                      {c.sent.toLocaleString()} /{" "}
                      {c.total.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      "flex items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-bold uppercase",
                      config.bg,
                      config.color,
                    )}
                  >
                    <config.icon className="h-3 w-3" />
                    {c.status}
                  </span>
                  <button className="text-muted-foreground hover:text-foreground/80">
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Metrics */}
              {c.status !== "draft" && c.status !== "scheduled" && (
                <>
                  {c.status === "running" && (
                    <div className="mt-3 h-1.5 rounded-full bg-surface-strong overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${(c.sent / c.total) * 100}%` }}
                      />
                    </div>
                  )}
                  <div className="mt-3 grid grid-cols-4 gap-4 text-center">
                    <div>
                      <p className="text-lg font-bold text-foreground">
                        {c.openRate}
                      </p>
                      <p className="text-2xs text-muted-foreground uppercase">
                        Opens
                      </p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-foreground">
                        {c.clickRate}
                      </p>
                      <p className="text-2xs text-muted-foreground uppercase">
                        Clicks
                      </p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-foreground">
                        {c.bounceRate}
                      </p>
                      <p className="text-2xs text-muted-foreground uppercase">
                        Bounces
                      </p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-foreground">
                        {c.unsubscribes}
                      </p>
                      <p className="text-2xs text-muted-foreground uppercase">
                        Unsubs
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
