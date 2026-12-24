"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { faqItems } from "../data";

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="border-t border-border">
      {faqItems.map((item, index) => {
        const isOpen = openIndex === index;

        return (
          <div key={item.question} className="border-b border-border">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : index)}
              className="flex w-full items-center justify-between gap-6 px-1 py-6 text-left"
              aria-expanded={isOpen}
            >
              <span className="flex items-baseline gap-5">
                <span className="font-mono text-sm text-primary-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-base font-semibold text-foreground">
                  {item.question}
                </span>
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
                  isOpen
                    ? "border-primary bg-primary text-white"
                    : "border-border text-foreground"
                }`}
              >
                <Plus
                  className={`h-4 w-4 transition ${isOpen ? "rotate-45" : ""}`}
                />
              </span>
            </button>

            {isOpen ? (
              <p className="max-w-3xl px-12 pb-7 text-sm leading-7 text-muted-foreground">
                {item.answer}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
