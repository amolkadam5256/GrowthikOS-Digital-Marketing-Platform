"use client";

import Link from "next/link";
import {
  AlertTriangle, ArrowUpRight, BarChart3, CheckCheck, Clock, Eye, Mail, MailOpen, MailX, Megaphone, MessageCircle,
  MessagesSquare, MousePointerClick, Plus, Reply, Send, UserMinus, Users, type LucideIcon,
} from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { LineChart } from "@/components/site/LineChart";
import { useApi } from "@/hooks/useApi";
import { cn } from "@/lib/utils";
import { whatsappService, type WhatsAppDashboard } from "@/services/whatsappService";

const statuses: Record<string, { label: string; color: string }> = {
  SENT: { label: "Sent", color: "var(--success)" },
  SENDING: { label: "Sending", color: "var(--contrast)" },
  SCHEDULED: { label: "Scheduled", color: "var(--neutral)" },
  DRAFT: { label: "Draft", color: "color-mix(in srgb, var(--neutral) 45%, transparent)" },
  FAILED: { label: "Failed", color: "var(--primary)" },
};
const statusOf = (status: string) => statuses[status] ?? { label: status, color: "var(--neutral)" };
const number = (value: number) => value.toLocaleString("en-IN");
const share = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
const small = "inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-foreground transition hover:bg-accent";

function Panel({ title, icon: Icon, action, children, className }: {
  title: string; icon?: LucideIcon; action?: React.ReactNode; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={cn("min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5", className)}>
      <div className="mb-4 flex min-h-9 flex-wrap items-center justify-between gap-2">
        <h2 className="heading-card flex items-center gap-2 text-foreground">
          {Icon && <Icon className="h-4 w-4 text-primary-400" aria-hidden="true" />}{title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

type Figure = { label: string; amount: number; note?: string; icon: LucideIcon; bad?: boolean };

function Channel({ title, icon, today, month, report, figures }: {
  title: string; icon: LucideIcon; today: number; month: number; report: string; figures: Figure[];
}) {
  return (
    <Panel title={title} icon={icon} action={<Link href={report} className={small}><BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />Report</Link>}>
      <p className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span><span>Today</span> <b className="tabular-nums text-foreground">{number(today)}</b></span>
        <span><span>This month</span> <b className="tabular-nums text-foreground">{number(month)}</b></span>
      </p>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {figures.map((figure) => (
          <div key={figure.label} className="min-w-0 rounded-lg border border-border bg-background p-3">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><figure.icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{figure.label}</dt>
            <dd className="mt-1.5 text-xl font-bold tabular-nums text-foreground">{number(figure.amount)}</dd>
            {figure.note && <dd className={cn("mt-0.5 text-xs", figure.bad && figure.amount ? "text-warning" : "text-muted-foreground")}>{figure.note}</dd>}
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function ByDay({ days }: { days: WhatsAppDashboard["days"] }) {
  const labels = days.map(({ day }) => new Date(`${day}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" }));
  const series = [
    { name: "WhatsApp", color: "var(--primary-400)", values: days.map((d) => d.whatsapp) },
    { name: "Email", color: "var(--contrast)", values: days.map((d) => d.email) },
    { name: "Replies", color: "var(--neutral)", values: days.map((d) => d.replies), dash: "7 5" },
    { name: "Failed", color: "var(--warning)", values: days.map((d) => d.failed), dash: "2 5" },
  ];
  if (!series.some((s) => s.values.some(Boolean))) {
    return <p className="grid min-h-56 place-items-center text-center text-sm text-muted-foreground">Nothing was sent in the last 14 days</p>;
  }
  return (
    <>
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
        {series.map((s) => (
          <li key={s.name} className="flex items-center gap-2">
            <svg width="18" height="4" aria-hidden="true"><line x1="0" x2="18" y1="2" y2="2" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dash} /></svg>{s.name}
          </li>
        ))}
      </ul>
      <LineChart label="Messages per day in the last 14 days" labels={labels} series={series} className="[&>div:first-child]:h-52" />
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-xs font-semibold text-muted-foreground hover:text-foreground">Show as a table</summary>
        <table className="mt-3 w-full text-xs tabular-nums">
          <thead><tr className="text-muted-foreground"><th className="py-1.5 text-start font-medium">Day</th>{series.map((s) => <th key={s.name} className="text-end font-medium">{s.name}</th>)}</tr></thead>
          <tbody>{labels.map((label, i) => <tr key={label} className="border-t border-border text-foreground"><td className="py-1.5" translate="no">{label}</td>{series.map((s) => <td key={s.name} className="text-end">{number(s.values[i])}</td>)}</tr>)}</tbody>
        </table>
      </details>
    </>
  );
}

function ByStatus({ list }: { list: WhatsAppDashboard["statuses"] }) {
  const total = list.reduce((sum, item) => sum + item.count, 0);
  if (!total) return <p className="grid min-h-56 place-items-center text-center text-sm text-muted-foreground">No campaigns yet</p>;
  const parts = list.map((item, i) => ({
    ...statusOf(item.status), ...item,
    size: (item.count / total) * 100, start: (list.slice(0, i).reduce((sum, before) => sum + before.count, 0) / total) * 100,
  }));
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-40 w-40">
        <svg viewBox="0 0 100 100" className="-rotate-90" aria-hidden="true">
          {parts.map((part) => (
            <circle
              key={part.status} cx="50" cy="50" r="40" fill="none" stroke={part.color} strokeWidth="13" pathLength="100"
              strokeDasharray={`${parts.length > 1 ? Math.max(part.size - 0.8, 0.5) : 100} 100`} strokeDashoffset={-part.start}
            />
          ))}
        </svg>
        <p className="absolute inset-0 grid place-content-center text-center">
          <b className="text-2xl tabular-nums text-foreground">{number(total)}</b><span className="text-xs text-muted-foreground">Campaigns</span>
        </p>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {parts.map((part) => (
          <li key={part.status} className="flex items-center gap-2 text-muted-foreground">
            <i className="h-2.5 w-2.5 rounded-full" style={{ background: part.color }} /><span>{part.label}</span>
            <b className="ms-auto tabular-nums text-foreground">{number(part.count)}</b><span className="w-10 text-end text-xs tabular-nums">{share(part.count, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function WhatsAppOverview() {
  const { data, error } = useApi(whatsappService.dashboard);
  if (error && !data) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <div className="grid gap-4 lg:grid-cols-2" aria-busy="true">{[1, 2, 3, 4].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl bg-muted" />)}</div>;

  const { whatsapp, email } = data;
  const top: [string, number, LucideIcon, string][] = [
    ["Contacts", data.contacts, Users, "/tools/whatsapp/contacts"],
    ["Campaigns", data.campaigns, Megaphone, "/tools/whatsapp/campaigns"],
    ["Open chats", data.open_chats, MessagesSquare, "/tools/whatsapp/inbox"],
    ["Waiting to be sent", data.queue, Clock, "/tools/whatsapp/campaigns"],
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="heading-app text-foreground">WhatsApp Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">WhatsApp and email side by side, from your saved campaigns and chats.</p>
        </div>
        <Link href="/tools/whatsapp/campaigns" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary-600">
          <Plus className="h-4 w-4" aria-hidden="true" />New campaign
        </Link>
      </div>

      {!whatsapp.sent && !email.sent && (
        <p role="note" className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-muted-foreground">
          GrowthikOS cannot send campaigns yet. These numbers start to move when WhatsApp Business and campaign email are connected.
        </p>
      )}

      <nav aria-label="Totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {top.map(([label, amount, Icon, href]) => (
          <Link key={label} href={href} className="group flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card p-3 transition hover:border-primary/40 sm:p-4">
            <span className="hidden h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-400 sm:grid"><Icon className="h-5 w-5" aria-hidden="true" /></span>
            <span className="min-w-0"><b className="block text-2xl tabular-nums text-foreground">{number(amount)}</b><span className="text-xs text-muted-foreground">{label}</span></span>
            <ArrowUpRight className="ms-auto h-4 w-4 shrink-0 self-start text-muted-foreground group-hover:text-primary-400" aria-hidden="true" />
          </Link>
        ))}
      </nav>

      <Channel title="WhatsApp" icon={MessageCircle} today={whatsapp.today} month={whatsapp.month} report="/tools/whatsapp/reports" figures={[
        { label: "Sent", amount: whatsapp.sent, icon: Send },
        { label: "Delivered", amount: whatsapp.delivered, note: `${share(whatsapp.delivered, whatsapp.sent)}% of sent`, icon: CheckCheck },
        { label: "Read", amount: whatsapp.read, note: `${share(whatsapp.read, whatsapp.sent)}% of sent`, icon: Eye },
        { label: "Replies", amount: whatsapp.replies, note: "From customers", icon: Reply },
        { label: "Failed", amount: whatsapp.failed, note: whatsapp.failed ? "Needs attention" : "All good", icon: AlertTriangle, bad: true },
      ]} />
      <Channel title="Email" icon={Mail} today={email.today} month={email.month} report="/tools/email/overview" figures={[
        { label: "Sent", amount: email.sent, icon: Send },
        { label: "Opened", amount: email.opened, note: `${share(email.opened, email.sent)}% of sent`, icon: MailOpen },
        { label: "Clicked", amount: email.clicked, note: `${share(email.clicked, email.sent)}% of sent`, icon: MousePointerClick },
        { label: "Bounced", amount: email.bounced, note: email.bounced ? "Needs attention" : "All good", icon: MailX, bad: true },
        { label: "Unsubscribed", amount: email.unsubscribed, icon: UserMinus },
      ]} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Sent by channel, 14 days" className="lg:col-span-2"><ByDay days={data.days} /></Panel>
        <Panel title="WhatsApp campaigns by status"><ByStatus list={data.statuses} /></Panel>
      </div>

      <div className={cn("grid gap-4", data.activity && "lg:grid-cols-2")}>
        <Panel title="Recent campaigns" action={<Link href="/tools/whatsapp/campaigns" className={small}>See all</Link>}>
          {data.latest.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">No campaigns yet</p> : (
            <table className="w-full table-fixed text-sm">
              <thead><tr className="text-xs text-muted-foreground"><th className="pb-2 text-start font-medium">Name</th><th className="w-28 pb-2 text-start font-medium">Status</th><th className="w-16 pb-2 text-end font-medium">Sent</th></tr></thead>
              <tbody>{data.latest.map((row) => (
                <tr key={row.id} className="border-t border-border">
                  <td className="truncate py-2.5 pe-2 font-medium text-foreground" translate="no" title={row.name}>{row.name}</td>
                  <td className="text-muted-foreground"><i className="me-2 inline-block h-2 w-2 rounded-full" style={{ background: statusOf(row.status).color }} /><span>{statusOf(row.status).label}</span></td>
                  <td className="text-end tabular-nums text-foreground">{number(row.sent)}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </Panel>
        {data.activity && (
          <Panel title="Recent activity" action={<Link href="/dashboard/audit-logs" className={small}>See all</Link>}>
            {data.activity.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">Nothing yet</p> : (
              <ul className="divide-y divide-border">{data.activity.map((row) => (
                <li key={row.id} className="flex items-start gap-3 py-2.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-foreground">{row.description || row.action.replace(/[._]/g, " ")}</p>
                    <p className="truncate text-xs text-muted-foreground" translate="no">{row.name}</p>
                  </div>
                  <time dateTime={row.created_at} className="shrink-0 text-xs text-muted-foreground" translate="no">
                    {new Date(row.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                  </time>
                </li>
              ))}</ul>
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}
