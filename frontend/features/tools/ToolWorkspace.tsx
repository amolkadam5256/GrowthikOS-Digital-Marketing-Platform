import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  MessageSquare,
  MousePointerClick,
  Plus,
  Radio,
  ShieldCheck,
} from "lucide-react";

import { getTool, getToolSection, type ToolDefinition } from "./toolRegistry";

export function ToolWorkspace({
  toolSlug,
  sectionSlug,
}: {
  toolSlug: string;
  sectionSlug: string;
}) {
  const tool = getTool(toolSlug);
  if (!tool || tool.status === "locked") {
    notFound();
  }

  const section = getToolSection(tool, sectionSlug);
  if (!section) {
    notFound();
  }

  const page = buildSectionContent(tool, section.slug);

  return (
    <main className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[260px_1fr]">
      <aside className="rounded-lg border border-border bg-surface p-3 shadow-xl">
        <div className="rounded-lg border border-border bg-background/70 p-4">
          <span className="grid h-12 w-12 place-items-center rounded-lg bg-primary/15 text-primary-300">
            <tool.icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="heading-app text-foreground mt-4">{tool.name}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{tool.description}</p>
        </div>
        <nav className="mt-3 space-y-1" aria-label={`${tool.name} sections`}>
          {tool.sections.map((item) => {
            const active = item.slug === section.slug;
            return (
              <Link
                key={item.slug}
                href={`/tools/${tool.slug}/${item.slug}`}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition ${
                  active ? "bg-primary text-white" : "text-muted-foreground hover:bg-surface hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <section className="min-w-0 space-y-6">
        <div className="rounded-lg border border-border bg-surface p-6 shadow-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-300">
            {tool.shortName} / {section.label}
          </p>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="heading-card text-foreground max-w-3xl">
                {page.title}
              </h2>
              <p className="mt-3 max-w-2xl text-xs leading-6 text-muted-foreground">{section.description}</p>
            </div>
            <Link href={page.primaryHref} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600">
              {page.primaryAction}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {page.metrics.map((metric) => (
            <article key={metric.label} className="rounded-lg border border-border bg-background/70 p-5 shadow-lg">
              <p className="text-sm font-bold text-muted-foreground">{metric.label}</p>
              <p className="mt-2 text-xl font-bold text-foreground">{metric.value}</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{metric.detail}</p>
            </article>
          ))}
        </div>

        <section className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="rounded-lg border border-border bg-surface p-5 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-foreground">{page.mainTitle}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{page.mainDescription}</p>
              </div>
              <span className="rounded-lg bg-primary-400/10 px-2 py-1 text-xs font-bold uppercase text-primary-300">
                Live model
              </span>
            </div>
            <div className="mt-5 space-y-3">
              {page.rows.map((row) => (
                <div key={row.title} className="grid gap-3 rounded-lg border border-border bg-background/70 p-4 md:grid-cols-[1fr_130px_130px] md:items-center">
                  <div>
                    <p className="font-bold text-foreground">{row.title}</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{row.description}</p>
                  </div>
                  <span className="text-sm font-bold text-primary-300">{row.status}</span>
                  <span className="text-sm font-bold text-muted-foreground">{row.meta}</span>
                </div>
              ))}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-lg border border-border bg-surface p-5 shadow-xl">
              <h3 className="font-bold text-foreground">Quick actions</h3>
              <div className="mt-4 space-y-2">
                {page.actions.map((action) => (
                  <button key={action} type="button" className="flex w-full items-center justify-between rounded-lg border border-border bg-background/70 px-3 py-2 text-left text-sm font-bold text-foreground transition hover:border-primary">
                    {action}
                    <Plus className="h-4 w-4 text-primary-300" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-background/70 p-5 shadow-xl">
              <h3 className="font-bold text-foreground">Operational checks</h3>
              <div className="mt-4 space-y-3">
                {page.checks.map((check) => (
                  <div key={check} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-300" aria-hidden="true" />
                    {check}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}

function buildSectionContent(tool: ToolDefinition, section: string) {
  const isWhatsapp = tool.slug === "whatsapp";
  const channel = isWhatsapp ? "WhatsApp" : "Email";

  const base = {
    title: `${channel} ${titleCase(section)}`,
    primaryAction: isWhatsapp ? "Create broadcast" : "Create campaign",
    primaryHref: `/tools/${tool.slug}/campaigns`,
    metrics: [
      { label: isWhatsapp ? "Sent" : "Delivered", value: isWhatsapp ? "42.8k" : "118k", detail: "Current billing cycle" },
      { label: isWhatsapp ? "Delivery" : "Open rate", value: isWhatsapp ? "96.8%" : "38.4%", detail: "Healthy vs benchmark" },
      { label: isWhatsapp ? "Read rate" : "Click rate", value: isWhatsapp ? "74.2%" : "6.9%", detail: "Engagement quality" },
      { label: "Automations", value: "27", detail: "Live workflows" },
    ],
    mainTitle: `${channel} operations`,
    mainDescription: "Focused workspace data for this module only.",
    rows: [
      { title: "Festival promotion", description: "High-intent audience segment with approved creative.", status: "Scheduled", meta: "8:30 PM" },
      { title: "New lead nurture", description: "Runs after a form submission or direct conversation.", status: "Live", meta: "12 steps" },
      { title: "Reactivation sequence", description: "Targets inactive contacts with controlled frequency.", status: "Draft", meta: "Needs review" },
    ],
    actions: ["Import contacts", "Create segment", "Schedule campaign", "Export report"],
    checks: [
      "Organization-level data isolation is enforced.",
      "Provider credentials are scoped to this workspace.",
      "Usage is metered before every bulk send.",
    ],
  };

  const sectionOverrides: Record<string, Partial<typeof base>> = {
    inbox: {
      title: "Live WhatsApp Inbox",
      primaryAction: "Assign conversation",
      rows: [
        { title: "Priya Sharma", description: "Asked for pricing after receiving the campaign template.", status: "Open", meta: "2 min ago" },
        { title: "RetailKart Support", description: "Waiting for delivery confirmation from the agent.", status: "Assigned", meta: "Asha" },
        { title: "Lead from landing page", description: "Auto-reply captured budget and city.", status: "Bot active", meta: "Hot" },
      ],
      actions: ["Reply with template", "Assign agent", "Add tag", "Close conversation"],
    },
    contacts: {
      primaryAction: "Import CSV",
      rows: [
        { title: "Pune retail leads", description: "Segment based on city, source, and consent.", status: "18.2k", meta: "Synced" },
        { title: "High intent buyers", description: "Clicked twice or replied yes in the last 14 days.", status: "4.7k", meta: "Active" },
        { title: "Unsubscribed contacts", description: "Suppression list excluded from all campaigns.", status: "612", meta: "Protected" },
      ],
    },
    campaigns: {
      primaryAction: isWhatsapp ? "Create broadcast" : "Create email campaign",
      rows: [
        { title: "Monsoon offer", description: "Scheduled to contacts with recent product interest.", status: "Scheduled", meta: "24.6k" },
        { title: "Welcome sequence push", description: "A/B test for first-touch conversion.", status: "Running", meta: "2 variants" },
        { title: "Dormant lead winback", description: "Limited frequency campaign for inactive leads.", status: "Draft", meta: "Review" },
      ],
    },
    templates: {
      primaryAction: "Create template",
      rows: [
        { title: isWhatsapp ? "order_update_v2" : "Product launch layout", description: "Reusable content block with approved variables.", status: isWhatsapp ? "Approved" : "Published", meta: "Utility" },
        { title: isWhatsapp ? "festival_offer_v1" : "Newsletter digest", description: "Waiting for final policy or brand review.", status: "Pending", meta: "Marketing" },
        { title: isWhatsapp ? "feedback_request" : "Abandoned cart", description: "Needs stronger unsubscribe and footer treatment.", status: "Needs edit", meta: "Fix" },
      ],
    },
    automations: {
      primaryAction: "Build flow",
      rows: [
        { title: "New lead qualification", description: "Captures need, budget, city, and urgency.", status: "Live", meta: "9 nodes" },
        { title: "Post-purchase follow-up", description: "Sends care guide, review request, and upsell.", status: "Live", meta: "6 nodes" },
        { title: "No-response reminder", description: "Stops automatically after opt-out or conversion.", status: "Guarded", meta: "Safe" },
      ],
      actions: ["Add trigger", "Create branch", "Test flow", "Publish changes"],
    },
    reports: {
      primaryAction: "Export report",
      rows: [
        { title: "Delivery trend", description: "Performance by day, provider, and campaign.", status: "+8.2%", meta: "Improved" },
        { title: "Engagement quality", description: "Read, click, reply, and conversion depth.", status: "Strong", meta: "Top 20%" },
        { title: "Cost and margin", description: "Provider cost vs customer billing margin.", status: "31%", meta: "Healthy" },
      ],
    },
    settings: {
      primaryAction: "Save settings",
      rows: [
        { title: isWhatsapp ? "Business number" : "Sender domain", description: isWhatsapp ? "+91 98765 43210 connected to Cloud API." : "growthikmedia.com SPF, DKIM, and DMARC verification.", status: "Connected", meta: "Verified" },
        { title: "Webhook endpoint", description: "Receives provider events and delivery callbacks.", status: "Healthy", meta: "99.94%" },
        { title: "Permission policy", description: "Controls which team members can send or approve campaigns.", status: "RBAC", meta: "Enabled" },
      ],
      actions: ["Rotate API key", "Test webhook", "Edit permissions", "Open audit log"],
      checks: [
        "Secrets are never exposed in the browser.",
        "Webhook retries are logged and traceable.",
        "Only approved roles can publish campaigns.",
      ],
    },
  };

  return { ...base, ...sectionOverrides[section] };
}

function titleCase(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
