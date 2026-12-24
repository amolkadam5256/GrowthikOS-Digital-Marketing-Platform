"use client";

import { useState } from "react";
import { BillingToggle, PlanCard } from "@/components/marketing/PlanCard";
import { plans } from "@/lib/pricing";
import { GhostCta, Section } from "../ui";

const shown = plans.filter((plan) => ["starter", "professional", "business"].includes(plan.slug));

export function PricingSection() {
  const [yearly, setYearly] = useState(false);

  return (
    <Section id="pricing" title="Simple, transparent pricing" copy="Start free and upgrade when you are ready. Every paid plan has a 14-day trial.">
      <div className="mb-10 text-center">
        <BillingToggle yearly={yearly} onChange={setYearly} />
      </div>
      <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-3">
        {shown.map((plan) => (
          <PlanCard key={plan.slug} plan={plan} yearly={yearly} maxFeatures={6} />
        ))}
      </div>
      <div className="mt-10 text-center">
        <GhostCta href="/pricing">Compare all plans</GhostCta>
      </div>
    </Section>
  );
}
