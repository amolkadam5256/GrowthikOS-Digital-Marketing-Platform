"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { ArrowUp, Bot, LineChart, PenLine, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Band, TextLink } from "./kit";
import { Reveal } from "./motion";

type Turn = { me?: boolean; lines: string[] };

/** Written examples. The assistant itself is not live yet, and the panel says so. */
const chats: { name: string; icon: typeof Bot; turns: Turn[] }[] = [
  { name: "SEO suggestions", icon: LineChart, turns: [
    { me: true, lines: ["Review our SEO this quarter and suggest keywords for the next one."] },
    { lines: ["Your best page is the pricing guide. Two topics are close to page one:", "marketing automation for clinics", "WhatsApp marketing in Pune", "Shall I draft an outline for the first one?"] },
    { me: true, lines: ["Yes, go ahead."] },
  ] },
  { name: "Ad copy", icon: Zap, turns: [
    { me: true, lines: ["Write a search ad for our dental clinic in Pune."] },
    { lines: ["Here are two headlines to test:", "Painless root canal in Warje", "Book a dentist for today", "Shall I add a call button and opening hours?"] },
  ] },
  { name: "Content drafts", icon: PenLine, turns: [
    { me: true, lines: ["Turn last month's results into a LinkedIn post."] },
    { lines: ["Draft ready. It opens with the drop in cost per lead and ends with a question for readers.", "Shall I put it in the calendar for Tuesday, 10 AM?"] },
  ] },
  { name: "Workflow ideas", icon: Bot, turns: [
    { me: true, lines: ["New leads wait too long for a reply. What can we automate?"] },
    { lines: ["Start with one workflow:", "Send a WhatsApp reply within a minute", "Assign the lead to whoever is free", "Remind them after one day of silence"] },
  ] },
];

export function Copilot() {
  const [open, setOpen] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, margin: "-20%" });

  return (
    <Band id="ai">
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <Reveal fx="fade-right">
          <h2 className="heading-section">Your intelligent copilot for business growth</h2>
          <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">Ask in plain words. Growthik AI drafts posts and ads, explains what changed in your numbers, and suggests the next step for each channel.</p>
          <div className="mt-9 flex max-w-md flex-col" role="group" aria-label="Example questions">
            {chats.map((chat, i) => (
              <button key={chat.name} type="button" aria-pressed={i === open} onClick={() => setOpen(i)} className={cn("flex min-h-14 items-center gap-4 border-b border-border text-start text-lg font-medium transition-[padding,color] duration-300", i === open ? "ps-3 text-primary-400" : "text-foreground hover:ps-2")}>
                <chat.icon className="h-5 w-5" aria-hidden="true" />{chat.name}
                {i === open && <motion.span layoutId="chat-mark" className="ms-auto h-2 w-2 rounded-full bg-primary" />}
              </button>
            ))}
          </div>
          <div className="mt-8"><TextLink href="/products/ai-assistant">Explore the AI assistant</TextLink></div>
        </Reveal>

        <div ref={box} className="relative rounded-[2rem] bg-[linear-gradient(140deg,var(--primary-700),var(--primary)_55%,var(--rose))] p-4 sm:p-10">
          <div className="site overflow-hidden rounded-2xl shadow-2xl">
            <div className="flex items-center gap-3 border-b border-border px-5 py-4">
              <video className="h-9 w-9 rounded-full object-cover" autoPlay loop muted playsInline preload="metadata" aria-hidden="true"><source src="/robot-mascot.mp4" type="video/mp4" /></video>
              <p className="font-semibold">Growthik AI</p>
              <span className="ms-auto text-xs text-muted-foreground">Example chat</span>
            </div>
            <div className="min-h-[23rem] p-5 sm:min-h-[25rem]">{seen && <Conversation key={open} turns={chats[open].turns} />}</div>
            <div className="border-t border-border p-4">
              <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
                {chats.map((chat, i) => i !== open && <button key={chat.name} type="button" onClick={() => setOpen(i)} className="min-h-9 shrink-0 rounded-full border border-border px-4 text-sm hover:border-primary hover:text-primary-400">{chat.name}</button>)}
                <span className="ms-auto grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-white" aria-hidden="true"><ArrowUp className="h-4 w-4" /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Band>
  );
}

/** Shows the lines one after the other. Whole lines, because half a sentence cannot be translated. */
function Conversation({ turns }: { turns: Turn[] }) {
  const lines = turns.flatMap((turn, t) => turn.lines.map((text, l) => ({ text, t, l, me: turn.me, middle: !turn.me && l > 0 && l < turn.lines.length - 1 })));
  const [shown, setShown] = useState(1);
  const next = lines[shown];

  useEffect(() => {
    if (!next) return;
    const timer = setTimeout(() => setShown((n) => n + 1), next.l === 0 ? 1300 : 550);
    return () => clearTimeout(timer);
  }, [next]);

  return (
    <div className="space-y-3 text-[0.9375rem] leading-6" aria-live="polite">
      {turns.map((turn, t) => {
        const visible = lines.slice(0, shown).filter((line) => line.t === t);
        if (!visible.length) return null;
        return (
          <motion.div key={t} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={cn("w-fit max-w-[88%] rounded-2xl px-4 py-3", turn.me ? "ms-auto rounded-ee-sm bg-primary text-white" : "rounded-es-sm bg-secondary")}>
            {visible.map((line) => <motion.p key={line.l} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className={cn(line.l > 0 && "mt-2", line.middle && "border-s-2 border-primary ps-3 font-medium")}>{line.text}</motion.p>)}
          </motion.div>
        );
      })}
      <AnimatePresence>
        {next && !next.me && next.l === 0 && (
          <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0 } }} className="flex w-fit gap-1.5 rounded-2xl rounded-es-sm bg-secondary px-4 py-4" aria-hidden="true">
            {[0, 1, 2].map((i) => <i key={i} className="typing-dot h-2 w-2 rounded-full bg-primary" style={{ animationDelay: `${i * 160}ms` }} />)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
