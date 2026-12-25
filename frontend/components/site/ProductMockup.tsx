"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductData } from "@/lib/products-data";
import { Sample } from "./kit";
import { ProductDrawing } from "./visuals";

/** The product in a window: choosing a feature shows what it does. Always light, so it stands out on black. */
export function ProductMockup({ product: { slug, name, features }, className }: { product: Pick<ProductData, "slug" | "name" | "features">; className?: string }) {
  const [active, setActive] = useState(0);
  const feature = features[active];

  return (
    <div className={cn("site overflow-hidden rounded-2xl border border-border text-start shadow-[0_30px_90px_-30px_rgba(0,0,0,0.55)]", className)}>
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        {["bg-primary", "bg-(--contrast)", "bg-(--neutral)"].map((c) => <i key={c} className={cn("h-2.5 w-2.5 rounded-full", c)} />)}
        <p className="ms-2 truncate text-sm font-semibold">{name}</p>
        <Sample className="ms-auto" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="border-border bg-secondary/60 p-3 max-sm:border-b sm:border-e" role="group" aria-label="Features">
          {features.map((item, i) => (
            <button key={item.title} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={cn("relative flex min-h-11 w-full items-center rounded-lg px-3 py-2 text-start text-sm leading-5", i === active ? "font-semibold" : "text-muted-foreground hover:text-foreground")}>
              {i === active && <motion.span layoutId={`feature-${slug}`} className="absolute inset-0 rounded-lg bg-card shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <span className="relative">{item.title}</span>
            </button>
          ))}
        </div>
        <div className="p-4 sm:p-6">
          <div className="site-mist rounded-xl p-4"><ProductDrawing slug={slug} className="h-48 sm:h-56" /></div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="mt-4 grid grid-cols-1 min-h-20 content-start gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
              {feature.bullets.map((bullet) => <li key={bullet} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary-400" aria-hidden="true" />{bullet}</li>)}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
