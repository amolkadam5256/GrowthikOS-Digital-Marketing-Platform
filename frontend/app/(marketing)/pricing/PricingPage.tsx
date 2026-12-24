"use client";

import { useState } from "react";
import Link from "next/link";
import { BillingToggle, PlanCard } from "@/components/marketing/PlanCard";
import { plans } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Zap } from "lucide-react";

const faqItems = [
  {
    question: "Can I switch plans later?",
    answer:
      "Yes. You can upgrade or downgrade your plan at any time. An upgrade starts when it is paid. After a downgrade, people above the new limit lose access until you upgrade again.",
  },
  {
    question: "Is there a free trial?",
    answer:
      "Yes. Every paid plan can be tried for 14 days, once per organization. No credit card required to start.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept all major credit cards, UPI, net banking, and bank transfers for annual plans. International payments via Stripe are also supported.",
  },
  {
    question: "Do unused messages or emails roll over?",
    answer:
      "Unused quotas do not carry forward to the next billing cycle. However, you can purchase add-on packs for additional usage at any time.",
  },
  {
    question: "Can I cancel anytime?",
    answer:
      "Yes. Cancel your subscription at any time from your billing settings. You retain access until the end of your current billing period.",
  },
  {
    question:
      "Do you offer discounts for non-profits or educational institutions?",
    answer:
      "Yes. We offer special pricing for registered non-profits, educational institutions, and government organizations. Contact our sales team for details.",
  },
];

export function PricingPage() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="container-enterprise py-20 text-center">
        <Badge
          variant="secondary"
          className="mb-4 bg-primary/10 text-primary-400 border-primary/20"
        >
          <Sparkles className="h-3 w-3 me-1" />
          14-day free trial on all paid plans
        </Badge>
        <h1 className="heading-page text-foreground">
          Simple, transparent pricing
        </h1>
        <p className="mt-4 text-base text-muted-foreground max-w-2xl mx-auto">
          Choose the plan that fits your business. Start free, upgrade when
          you&apos;re ready. No hidden fees, no surprises.
        </p>

        <div className="mt-8">
          <BillingToggle yearly={isYearly} onChange={setIsYearly} />
        </div>
      </section>

      {/* Plan Cards */}
      <section className="container-enterprise pb-20">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
          {plans.map((plan) => (
            <PlanCard key={plan.slug} plan={plan} yearly={isYearly} />
          ))}
        </div>
      </section>

      {/* Comparison CTA */}
      <section className="container-enterprise pb-20">
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <Zap className="h-8 w-8 text-primary-400 mx-auto mb-4" />
          <h2 className="heading-section text-foreground">
            Need a custom solution?
          </h2>
          <p className="mt-2 text-foreground/60 max-w-xl mx-auto">
            Our enterprise team can build a custom plan tailored to your exact
            requirements including dedicated infrastructure, custom
            integrations, and SLA guarantees.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/contact">Talk to Sales</Link>
          </Button>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center mb-12">
          Frequently asked questions
        </h2>
        <div className="grid gap-4 md:grid-cols-2 max-w-4xl mx-auto">
          {faqItems.map((item) => (
            <div
              key={item.question}
              className="rounded-xl border border-border bg-card p-6"
            >
              <h3 className="font-bold text-foreground">{item.question}</h3>
              <p className="mt-2 text-sm text-foreground/60 leading-relaxed">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
