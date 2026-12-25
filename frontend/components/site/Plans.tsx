"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Minus } from "lucide-react";
import { formatINR, isCustomPrice, plans, type Plan } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { Soon } from "./kit";
import { Count } from "./motion";

function Toggle({ yearly, onChange }: { yearly: boolean; onChange: (yearly: boolean) => void }) {
  return (
    <div role="group" aria-label="Billing period" className="mb-10 inline-flex rounded-full border border-border bg-card p-1.5">
      {[false, true].map((value) => (
        <button key={String(value)} type="button" aria-pressed={yearly === value} onClick={() => onChange(value)} className={cn("relative flex min-h-11 items-center gap-2 rounded-full px-6 font-semibold transition-colors", yearly === value ? "text-background" : "text-muted-foreground hover:text-foreground")}>
          {yearly === value && <motion.span layoutId="billing" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
          <span className="relative">{value ? "Yearly" : "Monthly"}</span>
          {value && <span className="relative rounded-full bg-primary px-2.5 py-0.5 text-xs text-white">Save 17%</span>}
        </button>
      ))}
    </div>
  );
}

function PlanColumn({ plan, yearly }: { plan: Plan; yearly: boolean }) {
  const perMonth = yearly ? Math.round(plan.yearlyPrice / 12) : plan.monthlyPrice;
  const paid = plan.monthlyPrice > 0;
  return (
    <article className={cn(plan.popular ? "site-dark lg:-my-4 lg:py-12" : "border border-border bg-card", "flex flex-col rounded-3xl p-7 sm:p-8")}>
      <div className="flex min-h-7 items-center justify-between gap-3"><h3 className="text-xl font-semibold">{plan.name}</h3>{plan.popular && <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">Most popular</span>}</div>
      <p className="mt-2 text-muted-foreground">{plan.description}</p>
      <p className="mt-7 flex items-baseline gap-1.5"><span className="poster text-5xl">{isCustomPrice(plan) ? "Custom" : paid ? <Count to={perMonth} prefix="₹" /> : "Free"}</span>{paid && <span className="text-muted-foreground">/month</span>}</p>
      <p className="mt-2 min-h-6 text-sm text-muted-foreground">{paid && (yearly ? `${formatINR(plan.yearlyPrice)} billed yearly` : "billed monthly")}</p>
      <Link href={isCustomPrice(plan) ? "/book-demo" : "/start-free-trial"} className={cn("mt-6 inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold transition-colors", plan.popular ? "bg-primary text-white hover:bg-primary-600" : "border border-input hover:border-foreground")}>{plan.cta}</Link>
      <ul className="mt-8 space-y-3.5 text-[0.9375rem]">
        {plan.features.filter((f) => f.included).map((feature) => (
          <li key={feature.label} className="flex items-start gap-3 leading-6"><Check className="mt-1 h-4 w-4 shrink-0 text-primary-400" aria-hidden="true" /><span className="flex-1">{feature.label}</span>{feature.soon && <Soon />}</li>
        ))}
      </ul>
    </article>
  );
}

export function Plans({ slugs }: { slugs?: string[] }) {
  const [yearly, setYearly] = useState(false);
  const shown = slugs ? plans.filter((p) => slugs.includes(p.slug)) : plans;
  const main = shown.filter((p) => p.slug !== "free" && !isCustomPrice(p));
  const rest = shown.filter((p) => !main.includes(p));
  return (
    <>
      <Toggle yearly={yearly} onChange={setYearly} />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">{main.map((plan) => <PlanColumn key={plan.slug} plan={plan} yearly={yearly} />)}</div>
      {rest.length > 0 && <div className="mt-10 grid grid-cols-1 items-start gap-5 md:grid-cols-2">{rest.map((plan) => <PlanColumn key={plan.slug} plan={plan} yearly={yearly} />)}</div>}
    </>
  );
}

type Cell = string | boolean | { text: string; soon: true };
const soon = (text: string): Cell => ({ text, soon: true });
/** The same limits as lib/pricing.ts, side by side. */
const rows: [string, Cell, Cell, Cell, Cell][] = [
  ["People", "1", "3", "10", "25"],
  ["Devices per person", "1", "2", "2", "3"],
  ["Workspaces", "1", "3", "10", "50"],
  ["WhatsApp messages per month", soon("500"), soon("5,000"), soon("25,000"), soon("1,00,000")],
  ["Emails per month", soon("1,000"), soon("25,000"), soon("1,00,000"), soon("5,00,000")],
  ["Social media accounts", soon("2"), soon("5"), soon("15"), soon("50")],
  ["CRM", false, false, soon(""), soon("")],
  ["SEO Platform", false, false, soon(""), soon("")],
  ["Google Ads & Meta Ads", false, false, soon(""), soon("")],
  ["AI credits", false, false, soon("500"), soon("2,000")],
  ["White-label reports", false, false, soon(""), soon("")],
  ["Automation workflows", false, false, false, soon("")],
  ["Website Builder", false, false, false, soon("")],
];

export function PlanTable() {
  return (
    <div className="scrollbar-thin overflow-x-auto" tabIndex={0} role="region" aria-label="Plan comparison">
      <table className="w-full min-w-[720px] border-collapse text-start">
        <thead><tr className="border-b-2 border-foreground">{["What you get", "Free", "Starter", "Professional", "Business"].map((h) => <th key={h} scope="col" className="py-4 pe-4 text-start font-semibold">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name} className="border-b border-border">
              <th scope="row" className="py-4 pe-4 text-start font-medium">{name}</th>
              {cells.map((cell, i) => (
                <td key={i} className="py-4 pe-4 tabular-nums">
                  {cell === false ? <><Minus className="h-4 w-4 text-muted-foreground" aria-hidden="true" /><span className="sr-only">Not included</span></>
                    : typeof cell === "object" ? <span className="flex items-center gap-2">{cell.text || <Check className="h-4 w-4 text-primary-400" aria-label="Included" />}<Soon /></span> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
