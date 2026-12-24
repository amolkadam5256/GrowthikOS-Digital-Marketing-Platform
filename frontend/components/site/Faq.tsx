"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <div className="border-t border-border">
      {items.map((item, i) => (
        <div key={item.question} className="border-b border-border">
          <h3 className="font-sans! tracking-normal">
            <button type="button" id={`${id}-q${i}`} aria-expanded={i === open} aria-controls={`${id}-a${i}`} onClick={() => setOpen(i === open ? -1 : i)} className="flex w-full items-center justify-between gap-6 py-6 text-start text-lg font-semibold leading-7 hover:text-primary-400 sm:text-xl">
              {item.question}
              <Plus className={cn("h-5 w-5 shrink-0 transition-transform duration-300", i === open && "rotate-45")} aria-hidden="true" />
            </button>
          </h3>
          <motion.div id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`} initial={false} animate={{ height: i === open ? "auto" : 0, opacity: i === open ? 1 : 0, visibility: i === open ? "visible" : "hidden" }} transition={{ duration: 0.28, ease: "easeOut" }} className="overflow-hidden">
            <p className="max-w-2xl pb-7 leading-7 text-muted-foreground">{item.answer}</p>
          </motion.div>
        </div>
      ))}
    </div>
  );
}
