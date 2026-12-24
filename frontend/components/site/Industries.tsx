"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { solutions } from "@/lib/solutions-data";
import { cn } from "@/lib/utils";
import { IndustryDrawing } from "./visuals";

/** Large names to choose from; the picture and the text follow the pointer. */
export function Industries() {
  const [active, setActive] = useState(0);
  const item = solutions[active];

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
      <ul>
        {solutions.map((solution, i) => (
          <li key={solution.slug} className="border-b border-border">
            <Link href={`/solutions/${solution.slug}`} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} className="group flex items-center gap-4 py-4 lg:py-5">
              <IndustryDrawing icon={solution.icon} seed={i} className="h-14 w-14 shrink-0 rounded-xl lg:hidden" />
              <span className="min-w-0 flex-1">
                <span className={cn("poster block text-xl transition-[color,transform] duration-300 sm:text-2xl lg:text-4xl", i === active ? "lg:translate-x-3 lg:text-primary-400 rtl:lg:-translate-x-3" : "")}>{solution.name}</span>
                <span className="mt-1 block text-sm leading-6 text-muted-foreground lg:hidden">{solution.tagline}</span>
              </span>
              <ArrowRight className={cn("h-5 w-5 shrink-0 transition-opacity", i === active ? "opacity-100" : "opacity-40 lg:opacity-0")} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="hidden lg:block">
        <div className="sticky top-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={item.slug} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <IndustryDrawing icon={item.icon} seed={active} className="aspect-[5/4] w-full" />
              <p className="mt-7 text-xl font-semibold leading-7">{item.tagline}</p>
              <p className="mt-3 leading-7 text-muted-foreground">{item.description}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
