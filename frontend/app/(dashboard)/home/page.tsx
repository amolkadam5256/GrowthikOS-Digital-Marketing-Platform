"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  MessageCircle,
  Mail,
  Users,
  Search,
  Megaphone,
  PieChart,
  Bot,
  TrendingUp,
  Zap,
  CalendarCheck,
  Bell,
  BarChart3,
} from "lucide-react";

const OnboardingChecklist = dynamic(
  () => import("@/components/dashboard/OnboardingChecklist").then((m) => m.OnboardingChecklist),
  { ssr: false },
);

const quickActions = [
  {
    label: "Send Broadcast",
    icon: MessageCircle,
    href: "/tools/whatsapp/broadcasts",
    color: "emerald",
  },
  {
    label: "New Campaign",
    icon: Mail,
    href: "/tools/email/campaigns",
    color: "blue",
  },
  {
    label: "Add Contact",
    icon: Users,
    href: "/tools/crm/contacts",
    color: "violet",
  },
  {
    label: "Run Audit",
    icon: Search,
    href: "/tools/seo/audit",
    color: "orange",
  },
  {
    label: "Create Ad",
    icon: Megaphone,
    href: "/tools/google-ads/campaigns",
    color: "yellow",
  },
  {
    label: "View Analytics",
    icon: PieChart,
    href: "/tools/analytics/overview",
    color: "cyan",
  },
];

const stats = [
  {
    label: "Messages Sent",
    value: "12,456",
    change: "+18%",
    icon: MessageCircle,
  },
  { label: "Emails Delivered", value: "45,230", change: "+12%", icon: Mail },
  { label: "New Leads", value: "342", change: "+24%", icon: Users },
  { label: "Active Campaigns", value: "8", change: "+2", icon: TrendingUp },
];

const recentActivities = [
  {
    text: "WhatsApp broadcast 'New Year Sale' sent to 2,450 contacts",
    time: "2 hours ago",
    icon: MessageCircle,
  },
  {
    text: "Email campaign 'Weekly Newsletter' delivered to 8,920 subscribers",
    time: "4 hours ago",
    icon: Mail,
  },
  {
    text: "3 new leads captured from Google Ads campaign",
    time: "5 hours ago",
    icon: Users,
  },
  {
    text: "SEO audit completed: 3 issues found on example.com",
    time: "Yesterday",
    icon: Search,
  },
  {
    text: "Automation 'Welcome Series' triggered for 45 new contacts",
    time: "Yesterday",
    icon: Zap,
  },
];

const upcomingTasks = [
  { label: "Send Valentine's Day campaign", due: "Feb 14", module: "Email" },
  {
    label: "Review WhatsApp template submissions",
    due: "Today",
    module: "WhatsApp",
  },
  { label: "Monthly SEO report for client", due: "Feb 15", module: "SEO" },
  {
    label: "Team meeting: Campaign review",
    due: "Tomorrow",
    module: "Calendar",
  },
];

const usageMeters = [
  { label: "WhatsApp Messages", used: 12456, total: 25000, unit: "messages" },
  { label: "Emails Sent", used: 45230, total: 100000, unit: "emails" },
  { label: "CRM Contacts", used: 3420, total: 10000, unit: "contacts" },
  { label: "API Calls", used: 89234, total: 500000, unit: "calls" },
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Onboarding Checklist */}
      <OnboardingChecklist />

      {/* Welcome Banner */}
      <section className="rounded-xl border border-border bg-gradient-to-r from-primary-600/20 to-primary-600/5 p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary-400">
              Welcome back
            </p>
            <h1 className="heading-app text-foreground mt-2">
              Good morning! Here is your marketing overview.
            </h1>
            <p className="mt-2 text-sm text-foreground/60">
              Your Professional plan is active. All systems operational.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-600 shrink-0"
          >
            Open Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-muted p-5"
          >
            <div className="flex items-center justify-between">
              <stat.icon className="h-5 w-5 text-primary-400" />
              <span className="text-xs font-bold text-primary-400">
                {stat.change}
              </span>
            </div>
            <p className="mt-2 text-xl font-semibold text-foreground">{stat.value}</p>
            <p className="text-sm text-foreground/50">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="heading-card text-foreground mb-4">Quick Actions</h2>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-2 rounded-xl border border-border bg-muted p-4 text-center transition hover:border-primary/30 hover:bg-accent"
            >
              <action.icon className="h-6 w-6 text-primary-400" />
              <span className="text-xs font-medium text-foreground/80">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Two Column: Activity + Tasks */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <div className="rounded-xl border border-border bg-muted p-6">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-5 w-5 text-primary-400" />
            <h2 className="heading-card text-foreground">Recent Activity</h2>
          </div>
          <div className="space-y-3">
            {recentActivities.map((activity, idx) => (
              <div
                key={idx}
                className="flex gap-3 rounded-lg border border-border bg-muted p-3"
              >
                <activity.icon className="h-4 w-4 text-foreground/40 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-foreground/80">{activity.text}</p>
                  <p className="text-xs text-foreground/30 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="rounded-xl border border-border bg-muted p-6">
          <div className="flex items-center gap-2 mb-4">
            <CalendarCheck className="h-5 w-5 text-muted-foreground" />
            <h2 className="heading-card text-foreground">Upcoming Tasks</h2>
          </div>
          <div className="space-y-3">
            {upcomingTasks.map((task, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg border border-border bg-muted p-3"
              >
                <div>
                  <p className="text-sm text-foreground/80">{task.label}</p>
                  <p className="text-xs text-foreground/30">{task.module}</p>
                </div>
                <span className="text-xs font-bold text-primary-400">
                  {task.due}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Usage Meters */}
      <section className="rounded-xl border border-border bg-muted p-6">
        <h2 className="heading-card text-foreground mb-4">Subscription Usage</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {usageMeters.map((meter) => {
            const pct = Math.round((meter.used / meter.total) * 100);
            return (
              <div key={meter.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground/60">{meter.label}</span>
                  <span className="text-foreground/40">{pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      pct > 80 ? "bg-warning" : "bg-primary",
                    )}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-foreground/40">
                  {meter.used.toLocaleString()} / {meter.total.toLocaleString()}{" "}
                  {meter.unit}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
