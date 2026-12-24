"use client";

import Link from "next/link";
import {
  Activity,
  BadgeIndianRupee,
  BarChart3,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Database,
  FileCheck2,
  Gauge,
  KeyRound,
  Mail,
  MessageCircle,
  Radio,
  Settings2,
  ShieldCheck,
  ToggleRight,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import { DashboardNav } from "./DashboardNav";

type PageMode = "overview" | "admin" | "modules";

const customerMetrics = [
  { label: "WhatsApp sent", value: "42,860", detail: "68% of monthly limit", icon: MessageCircle },
  { label: "Email open rate", value: "38.4%", detail: "+5.2% from last month", icon: Mail },
  { label: "Active contacts", value: "18,240", detail: "9 segments synced", icon: Users },
  { label: "Automations live", value: "27", detail: "4 need review", icon: Workflow },
];

const adminMetrics = [
  { label: "MRR", value: "₹8.6L", detail: "Subscriptions plus usage margin", icon: BadgeIndianRupee },
  { label: "Customers", value: "148", detail: "121 active, 19 trial, 8 paused", icon: Users },
  { label: "Message margin", value: "31%", detail: "WhatsApp and email blended", icon: CircleDollarSign },
  { label: "System health", value: "99.94%", detail: "API, webhook, queue uptime", icon: Gauge },
];

const organizations = [
  { name: "Growthik Media", plan: "Pro Agency", status: "Active", whatsapp: "20k", email: "100k" },
  { name: "Pune Clinics Group", plan: "Growth", status: "Trial", whatsapp: "5k", email: "25k" },
  { name: "RetailKart India", plan: "Starter", status: "Active", whatsapp: "Off", email: "5k" },
  { name: "EduLaunch", plan: "Growth", status: "Watch", whatsapp: "5k", email: "25k" },
];

const moduleCards = [
  {
    name: "WhatsApp Automation",
    icon: MessageCircle,
    status: "Cloud API ready",
    href: "/tools/whatsapp",
    summary: "Broadcasts, template approval, live inbox, chatbot flows, automation rules, and delivery reports.",
    stats: ["12 campaigns scheduled", "96.8% delivery", "4 templates pending"],
    actions: [
      { label: "Create broadcast", href: "/tools/whatsapp/campaigns" },
      { label: "Review templates", href: "/tools/whatsapp/templates" },
      { label: "Open live inbox", href: "/tools/whatsapp/inbox" },
    ],
  },
  {
    name: "Email Marketing",
    icon: Mail,
    status: "Provider adapter ready",
    href: "/tools/email",
    summary: "Campaign builder, segments, drip workflows, SPF/DKIM/DMARC checks, bounce tracking, and analytics.",
    stats: ["18 active segments", "38.4% open rate", "1 domain warning"],
    actions: [
      { label: "Build campaign", href: "/tools/email/campaigns" },
      { label: "Verify domain", href: "/tools/email/settings" },
      { label: "Create automation", href: "/tools/email/automations" },
    ],
  },
  {
    name: "Billing & Usage",
    icon: BadgeIndianRupee,
    status: "Razorpay/Stripe model",
    href: "/billing",
    summary: "Plan limits, subscription state, failed payment alerts, overage pricing, and module access rules.",
    stats: ["₹8.6L MRR", "31% usage margin", "7 failed renewals"],
    actions: [
      { label: "Update plans", href: "/billing" },
      { label: "Export usage", href: "/dashboard/billing" },
      { label: "Review failed payments", href: "/billing" },
    ],
  },
];

const buildSequence = [
  { label: "Tenant auth", detail: "Signup creates organization, owner user, roles, and plan limits.", icon: KeyRound },
  { label: "Super admin", detail: "Manage customers, module toggles, billing, usage, health, and support.", icon: ShieldCheck },
  { label: "WhatsApp first", detail: "Meta Cloud API integration, webhooks, templates, inbox, and broadcasts.", icon: MessageCircle },
  { label: "Email second", detail: "SendGrid, SES, Mailgun, or Postmark adapter with compliance checks.", icon: Mail },
  { label: "Usage metering", detail: "Every message, email, API call, and provider cost scoped to organization.", icon: Database },
];

const complianceItems = [
  "Every customer data table includes organization_id isolation.",
  "WhatsApp templates show approval state before business-initiated sends.",
  "Marketing emails include unsubscribe and sender business address.",
  "Provider credentials are stored per organization with encrypted secrets.",
  "Queues handle bulk sends so requests never block on large campaigns.",
];

export function SaasSuiteDashboard({ mode }: { mode: PageMode }) {
  const isAdmin = mode === "admin";
  const isModules = mode === "modules";
  const metrics = isAdmin ? adminMetrics : customerMetrics;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <DashboardNav />

        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-lg border border-border bg-muted p-6 shadow-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-primary-300">
              Multi-tenant SaaS platform
            </p>
            <h1 className="heading-app text-foreground mt-3 max-w-3xl">
              {isAdmin
                ? "Super Admin control center for every customer, module, and rupee."
                : isModules
                  ? "WhatsApp, email, billing, and automation modules in one workspace."
                  : "Customer dashboard for campaigns, contacts, usage, and growth workflows."}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Built from the brief: one codebase, many organizations, shared login, module access by plan, provider-backed sending, usage metering, and strict data isolation.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Meta WhatsApp Cloud API", "SendGrid/SES/Mailgun", "Razorpay/Stripe", "Redis queue", "PostgreSQL tenants"].map((item) => (
                <span key={item} className="rounded-lg border border-border bg-card px-3 py-2 text-xs font-bold text-muted-foreground">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {metrics.map((metric) => (
              <MetricCard key={metric.label} {...metric} />
            ))}
          </div>
        </section>

        {isAdmin ? <AdminPanel /> : isModules ? <ModulePanel /> : <CustomerPanel />}

        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Panel title="Build Order" icon={Clock3}>
            <div className="space-y-3">
              {buildSequence.map((step, index) => (
                <div key={step.label} className="grid grid-cols-[36px_1fr] gap-3 rounded-lg border border-border bg-card/70 p-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-sm font-semibold text-foreground">
                    {index + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <step.icon className="h-4 w-4 text-primary-300" aria-hidden="true" />
                      <p className="text-sm font-semibold text-foreground">{step.label}</p>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Compliance & Isolation" icon={FileCheck2}>
            <div className="grid gap-3 sm:grid-cols-2">
              {complianceItems.map((item) => (
                <div key={item} className="flex gap-3 rounded-lg border border-border bg-card/70 p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary-400" aria-hidden="true" />
                  <p className="text-sm leading-6 text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </Panel>
        </section>
      </div>
    </div>
  );
}

function CustomerPanel() {
  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Panel title="Customer Unified Dashboard" icon={Activity}>
        <div className="grid gap-4 md:grid-cols-3">
          {moduleCards.slice(0, 2).map((module) => (
            <ModuleSummary key={module.name} module={module} />
          ))}
          <div className="rounded-lg border border-border bg-card/70 p-4">
            <p className="text-sm font-semibold text-foreground">Current plan</p>
            <p className="mt-2 text-xl font-semibold text-primary-300">Growth</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">WhatsApp plus email enabled, white-label reports locked until Pro Agency.</p>
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <Progress label="WhatsApp quota" value="68%" width="68%" />
              <Progress label="Email quota" value="42%" width="42%" />
            </div>
            <Link
              href="/billing"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-white transition hover:bg-primary-600"
            >
              Manage plan
            </Link>
          </div>
        </div>
      </Panel>

      <Panel title="Upcoming Work" icon={Clock3}>
        <div className="space-y-3">
          {["WhatsApp festival broadcast", "Welcome email drip", "Abandoned cart follow-up", "Domain DKIM verification"].map((item) => (
            <div key={item} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card/70 p-3">
              <span className="text-sm font-bold text-muted-foreground">{item}</span>
              <ToggleRight className="h-5 w-5 text-primary-300" aria-hidden="true" />
            </div>
          ))}
        </div>
      </Panel>
    </section>
  );
}

function AdminPanel() {
  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Panel title="Customer Management" icon={Users}>
        <div className="overflow-x-auto rounded-lg border border-border">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-[1.2fr_0.8fr_0.7fr_0.7fr_0.7fr] bg-card px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
              <span>Organization</span><span>Plan</span><span>Status</span><span>WhatsApp</span><span>Email</span>
            </div>
            {organizations.map((org) => (
              <div key={org.name} className="grid grid-cols-[1.2fr_0.8fr_0.7fr_0.7fr_0.7fr] border-t border-border px-4 py-4 text-sm text-muted-foreground">
                <span className="font-bold text-foreground" translate="no">{org.name}</span><span>{org.plan}</span><span>{org.status}</span><span>{org.whatsapp}</span><span>{org.email}</span>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="Admin Controls" icon={Settings2}>
        <div className="space-y-3">
          {["Enable module access", "Review failed webhooks", "Export billing usage", "Open support tickets", "Edit white-label settings"].map((action) => (
            <button key={action} type="button" className="flex w-full items-center justify-between rounded-lg border border-border bg-card/70 px-4 py-3 text-start text-sm font-bold text-foreground transition hover:border-primary">
              {action}
              <Radio className="h-4 w-4 text-primary-300" aria-hidden="true" />
            </button>
          ))}
        </div>
      </Panel>
    </section>
  );
}

function ModulePanel() {
  return (
    <section className="grid gap-6 lg:grid-cols-3">
      {moduleCards.map((module) => (
        <ModuleSummary key={module.name} module={module} detailed />
      ))}
    </section>
  );
}

function ModuleSummary({
  module,
  detailed = false,
}: {
  module: (typeof moduleCards)[number];
  detailed?: boolean;
}) {
  return (
    <article className="rounded-lg border border-border bg-card/70 p-5">
      <Link href={module.href} className="block">
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary/15 text-primary-300">
            <module.icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="rounded-lg bg-primary/10 px-2 py-1 text-xs font-bold text-primary-300">
            {module.status}
          </span>
        </div>
        <h2 className="heading-card text-foreground mt-3 hover:text-primary-400 transition">
          {module.name}
        </h2>
      </Link>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{module.summary}</p>
      <div className="mt-4 space-y-2">
        {module.stats.map((stat) => (
          <div key={stat} className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
            <BarChart3 className="h-4 w-4 text-primary-300" aria-hidden="true" />
            {stat}
          </div>
        ))}
      </div>
      {detailed ? (
        <div className="mt-5 grid gap-2">
          {module.actions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="rounded-lg border border-border bg-background px-3 py-2 text-center text-sm font-bold text-foreground transition hover:border-primary hover:text-primary-400"
            >
              {action.label}
            </Link>
          ))}
        </div>
      ) : (
        <Link
          href={module.href}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-white transition hover:bg-primary-600"
        >
          {`Open ${module.name.split(" ")[0]}`}
        </Link>
      )}
    </article>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}) {
  return (
    <article className="rounded-lg border border-border bg-muted p-4 shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-muted-foreground">{label}</p>
          <p className="mt-1.5 text-xl font-semibold text-foreground">{value}</p>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary-300">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{detail}</p>
    </article>
  );
}

function Panel({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-muted p-5 shadow-xl">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15 text-primary-300">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <h2 className="heading-card text-foreground">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Progress({ label, value, width }: { label: string; value: string; width: string }) {
  return (
    <div>
      <div className="flex justify-between">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-sm bg-muted">
        <div className="h-full rounded-lg bg-primary-400" style={{ width }} />
      </div>
    </div>
  );
}
