"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { PlayMark } from "./kit";

/** Four steps that light up one after the other. Pointing at a step stops it there. */
export function FlowSteps({ steps }: { steps: string[] }) {
  const root = useRef<HTMLOListElement>(null);
  const seen = useInView(root, { margin: "-15%" });
  const still = useReducedMotion();
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!seen || held || still) return;
    const timer = setTimeout(() => setAt((now) => (now + 1) % steps.length), 2200);
    return () => clearTimeout(timer);
  }, [at, seen, held, still, steps.length]);

  return (
    <ol ref={root} className="grid grid-cols-1 gap-3 lg:grid-cols-4" onPointerLeave={() => setHeld(false)}>
      {steps.map((step, i) => (
        <li key={step} onPointerEnter={() => { setHeld(true); setAt(i); }} className={cn("relative flex min-h-32 flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-colors duration-300 lg:min-h-52", i === at ? "border-primary bg-primary text-white" : "border-border bg-card")}>
          <PlayMark className={cn("h-5 transition-colors", i === at ? "text-white" : "text-(--ember)")} />
          <p className="mt-6 text-xl font-semibold leading-7">{step}</p>
          {i === at && !held && !still && seen && <motion.span key={at} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.2, ease: "linear" }} className="absolute inset-x-0 bottom-0 h-1 origin-left bg-white/70 rtl:origin-right" />}
        </li>
      ))}
    </ol>
  );
}
