"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { Bot, FileText, Mail, MessageCircle, Minus, Plus, Users, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScene } from "./motion";

const steps = [
  { name: "New lead arrives", kind: "Trigger", icon: Zap, x: 8, y: 50, detail: "A form, an ad or a WhatsApp message starts the workflow." },
  { name: "AI scores the lead", kind: "AI agent", icon: Bot, x: 29, y: 50, detail: "Budget, city and reply speed become one score from 0 to 100." },
  { name: "Contact is updated", kind: "CRM", icon: Users, x: 50, y: 20, detail: "The score, the source and the owner are saved on the contact." },
  { name: "Welcome series starts", kind: "Email", icon: Mail, x: 50, y: 80, detail: "Three emails over seven days. They stop when the lead answers." },
  { name: "Sales gets an alert", kind: "WhatsApp", icon: MessageCircle, x: 71, y: 50, detail: "The owner gets the name, the score and a link to call." },
  { name: "Weekly report is sent", kind: "Report", icon: FileText, x: 92, y: 50, detail: "Every Monday: new leads, replies and the best source." },
];
const links = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]];
const W = 1200;
const H = 460;
const curve = ([a, b]: number[]) => {
  const [p, q] = [steps[a], steps[b]].map((s) => ({ x: (s.x / 100) * W, y: (s.y / 100) * H }));
  const mid = (p.x + q.x) / 2;
  return `M${p.x} ${p.y} C${mid} ${p.y} ${mid} ${q.y} ${q.x} ${q.y}`;
};

export function Workflow() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(1);
  const [zoom, setZoom] = useState(1);
  const step = steps[active];

  useScene(root, (node) => {
    const paths = node.querySelectorAll<SVGPathElement>("[data-link]");
    gsap.fromTo(paths, { strokeDasharray: 600, strokeDashoffset: 600 }, { strokeDashoffset: 0, ease: "none", stagger: 0.35, scrollTrigger: { trigger: node, start: "top 75%", end: "center 55%", scrub: 0.6 } });
  }, "(min-width: 1024px)");

  return (
    <div ref={root}>
      <div className="site relative overflow-hidden rounded-3xl border border-border">
        <div className="site-dots absolute inset-0" aria-hidden="true" />
        {/* Wide screens: a canvas with moving signals */}
        <div className="relative hidden h-[460px] lg:block" dir="ltr">
          <motion.div className="absolute inset-0" animate={{ scale: zoom }} transition={{ type: "spring", stiffness: 200, damping: 26 }}>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
              {links.map((link) => {
                const on = link.includes(active);
                return <path key={link.join()} d={curve(link)} stroke="var(--input)" strokeWidth="2" vectorEffect="non-scaling-stroke" className={cn(on && "opacity-0")} />;
              })}
              {links.map((link) => <path key={link.join()} data-link d={curve(link)} stroke={link.includes(active) ? "var(--primary)" : "var(--neutral)"} strokeOpacity={link.includes(active) ? 1 : 0.35} strokeWidth="2.5" vectorEffect="non-scaling-stroke" className="transition-[stroke] duration-300" />)}
              {links.map((link, i) => (
                <path key={link.join()} d="M-6 -7 L8 0 L-6 7 Z" fill="var(--mark)" className="motion-reduce:hidden">
                  <animateMotion dur="2.6s" begin={`${i * 0.45}s`} repeatCount="indefinite" rotate="auto" path={curve(link)} />
                </path>
              ))}
            </svg>
            {steps.map((s, i) => (
              <button key={s.name} type="button" aria-pressed={i === active} onClick={() => setActive(i)} style={{ left: `${s.x}%`, top: `${s.y}%` }} className={cn("absolute flex w-40 -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl border bg-card p-4 text-center shadow-md transition-[border-color,box-shadow] hover:shadow-xl", i === active ? "border-primary shadow-xl" : "border-border")}>
                <span className={cn("grid h-10 w-10 place-items-center rounded-xl", i === active ? "bg-primary text-white" : "bg-accent text-primary-400")}><s.icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="mt-3 text-xs text-muted-foreground">{s.kind}</span>
                <span className="mt-0.5 text-sm font-semibold leading-5">{s.name}</span>
              </button>
            ))}
          </motion.div>
          <div className="absolute end-4 top-4 flex overflow-hidden rounded-lg border border-border bg-card">
            <button type="button" aria-label="Zoom out" disabled={zoom <= 0.8} onClick={() => setZoom((z) => +(z - 0.1).toFixed(1))} className="grid h-10 w-10 place-items-center hover:bg-accent disabled:opacity-40"><Minus className="h-4 w-4" /></button>
            <button type="button" aria-label="Zoom in" disabled={zoom >= 1.2} onClick={() => setZoom((z) => +(z + 0.1).toFixed(1))} className="grid h-10 w-10 place-items-center border-s border-border hover:bg-accent disabled:opacity-40"><Plus className="h-4 w-4" /></button>
          </div>
        </div>
        {/* Phones and tablets: the same steps as a list */}
        <ol className="relative space-y-3 p-4 sm:p-8 lg:hidden">
          <span aria-hidden="true" className="absolute inset-y-12 start-[2.6rem] w-0.5 bg-primary/30 sm:start-[3.6rem]" />
          {steps.map((s, i) => (
            <li key={s.name} className="relative">
              <button type="button" aria-expanded={i === active} onClick={() => setActive(i)} className={cn("flex w-full items-start gap-4 rounded-2xl border bg-card p-3 text-start", i === active ? "border-primary" : "border-border")}>
                <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", i === active ? "bg-primary text-white" : "bg-accent text-primary-400")}><s.icon className="h-5 w-5" aria-hidden="true" /></span>
                <span><span className="block text-xs text-muted-foreground">{s.kind}</span><span className="block font-semibold">{s.name}</span>{i === active && <span className="mt-1.5 block text-sm leading-6 text-muted-foreground">{s.detail}</span>}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-6 hidden min-h-8 lg:block" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="text-lg"><strong className="me-3 font-semibold">{step.name}</strong><span className="text-muted-foreground">{step.detail}</span></motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
