"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Eye, Printer, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sample } from "./kit";

const kinds = [
  { name: "SEO reports", kpis: [["Organic visits", "18,930"], ["Top 10 keywords", "41"], ["Page issues", "7"]], summary: "Organic visits grew 9%. The pricing guide is the most visited page, and two topics are close to page one." },
  { name: "Ads reports", kpis: [["Ad spend", "₹84,200"], ["Cost per lead", "₹268"], ["ROAS", "4.2x"]], summary: "Spend fell 6% while leads rose. Search ads bring the cheapest leads." },
  { name: "Marketing overview", kpis: [["Leads", "312"], ["Cost per lead", "₹268"], ["Top 10 keywords", "41"]], summary: "More leads at a lower cost than last month. Organic search is the strongest source." },
  { name: "Executive summary", kpis: [["Leads", "312"], ["Revenue", "₹6,40,000"], ["Conversion rate", "3.8%"]], summary: "Three numbers and one decision: move more budget to search ads." },
];
const colors = ["#2a4bff", "#7a3cff", "#ff4326", "#0c8a4d"];
const bars = [35, 42, 40, 55, 52, 63, 60, 72, 70, 81, 78, 92];

function Sheet({ kind, color, big }: { kind: (typeof kinds)[number]; color: string; big?: boolean }) {
  return (
    <div className={cn("site p-6 sm:p-8", big && "sm:p-10")}>
      <div className="flex items-start justify-between gap-4 border-b border-border pb-5">
        <div><p className="text-xl font-semibold">Monthly marketing report</p><p className="mt-1 text-sm text-muted-foreground">{kind.name}</p></div>
        <span className="shrink-0 rounded-lg px-4 py-2.5 text-sm font-semibold text-white" style={{ background: color }}>Your logo</span>
      </div>
      <dl className="grid grid-cols-3 gap-3 py-6">{kind.kpis.map(([label, value]) => <div key={label}><dt className="text-sm leading-5 text-muted-foreground">{label}</dt><dd className="mt-1 text-lg font-semibold tabular-nums sm:text-2xl">{value}</dd></div>)}</dl>
      <div className="flex h-36 items-end gap-1.5" dir="ltr" aria-hidden="true">{bars.map((h, i) => <span key={i} className="flex-1 rounded-t transition-colors duration-300" style={{ height: `${h}%`, background: color, opacity: 0.35 + i * 0.055 }} />)}</div>
      <p className="mt-6 border-s-4 ps-4 text-[0.9375rem] leading-7" style={{ borderColor: color }}>{kind.summary}</p>
      <div className="mt-6"><Sample /></div>
    </div>
  );
}

/** A report whose type and color the visitor can change, open and save as a PDF through the browser. */
export function ReportDemo() {
  const [kind, setKind] = useState(2);
  const [color, setColor] = useState(colors[0]);

  const savePdf = () => {
    document.body.classList.add("print-report");
    window.addEventListener("afterprint", () => document.body.classList.remove("print-report"), { once: true });
    window.print();
  };

  return (
    <Dialog.Root>
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div>
          <div role="group" aria-label="Report type">
            {kinds.map((item, i) => <button key={item.name} type="button" aria-pressed={i === kind} onClick={() => setKind(i)} className={cn("flex min-h-14 w-full items-center justify-between border-b border-border text-start text-lg font-medium transition-colors", i === kind ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>{item.name}{i === kind && <i className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />}</button>)}
          </div>
          <p className="mt-8 font-medium">Your brand color</p>
          <div className="mt-3 flex gap-3" role="group" aria-label="Your brand color">
            {colors.map((c, i) => <button key={c} type="button" aria-label={`Color ${i + 1}`} aria-pressed={c === color} onClick={() => setColor(c)} className={cn("h-11 w-11 rounded-full ring-offset-4 ring-offset-background transition-shadow", c === color && "ring-2 ring-foreground")} style={{ background: c }} />)}
          </div>
          <Dialog.Trigger className="mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-white hover:bg-primary-600"><Eye className="h-4 w-4" aria-hidden="true" />Preview the report</Dialog.Trigger>
        </div>
        <div className="relative">
          <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl rtl:-translate-x-3" style={{ background: color }} />
          <div className="relative overflow-hidden rounded-2xl shadow-2xl"><Sheet kind={kinds[kind]} color={color} /></div>
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-[#070b24]/75 backdrop-blur-sm" data-print-hide />
        <Dialog.Content data-print-root aria-describedby={undefined} data-lenis-prevent className="site fixed left-1/2 top-1/2 z-[71] max-h-[90dvh] w-[min(46rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl shadow-2xl">
          <div data-print-hide className="sticky top-0 z-10 flex items-center gap-2 border-b border-border bg-background p-3 ps-6">
            <Dialog.Title className="font-sans! me-auto text-base font-semibold tracking-normal">Report preview</Dialog.Title>
            <button type="button" onClick={savePdf} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-600"><Printer className="h-4 w-4" aria-hidden="true" />Save as PDF</button>
            <Dialog.Close aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-accent"><X className="h-5 w-5" /></Dialog.Close>
          </div>
          <Sheet kind={kinds[kind]} color={color} big />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
