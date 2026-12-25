"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { LayoutDashboard, LineChart as LineIcon, Mail, Search, Sparkles, Target, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Count, useScene } from "./motion";
import { Sample } from "./kit";
import { LineChart } from "./LineChart";

const weeks = Array.from({ length: 12 }, (_, i) => `W${i + 1}`);
const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

type Kpi = { label: string; to: number; prefix?: string; suffix?: string; change: string; good: boolean };
type View = { id: string; icon: typeof Search; title: string; kpis: Kpi[]; values: number[]; money?: boolean; advice: string };

const [leads, spend, visits]: Kpi[] = [
  { label: "Leads", to: 1284, change: "+12%", good: true },
  { label: "Ad spend", to: 84200, prefix: "₹", change: "-6%", good: true },
  { label: "Organic visits", to: 18930, change: "+9%", good: true },
];

const views: View[] = [
  { id: "Overview", icon: LayoutDashboard, title: "Leads this quarter", kpis: [leads, spend, visits], values: [62, 74, 70, 91, 86, 104, 98, 118, 126, 121, 148, 186], advice: "Search ads bring your cheapest leads this week. Move 10% of the Meta budget across?" },
  { id: "SEO", icon: Search, title: "Organic visits", kpis: [visits, { label: "Top 10 keywords", to: 41, change: "+5", good: true }, { label: "Page issues", to: 7, change: "-12", good: true }], values: [980, 1120, 1090, 1240, 1380, 1350, 1490, 1620, 1700, 1810, 2010, 3140], advice: "Your best page is the pricing guide. Two topics are close to page one." },
  { id: "Ads", icon: LineIcon, title: "Ad spend", money: true, kpis: [spend, { label: "Cost per lead", to: 268, prefix: "₹", change: "-8%", good: true }, { label: "ROAS", to: 4.2, suffix: "x", change: "+0.4", good: true }], values: [8200, 7900, 8100, 7600, 7200, 7400, 6900, 6700, 6500, 6200, 5900, 5600], advice: "Search ads bring your cheapest leads this week. Move 10% of the Meta budget across?" },
  { id: "Email", icon: Mail, title: "Email clicks", kpis: [{ label: "Emails sent", to: 12400, change: "+18%", good: true }, { label: "Open rate", to: 34, suffix: "%", change: "+3%", good: true }, { label: "Email clicks", to: 1116, change: "+11%", good: true }], values: [40, 62, 58, 80, 76, 92, 88, 104, 110, 128, 134, 144], advice: "Tuesday mornings get the most opens. Schedule the next campaign for 10 AM?" },
  { id: "CRM", icon: Users, title: "Deals won", kpis: [{ label: "Open deals", to: 86, change: "+9", good: true }, { label: "Pipeline value", to: 1240000, prefix: "₹", change: "+14%", good: true }, { label: "Deals won", to: 23, change: "+4", good: true }], values: [1, 1, 2, 1, 2, 2, 1, 3, 2, 2, 3, 3], advice: "Four deals had no activity for ten days. Remind the owners?" },
  { id: "Leads", icon: Target, title: "Leads per week", kpis: [leads, { label: "Qualified leads", to: 412, change: "+15%", good: true }, { label: "Cost per lead", to: 268, prefix: "₹", change: "-8%", good: true }], values: [62, 74, 70, 91, 86, 104, 98, 118, 126, 121, 148, 186], advice: "Leads from the clinic page answer fastest on WhatsApp. Send them there first?" },
];

const channels = [["Organic search", 46, "var(--primary)"], ["Paid ads", 31, "var(--contrast)"], ["Social", 15, "var(--neutral)"], ["Direct", 8, "var(--input)"]] as const;

export function HeroDashboard() {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const view = views[active];

  // The board starts leaning back and stands up straight as the visitor scrolls to it.
  useScene(root, (node) => {
    gsap.fromTo(node.querySelector("[data-board]"), { rotateX: 22, scale: 0.92 }, { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: node, start: "top 95%", end: "top 25%", scrub: 0.5 } });
    gsap.fromTo(node.querySelector("[data-float]"), { y: 90 }, { y: -30, ease: "none", scrollTrigger: { trigger: node, start: "top bottom", end: "bottom 60%", scrub: 0.8 } });
  }, "(min-width: 1024px)");

  return (
    <div ref={root} className="relative [perspective:1800px]">
      <div data-board className="site grid grid-cols-1 origin-bottom overflow-hidden rounded-2xl shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)] lg:grid-cols-[190px_1fr]">
        <div className="border-border bg-secondary/60 p-3 max-lg:border-b lg:border-e lg:p-4">
          <p className="hidden px-3 pb-3 pt-1 text-xs text-muted-foreground lg:block">Workspace</p>
          <div role="group" aria-label="Dashboard view" className="scrollbar-thin flex gap-1 overflow-x-auto lg:flex-col">
            {views.map((item, i) => (
              <button key={item.id} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={cn("relative flex min-h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors", i === active ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}>
                {i === active && <motion.span layoutId="hero-view" className="absolute inset-0 rounded-lg bg-card shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <item.icon className={cn("relative h-4 w-4", i === active && "text-primary-400")} aria-hidden="true" /><span className="relative">{item.id}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="min-w-0 p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3"><p className="text-lg font-semibold">{view.id}</p><Sample /></div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {view.kpis.map((kpi, i) => (
              <div key={i} className="flex items-baseline justify-between gap-2 rounded-xl border border-border p-4 sm:block">
                <p className="truncate text-sm text-muted-foreground">{kpi.label}</p>
                <p className="text-xl font-semibold sm:mt-1 xl:text-3xl"><Count to={kpi.to} prefix={kpi.prefix} suffix={kpi.suffix} decimals={kpi.to % 1 ? 1 : 0} /></p>
                <p className="text-sm font-medium text-success" translate="no">{kpi.change}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.7fr_1fr]">
            <div className="min-w-0 rounded-xl border border-border p-4 sm:p-5">
              <div className="mb-5 flex items-center justify-between gap-3"><p className="font-semibold">{view.title}</p><p className="text-xs text-muted-foreground">Last 12 weeks</p></div>
              <LineChart label={view.title} labels={weeks} series={[{ name: view.title, color: "var(--primary)", values: view.values, format: view.money ? rupees : undefined }]} className="[&>div:first-child]:h-44 sm:[&>div:first-child]:h-56" />
            </div>
            <div className="rounded-xl border border-border p-4 sm:p-5">
              <p className="font-semibold">Where leads come from</p>
              <ul className="mt-5 space-y-4">
                {channels.map(([name, share, color]) => (
                  <li key={name}>
                    <div className="flex justify-between text-sm"><span>{name}</span><span className="tabular-nums text-muted-foreground">{share}%</span></div>
                    <div className="mt-1.5 h-2 rounded-full bg-secondary"><motion.div className="h-2 rounded-full" style={{ background: color }} initial={{ width: 0 }} whileInView={{ width: `${share * 2}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: "easeOut" }} /></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div data-float className="site-dark relative mx-3 -mt-6 rounded-2xl border border-border p-4 shadow-2xl sm:mx-auto sm:max-w-md lg:absolute lg:-bottom-14 lg:end-[-1rem] lg:m-0 lg:w-[340px]">
        <div className="flex items-center gap-3">
          <video className="h-12 w-12 rounded-full object-cover" autoPlay loop muted playsInline preload="metadata" aria-hidden="true"><source src="/robot-mascot.mp4" type="video/mp4" /></video>
          <p className="font-semibold">Growthik AI</p>
          <Sparkles className="ms-auto h-4 w-4 text-primary-400" aria-hidden="true" />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={view.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="mt-3 min-h-[4.5rem] text-sm leading-6 text-muted-foreground">{view.advice}</motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
