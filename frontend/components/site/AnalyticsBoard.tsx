"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import { Sample } from "./kit";
import { LineChart } from "./LineChart";
import { Count } from "./motion";

const rupees = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;
const ranges = [4, 8, 12];
/** Share of leads, revenue per lead and spend per lead for each sample channel. */
const channels = [
  { name: "Organic search", share: 0.46, worth: 2100, cost: 130, color: "var(--primary)" },
  { name: "Paid ads", share: 0.31, worth: 1900, cost: 965, color: "var(--contrast)" },
  { name: "Social", share: 0.15, worth: 1300, cost: 600, color: "var(--neutral)" },
  { name: "Direct", share: 0.08, worth: 2300, cost: 90, color: "#f5a3aa" },
];
const weekly = [62, 74, 70, 91, 86, 104, 98, 118, 126, 121, 148, 186];
const funnel = [["Visits", 1], ["Clicks", 0.42], ["Leads", 0.15], ["Customers", 0.04]] as const;
const cohorts = [[100, 62, 48, 41, 38], [100, 66, 51, 45], [100, 64, 55], [100, 71], [100]];
const heat = Array.from({ length: 7 }, (_, day) => Array.from({ length: 12 }, (_, hour) => Math.round(Math.max(0.06, Math.sin((hour + 1) / 3.6) * (day > 4 ? 0.45 : 0.95) * (0.75 + ((day * 5 + hour * 3) % 7) / 20)) * 100) / 100));

const Panel = ({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) => <div className={cn("min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6", className)}><h3 className="font-sans! text-base font-semibold tracking-normal">{title}</h3><div className="mt-5">{children}</div></div>;

export function AnalyticsBoard() {
  const [weeks, setWeeks] = useState(12);
  const [on, setOn] = useState(channels.map((c) => c.name));

  const data = useMemo(() => {
    const chosen = channels.filter((c) => on.includes(c.name));
    const part = weekly.slice(-weeks);
    const sum = (of: (c: (typeof channels)[number]) => number) => chosen.reduce((total, c) => total + of(c), 0);
    const total = part.reduce((a, b) => a + b, 0);
    const revenue = part.map((leads) => Math.round(leads * sum((c) => c.share * c.worth)));
    const spend = part.map((leads) => Math.round(leads * sum((c) => c.share * c.cost)));
    const add = (list: number[]) => list.reduce((a, b) => a + b, 0);
    return {
      revenue, spend, leads: Math.round(total * sum((c) => c.share)), revenueSum: add(revenue), roas: add(revenue) / add(spend),
      labels: part.map((_, i) => `W${12 - weeks + i + 1}`),
      sources: chosen.map((c) => ({ ...c, leads: Math.round(total * c.share) })),
    };
  }, [weeks, on]);

  const toggle = (name: string) => setOn((now) => (now.includes(name) ? (now.length > 1 ? now.filter((n) => n !== name) : now) : channels.map((c) => c.name).filter((n) => n === name || now.includes(n))));

  return (
    <div className="site-mist rounded-3xl border border-border p-4 sm:p-6 lg:p-8">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Period" className="flex rounded-full border border-border bg-card p-1">
          {ranges.map((n) => <button key={n} type="button" aria-pressed={weeks === n} onClick={() => setWeeks(n)} className={cn("min-h-9 rounded-full px-4 text-sm font-medium", weeks === n ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>{`${n} weeks`}</button>)}
        </div>
        <div role="group" aria-label="Channels" className="flex flex-wrap gap-2">
          {channels.map((c) => <button key={c.name} type="button" aria-pressed={on.includes(c.name)} onClick={() => toggle(c.name)} className={cn("flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium", on.includes(c.name) ? "border-foreground/40" : "border-border text-muted-foreground opacity-60")}><i className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />{c.name}</button>)}
        </div>
        <Sample className="ms-auto bg-card" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        {([["Leads", data.leads, "", "", 0], ["Revenue", data.revenueSum, "₹", "", 0], ["ROAS", data.roas, "", "x", 1], ["Conversion rate", 3.8, "", "%", 1]] as const).map(([label, to, prefix, suffix, decimals]) => (
          <div key={label} className="flex items-baseline justify-between rounded-2xl border border-border bg-card p-5 sm:block"><p className="text-sm text-muted-foreground">{label}</p><p className="text-2xl font-semibold sm:mt-2 sm:text-3xl"><Count to={to} prefix={prefix} suffix={suffix} decimals={decimals} /></p></div>
        ))}
        <Panel title="Revenue and ad spend" className="lg:col-span-3">
          <div className="mb-4 flex gap-5 text-sm text-muted-foreground"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-primary" />Revenue</span><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-(--contrast)" />Ad spend</span></div>
          <LineChart label="Revenue and ad spend" labels={data.labels} series={[{ name: "Revenue", color: "var(--primary)", values: data.revenue, format: rupees }, { name: "Ad spend", color: "var(--contrast)", values: data.spend, format: rupees }]} className="[&>div:first-child]:h-60" />
        </Panel>
        <Panel title="Funnel">
          <ul className="space-y-3">
            {funnel.map(([name, part], i) => <li key={name}><div className="flex justify-between text-sm"><span>{name}</span><span className="tabular-nums text-muted-foreground">{Math.round(part * 100)}%</span></div><div className="mt-1.5 h-9 rounded-lg bg-primary" style={{ width: `${Math.max(part * 100, 6)}%`, opacity: 1 - i * 0.2 }} /></li>)}
          </ul>
        </Panel>
        <Panel title="Where leads come from" className="lg:col-span-2">
          <div dir="ltr" className="h-56">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 400, height: 224 }}>
              <BarChart data={data.sources} margin={{ left: -18, right: 4, top: 4 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} interval={0} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <Tooltip cursor={{ fill: "var(--surface)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 10, color: "var(--foreground)" }} itemStyle={{ color: "var(--foreground)" }} />
                <Bar dataKey="leads" name="Leads" radius={[8, 8, 0, 0]} maxBarSize={64}>{data.sources.map((c) => <Cell key={c.name} fill={c.color} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Customers who come back">
          <table className="w-full border-separate border-spacing-1 text-center text-xs tabular-nums" translate="no">
            <tbody>{cohorts.map((row, r) => <tr key={r}><th scope="row" className="pe-1 text-start font-normal text-muted-foreground">M{r + 1}</th>{Array.from({ length: 5 }, (_, i) => <td key={i} className="h-9 rounded-md" style={row[i] ? { background: `color-mix(in srgb, var(--primary) ${row[i]}%, var(--card))`, color: row[i] > 52 ? "#fff" : "var(--foreground)" } : undefined}>{row[i] && `${row[i]}%`}</td>)}</tr>)}</tbody>
          </table>
        </Panel>
        <Panel title="Busiest hours">
          <div className="grid gap-1" dir="ltr" role="img" aria-label="Sample heatmap: most visits on weekday mornings">{heat.map((row, d) => <div key={d} className="grid grid-cols-12 gap-1">{row.map((v, h) => <span key={h} className="h-6 rounded" style={{ background: "var(--primary)", opacity: v }} />)}</div>)}</div>
        </Panel>
      </div>
    </div>
  );
}
