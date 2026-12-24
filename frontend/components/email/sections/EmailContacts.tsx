"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Users,
  Search,
  Filter,
  Upload,
  Download,
  Plus,
  Tag,
  Mail,
  CheckCircle2,
  XCircle,
  Clock,
  MoreHorizontal,
} from "lucide-react";

type Subscriber = {
  id: string;
  email: string;
  name: string;
  list: string;
  status: "subscribed" | "unsubscribed" | "pending";
  consent: "express" | "inferred" | "none";
  tags: string[];
  joinedDate: string;
  engagement: "high" | "medium" | "low" | "inactive";
};

const subscribers: Subscriber[] = [
  {
    id: "1",
    email: "priya.sharma@gmail.com",
    name: "Priya Sharma",
    list: "Newsletter",
    status: "subscribed",
    consent: "express",
    tags: ["vip", "pune"],
    joinedDate: "2024-08-12",
    engagement: "high",
  },
  {
    id: "2",
    email: "rahul.verma@outlook.com",
    name: "Rahul Verma",
    list: "Promotions",
    status: "subscribed",
    consent: "express",
    tags: ["buyer"],
    joinedDate: "2024-09-03",
    engagement: "medium",
  },
  {
    id: "3",
    email: "anita.patel@yahoo.com",
    name: "Anita Patel",
    list: "Newsletter",
    status: "subscribed",
    consent: "inferred",
    tags: ["mumbai"],
    joinedDate: "2024-07-22",
    engagement: "high",
  },
  {
    id: "4",
    email: "vikram.singh@gmail.com",
    name: "Vikram Singh",
    list: "Newsletter",
    status: "unsubscribed",
    consent: "none",
    tags: ["delhi"],
    joinedDate: "2024-06-15",
    engagement: "inactive",
  },
  {
    id: "5",
    email: "neha.gupta@company.in",
    name: "Neha Gupta",
    list: "Promotions",
    status: "subscribed",
    consent: "express",
    tags: ["vip", "buyer"],
    joinedDate: "2024-10-01",
    engagement: "medium",
  },
  {
    id: "6",
    email: "arjun.nair@tech.co",
    name: "Arjun Nair",
    list: "Newsletter",
    status: "pending",
    consent: "none",
    tags: ["bangalore"],
    joinedDate: "2024-11-20",
    engagement: "low",
  },
  {
    id: "7",
    email: "kavya.reddy@gmail.com",
    name: "Kavya Reddy",
    list: "Newsletter",
    status: "subscribed",
    consent: "express",
    tags: ["hyderabad", "vip"],
    joinedDate: "2024-08-30",
    engagement: "high",
  },
  {
    id: "8",
    email: "santhosh.kumar@biz.in",
    name: "Santhosh Kumar",
    list: "Promotions",
    status: "subscribed",
    consent: "inferred",
    tags: ["chennai", "buyer"],
    joinedDate: "2024-09-18",
    engagement: "medium",
  },
];

const listStats = [
  {
    name: "Newsletter",
    count: 24600,
    growth: "+2.4%",
    openRate: "38.4%",
    status: "active",
  },
  {
    name: "Promotions",
    count: 18200,
    growth: "+5.1%",
    openRate: "32.1%",
    status: "active",
  },
  {
    name: "Transactional",
    count: 8400,
    growth: "+1.2%",
    openRate: "71.2%",
    status: "active",
  },
  {
    name: "Winback",
    count: 3100,
    growth: "-0.8%",
    openRate: "18.5%",
    status: "active",
  },
];

const segments = [
  { name: "High Intent Buyers", count: 4200, criteria: "Clicked 2+ campaigns" },
  { name: "Pune Retail Leads", count: 1850, criteria: "City: Pune + Tag: retail" },
  { name: "VIP Customers", count: 680, criteria: "Lifetime value > ₹50k" },
  { name: "Dormant 90 Days", count: 2300, criteria: "No open in 90 days" },
];

const consentBreakdown = [
  { label: "Express consent", count: 38200, percent: 72, color: "bg-primary-400" },
  { label: "Inferred consent", count: 9800, percent: 18, color: "bg-primary-400" },
  { label: "No consent", count: 5100, percent: 10, color: "bg-white/30" },
];

export default function EmailContacts() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<
    "subscribers" | "lists" | "segments"
  >("subscribers");

  const filtered = subscribers.filter(
    (s) =>
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-app text-foreground">Email Contacts</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Subscribers, lists, segments, consent tracking, and CSV operations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-bold text-foreground/80 transition hover:bg-surface">
            <Upload className="h-4 w-4" />
            Import CSV
          </button>
          <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-bold text-foreground/80 transition hover:bg-surface">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-primary/15 px-3 py-2 text-sm font-bold text-primary-400 transition hover:bg-primary/25">
            <Plus className="h-4 w-4" />
            Add Subscriber
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <Users className="h-4 w-4 text-primary-400" />
            </span>
            <span className="text-xs font-bold text-primary-400">+3.2%</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">53,100</p>
          <p className="text-xs text-muted-foreground mt-1">Total subscribers</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <CheckCircle2 className="h-4 w-4 text-primary-400" />
            </span>
            <span className="text-xs font-bold text-primary-400">72%</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">38,200</p>
          <p className="text-xs text-muted-foreground mt-1">Express consent</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <Tag className="h-4 w-4 text-primary-400" />
            </span>
            <span className="text-xs font-bold text-muted-foreground">4 active</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">9,030</p>
          <p className="text-xs text-muted-foreground mt-1">In segments</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-warning/15">
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </span>
            <span className="text-xs font-bold text-muted-foreground">-0.4%</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">1,247</p>
          <p className="text-xs text-muted-foreground mt-1">Unsubscribed</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {(["subscribers", "lists", "segments"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2.5 text-sm font-bold capitalize transition border-b-2 -mb-px",
              activeTab === tab
                ? "border-primary text-primary-400"
                : "border-transparent text-muted-foreground hover:text-foreground/80",
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "subscribers" && (
        <div className="space-y-4">
          {/* Search & Filter */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by email or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface pl-10 pr-4 py-2 text-sm text-foreground placeholder-white/30 outline-none focus:border-primary/50"
              />
            </div>
            <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-bold text-foreground/80 transition hover:bg-surface">
              <Filter className="h-4 w-4" />
              Filter
            </button>
          </div>

          {/* Table */}
          <div className="rounded-xl border border-border bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase">
                      Email
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase">
                      List
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase">
                      Consent
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase">
                      Tags
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase">
                      Engagement
                    </th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr
                      key={s.id}
                      className="border-b border-border hover:bg-surface"
                    >
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-bold text-foreground">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.email}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-muted-foreground">{s.list}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-2xs font-bold uppercase",
                            s.status === "subscribed" &&
                              "bg-primary/15 text-primary-400",
                            s.status === "unsubscribed" &&
                              "bg-primary/15 text-primary-400",
                            s.status === "pending" &&
                              "bg-warning/15 text-muted-foreground",
                          )}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "text-xs font-bold",
                            s.consent === "express" && "text-primary-400",
                            s.consent === "inferred" && "text-primary-400",
                            s.consent === "none" && "text-muted-foreground",
                          )}
                        >
                          {s.consent}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {s.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-surface-strong px-2 py-0.5 text-2xs font-bold text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "text-xs font-bold",
                            s.engagement === "high" && "text-primary-400",
                            s.engagement === "medium" && "text-primary-400",
                            s.engagement === "low" && "text-muted-foreground",
                            s.engagement === "inactive" && "text-muted-foreground",
                          )}
                        >
                          {s.engagement}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-muted-foreground hover:text-foreground/80">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "lists" && (
        <div className="space-y-4">
          {/* Consent Breakdown */}
          <section className="rounded-xl border border-border bg-surface p-6">
            <h3 className="font-bold text-foreground mb-4">Consent Breakdown</h3>
            <div className="space-y-3">
              {consentBreakdown.map((c) => (
                <div key={c.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-muted-foreground">{c.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {c.count.toLocaleString()} ({c.percent}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-strong overflow-hidden">
                    <div
                      className={cn("h-full rounded-full", c.color)}
                      style={{ width: `${c.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Lists */}
          <div className="grid gap-4 sm:grid-cols-2">
            {listStats.map((list) => (
              <div
                key={list.name}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary-400" />
                    <h3 className="font-bold text-foreground">{list.name}</h3>
                  </div>
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-2xs font-bold uppercase text-primary-400">
                    {list.status}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xl font-bold text-foreground">
                      {list.count.toLocaleString()}
                    </p>
                    <p className="text-2xs text-muted-foreground uppercase">
                      Subscribers
                    </p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-primary-400">
                      {list.growth}
                    </p>
                    <p className="text-2xs text-muted-foreground uppercase">Growth</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-primary-400">
                      {list.openRate}
                    </p>
                    <p className="text-2xs text-muted-foreground uppercase">
                      Open rate
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "segments" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-foreground">Smart Segments</h3>
            <button className="flex items-center gap-2 rounded-lg bg-primary/15 px-3 py-2 text-sm font-bold text-primary-400 transition hover:bg-primary/25">
              <Plus className="h-4 w-4" />
              Create Segment
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {segments.map((seg) => (
              <div
                key={seg.name}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-foreground">{seg.name}</h3>
                  <span className="text-lg font-bold text-primary-400">
                    {seg.count.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Tag className="h-3 w-3" />
                  {seg.criteria}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
