"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { agents } from "@/lib/agents";
import { cn } from "@/lib/utils";
import { PlayMark, Soon, TextLink } from "./kit";

/** Each agent's face: the same rings, turned and lit differently, around its icon. */
function Portrait({ index }: { index: number }) {
  const agent = agents[index];
  return (
    <div aria-hidden="true" className="relative mx-auto grid aspect-square w-full max-w-[17rem] place-items-center">
      {[0, 1, 2].map((ring) => (
        <motion.span key={ring} animate={{ rotate: index * (ring % 2 ? -52 : 52) + ring * 40 }} transition={{ type: "spring", stiffness: 50, damping: 14 }} className="absolute rounded-full border border-input" style={{ inset: `${ring * 15}%` }}>
          <i className={cn("absolute start-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full rtl:translate-x-1/2", ["bg-(--ember)", "bg-(--violet)", "bg-primary-400"][ring])} />
        </motion.span>
      ))}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={agent.id} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="grid h-24 w-24 place-items-center rounded-[1.75rem] bg-[linear-gradient(135deg,var(--primary),var(--violet))] text-white"><agent.icon className="h-10 w-10" strokeWidth={1.5} /></motion.span>
      </AnimatePresence>
    </div>
  );
}

export function AgentExplorer() {
  const [active, setActive] = useState(0);
  const agent = agents[active];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
      <div role="group" aria-label="AI agents">
        {agents.map((item, i) => (
          <button key={item.id} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className="group flex w-full items-center gap-4 border-b border-border py-4 text-start">
            <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">{i === active && <span className="absolute inset-0 animate-ping rounded-full bg-(--ember) motion-reduce:hidden" />}<span className={cn("relative h-2.5 w-2.5 rounded-full", i === active ? "bg-(--ember)" : "bg-input")} /></span>
            <span className="min-w-0 flex-1"><span className={cn("poster block text-2xl transition-colors sm:text-3xl", i === active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>{item.name}</span><span className="mt-1.5 block text-sm leading-6 text-muted-foreground">{item.copy}</span></span>
            <item.icon className={cn("h-5 w-5 shrink-0", i === active ? "text-primary-400" : "text-muted-foreground")} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="order-first self-start rounded-3xl border border-border bg-card p-6 sm:p-9 lg:sticky lg:top-28 lg:order-none">
        <div className="flex items-center justify-between gap-3"><p className="text-lg font-semibold">{agent.name}</p><Soon>Coming soon</Soon></div>
        <div className="mt-6 grid grid-cols-1 items-center gap-8 sm:grid-cols-[0.8fr_1fr]">
          <Portrait index={active} />
          <ul className="space-y-3">{agent.steps.map((step) => <li key={step} className="flex items-start gap-3 leading-6"><PlayMark className="mt-1.5 text-(--ember)" />{step}</li>)}</ul>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={agent.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mt-8 space-y-3 border-t border-border pt-6 text-[0.9375rem] leading-6 sm:min-h-48">
            <p className="text-sm text-muted-foreground">Example</p>
            <p className="ms-auto w-fit max-w-[85%] rounded-2xl rounded-ee-sm bg-primary px-4 py-3 text-white">{agent.asks}</p>
            <p className="w-fit max-w-[90%] rounded-2xl rounded-es-sm bg-secondary px-4 py-3">{agent.answer}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-6"><TextLink href={agent.href}>See the product</TextLink></div>
      </div>
    </div>
  );
}
