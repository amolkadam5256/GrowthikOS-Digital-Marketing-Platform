"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export type StepItem = {
  label: string;
  description?: string;
  icon?: React.ReactNode;
};

export function Stepper({
  steps,
  currentStep,
  orientation = "horizontal",
  className,
}: {
  steps: StepItem[];
  currentStep: number;
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  const isVertical = orientation === "vertical";

  return (
    <div
      className={cn(
        "flex w-full",
        isVertical ? "flex-col gap-0" : "items-center",
        className,
      )}
      role="list"
      aria-label="Progress steps"
    >
      {steps.map((step, idx) => {
        const isComplete = idx < currentStep;
        const isCurrent = idx === currentStep;
        const isLast = idx === steps.length - 1;

        return (
          <div
            key={idx}
            className={cn(
              "flex",
              isVertical ? "flex-row items-start gap-3" : "flex-1 items-center",
              !isLast && !isVertical && "flex-1",
            )}
            role="listitem"
            aria-current={isCurrent ? "step" : undefined}
          >
            {/* Step circle + content */}
            <div className={cn("flex shrink-0 items-center gap-3", isVertical && "flex-col items-center")}>
              <div
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition-all",
                  isComplete
                    ? "bg-primary text-white"
                    : isCurrent
                      ? "border-2 border-primary bg-primary/10 text-primary-400"
                      : "border border-border text-muted-foreground",
                )}
              >
                {isComplete ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>

              {/* Label */}
              <div className={cn(isVertical ? "text-center" : "hidden sm:block")}>
                <p
                  className={cn(
                    "text-xs font-bold",
                    isCurrent ? "text-foreground" : isComplete ? "text-primary-400" : "text-muted-foreground",
                  )}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="mt-0.5 text-2xs text-muted-foreground">
                    {step.description}
                  </p>
                )}
              </div>
            </div>

            {/* Connector line */}
            {!isLast && (
              <div
                className={cn(
                  isVertical
                    ? "ml-4 h-8 w-0.5"
                    : "mx-2 h-0.5 flex-1",
                  isComplete ? "bg-primary" : "bg-surface-strong",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
