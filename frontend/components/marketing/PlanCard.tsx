"use client";

import Link from "next/link";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR, isCustomPrice, type Plan } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function BillingToggle({
  yearly,
  onChange,
}: {
  yearly: boolean;
  onChange: (yearly: boolean) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Billing period"
      className="inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1"
    >
      {[false, true].map((value) => (
        <button
          key={String(value)}
          type="button"
          aria-pressed={yearly === value}
          onClick={() => onChange(value)}
          className={cn(
            "flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors",
            yearly === value
              ? "bg-surface-strong text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {value ? "Yearly" : "Monthly"}
          {value && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-2xs font-bold text-white">
              Save 17%
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function PlanCard({
  plan,
  yearly,
  maxFeatures,
}: {
  plan: Plan;
  yearly: boolean;
  /** Show only the first included features (homepage) */
  maxFeatures?: number;
}) {
  const features = maxFeatures
    ? plan.features.filter((f) => f.included).slice(0, maxFeatures)
    : plan.features;
  const perMonth = yearly ? Math.round(plan.yearlyPrice / 12) : plan.monthlyPrice;

  return (
    <div
      className={cn(
        "relative flex h-full flex-col rounded-xl border bg-card p-6 transition-colors",
        plan.popular ? "border-primary" : "border-border hover:border-input",
      )}
    >
      {plan.popular && (
        <span className="absolute -top-3 start-6 whitespace-nowrap rounded-full bg-primary px-3 py-1 text-2xs font-bold uppercase tracking-wide text-white">
          Most popular
        </span>
      )}
      <h3 className="heading-card text-foreground">{plan.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground lg:min-h-10">{plan.description}</p>
      <div className="mt-5 min-h-16">
        <p className="flex items-baseline gap-1">
          <span className="text-3xl font-bold tracking-tight text-foreground">
            {isCustomPrice(plan)
              ? "Custom"
              : plan.monthlyPrice === 0
                ? "Free"
                : formatINR(perMonth)}
          </span>
          {plan.monthlyPrice > 0 && (
            <span className="text-sm text-muted-foreground">/month</span>
          )}
        </p>
        {plan.monthlyPrice > 0 && yearly && (
          <p className="mt-1 text-xs text-muted-foreground">
            {formatINR(plan.yearlyPrice)} billed yearly
          </p>
        )}
      </div>
      <Button asChild variant={plan.popular ? "default" : "outline"} className="mt-4 w-full">
        <Link href={isCustomPrice(plan) ? "/contact" : "/signup"}>{plan.cta}</Link>
      </Button>
      <ul className="mt-6 flex-1 space-y-3">
        {features.map((feature) => (
          <li key={feature.label} className="flex items-start gap-2 text-sm">
            {feature.included ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary-400" aria-hidden="true" />
            ) : (
              <X className="mt-0.5 h-4 w-4 shrink-0 text-foreground/40" aria-hidden="true" />
            )}
            <span className={feature.included ? "text-foreground/85" : "text-muted-foreground"}>
              {!feature.included && <span className="sr-only">Not included: </span>}
              {feature.label}
              {feature.soon && (
                <span className="ms-2 rounded border border-border px-1.5 py-0.5 text-2xs text-muted-foreground">Soon</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
