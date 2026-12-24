"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Plus,
  Send,
  Clock,
  CheckCheck,
  XCircle,
  Eye,
  Calendar,
  Users,
  MessageSquareText,
  TrendingUp,
  MoreVertical,
  Play,
  Pause,
} from "lucide-react";

type Broadcast = {
  id: string;
  name: string;
  template: string;
  audience: string;
  audienceCount: number;
  status: "running" | "scheduled" | "completed" | "draft" | "paused";
  sent: number;
  delivered: number;
  read: number;
  failed: number;
  scheduledAt?: string;
  createdAt: string;
};

const broadcasts: Broadcast[] = [
  {
    id: "1",
    name: "Monsoon Offer Blast",
    template: "monsoon_offer_v1",
    audience: "Pune Retail Leads",
    audienceCount: 24600,
    status: "running",
    sent: 12400,
    delivered: 12050,
    read: 8900,
    failed: 350,
    createdAt: "Today, 2:00 PM",
  },
  {
    id: "2",
    name: "Flash Sale Reminder",
    template: "flash_sale_reminder",
    audience: "High Intent Buyers",
    audienceCount: 8900,
    status: "scheduled",
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    scheduledAt: "Tomorrow, 10:00 AM",
    createdAt: "Today, 11:30 AM",
  },
  {
    id: "3",
    name: "Customer Feedback Survey",
    template: "feedback_request_v2",
    audience: "Recent Buyers (30d)",
    audienceCount: 5200,
    status: "completed",
    sent: 5200,
    delivered: 5100,
    read: 3800,
    failed: 100,
    createdAt: "Yesterday",
  },
  {
    id: "4",
    name: "Product Launch Announcement",
    template: "product_launch_v1",
    audience: "All Opted-in",
    audienceCount: 15000,
    status: "running",
    sent: 7800,
    delivered: 7530,
    read: 5400,
    failed: 270,
    createdAt: "Today, 9:00 AM",
  },
  {
    id: "5",
    name: "Dormant Lead Reactivation",
    template: "reactivation_v1",
    audience: "Inactive 60d+",
    audienceCount: 3400,
    status: "draft",
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    createdAt: "2 days ago",
  },
  {
    id: "6",
    name: "Valentine's Day Special",
    template: "valentine_offer_v1",
    audience: "E-commerce Segment",
    audienceCount: 12000,
    status: "paused",
    sent: 4500,
    delivered: 4350,
    read: 3100,
    failed: 150,
    createdAt: "3 days ago",
  },
];

export default function WhatsAppBroadcasts() {
  const [filter, setFilter] = useState("all");

  const filtered =
    filter === "all"
      ? broadcasts
      : broadcasts.filter((b) => b.status === filter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-app text-foreground">Broadcasts</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, schedule, and monitor bulk WhatsApp campaigns
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-400 transition">
          <Plus className="h-4 w-4" />
          New Broadcast
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Total Broadcasts</p>
          <p className="text-2xl font-bold text-foreground mt-1">{broadcasts.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Messages Sent</p>
          <p className="text-2xl font-bold text-foreground mt-1">
            {broadcasts.reduce((a, b) => a + b.sent, 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Avg Delivery Rate</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">96.8%</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Avg Read Rate</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">72.4%</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {[
          { key: "all", label: "All" },
          { key: "running", label: "Running" },
          { key: "scheduled", label: "Scheduled" },
          { key: "completed", label: "Completed" },
          { key: "draft", label: "Drafts" },
          { key: "paused", label: "Paused" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-bold transition",
              filter === f.key
                ? "bg-primary/15 text-primary-400"
                : "text-muted-foreground hover:text-foreground/80 hover:bg-surface",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Broadcast List */}
      <div className="space-y-3">
        {filtered.map((broadcast) => {
          const deliveryPct =
            broadcast.sent > 0
              ? Math.round((broadcast.delivered / broadcast.sent) * 100)
              : 0;
          const readPct =
            broadcast.sent > 0
              ? Math.round((broadcast.read / broadcast.sent) * 100)
              : 0;
          const progressPct =
            broadcast.audienceCount > 0
              ? Math.round((broadcast.sent / broadcast.audienceCount) * 100)
              : 0;

          return (
            <div
              key={broadcast.id}
              className="rounded-xl border border-border bg-surface p-5 hover:border-border transition"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "grid h-9 w-9 place-items-center rounded-lg",
                      broadcast.status === "running" && "bg-primary/15 text-primary-400",
                      broadcast.status === "scheduled" && "bg-primary/15 text-primary-400",
                      broadcast.status === "completed" && "bg-surface-strong text-muted-foreground",
                      broadcast.status === "draft" && "bg-surface text-muted-foreground",
                      broadcast.status === "paused" && "bg-warning/15 text-muted-foreground",
                    )}
                  >
                    {broadcast.status === "running" && <Send className="h-4 w-4" />}
                    {broadcast.status === "scheduled" && <Clock className="h-4 w-4" />}
                    {broadcast.status === "completed" && <CheckCheck className="h-4 w-4" />}
                    {broadcast.status === "draft" && <MessageSquareText className="h-4 w-4" />}
                    {broadcast.status === "paused" && <Pause className="h-4 w-4" />}
                  </span>
                  <div>
                    <h3 className="font-bold text-foreground">{broadcast.name}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                      <span className="flex items-center gap-1">
                        <MessageSquareText className="h-3 w-3" />
                        {broadcast.template}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {broadcast.audience} ({broadcast.audienceCount.toLocaleString()})
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-2xs font-bold uppercase",
                      broadcast.status === "running" && "bg-primary/15 text-primary-400",
                      broadcast.status === "scheduled" && "bg-primary/15 text-primary-400",
                      broadcast.status === "completed" && "bg-surface-strong text-muted-foreground",
                      broadcast.status === "draft" && "bg-surface text-muted-foreground",
                      broadcast.status === "paused" && "bg-warning/15 text-muted-foreground",
                    )}
                  >
                    {broadcast.status}
                  </span>
                  <button className="h-7 w-7 grid place-items-center rounded-lg hover:bg-surface-strong text-muted-foreground transition">
                    <MoreVertical className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              {(broadcast.status === "running" || broadcast.status === "paused") && (
                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                    <span>{broadcast.sent.toLocaleString()} / {broadcast.audienceCount.toLocaleString()} sent</span>
                    <span>{progressPct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface-strong overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Metrics Row */}
              {broadcast.sent > 0 && (
                <div className="flex items-center gap-6 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Send className="h-3 w-3 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {broadcast.sent.toLocaleString()} sent
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCheck className="h-3 w-3 text-primary-400/60" />
                    <span className="text-primary-400/70">{deliveryPct}% delivered</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Eye className="h-3 w-3 text-primary-400/60" />
                    <span className="text-primary-400/70">{readPct}% read</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <XCircle className="h-3 w-3 text-primary-400/60" />
                    <span className="text-primary-400/70">{broadcast.failed} failed</span>
                  </div>
                </div>
              )}

              {/* Scheduled info */}
              {broadcast.status === "scheduled" && broadcast.scheduledAt && (
                <div className="flex items-center gap-1.5 text-xs text-primary-400">
                  <Calendar className="h-3 w-3" />
                  Scheduled for {broadcast.scheduledAt}
                </div>
              )}

              {/* Created info */}
              {broadcast.status === "draft" && (
                <p className="text-xs text-muted-foreground">
                  Created {broadcast.createdAt}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
