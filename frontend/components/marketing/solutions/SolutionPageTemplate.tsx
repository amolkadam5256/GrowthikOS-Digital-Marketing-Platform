import { SHOW_UNCONFIRMED_CLAIMS } from "@/lib/claims";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Quote } from "lucide-react";
import type { SolutionData } from "@/lib/solutions-data";

export function SolutionPageTemplate({ solution }: { solution: SolutionData }) {
  const Icon = solution.icon;

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="container-enterprise py-20">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary-400 mb-6">
            <Icon className="h-4 w-4" />
            {solution.name}
          </div>
          <h1 className="heading-page text-foreground">
            {solution.tagline}
          </h1>
          <p className="mt-4 text-base text-muted-foreground max-w-2xl leading-relaxed">
            {solution.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/signup">
              <Button className="bg-primary hover:bg-primary-600 text-white text-sm px-8 h-10">
                Start Free Trial <ArrowRight className="ms-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button
                variant="outline"
                className="border-border text-foreground text-sm h-10"
              >
                Book a Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      {SHOW_UNCONFIRMED_CLAIMS && (
      <section className="container-enterprise pb-16">
        <div className="grid grid-cols-3 gap-6 max-w-3xl">
          {solution.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-card p-6 text-center"
            >
              <div className="text-xl font-bold text-primary-400">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-foreground/60">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* Pain Points */}
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center mb-4">
          Challenges you face
        </h2>
        <p className="text-center text-foreground/60 mb-12 max-w-2xl mx-auto">
          We understand the unique challenges in the{" "}
          {solution.name.toLowerCase()} sector.
        </p>
        <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
          {solution.painPoints.map((point) => (
            <div
              key={point.title}
              className="rounded-xl border border-destructive/20 bg-destructive/5 p-6"
            >
              <h3 className="font-bold text-foreground">{point.title}</h3>
              <p className="mt-2 text-sm text-foreground/60">
                {point.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Solutions */}
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center mb-4">
          How GrowthikOS helps
        </h2>
        <p className="text-center text-foreground/60 mb-12 max-w-2xl mx-auto">
          Integrated solutions that address every challenge.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          {solution.solutions.map((sol) => (
            <div
              key={sol.title}
              className="rounded-xl border border-border bg-card p-8"
            >
              <h3 className="text-lg font-bold text-foreground">{sol.title}</h3>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {sol.modules.map((mod) => (
                  <span
                    key={mod}
                    className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary-400"
                  >
                    {mod}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-sm text-foreground/60">
                {sol.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonial */}
      {SHOW_UNCONFIRMED_CLAIMS && (
      <section className="container-enterprise pb-20">
        <div className="max-w-3xl mx-auto rounded-xl border border-border bg-card p-8 md:p-12 text-center">
          <Quote className="h-8 w-8 text-primary-400 mx-auto mb-6" />
          <blockquote className="text-lg text-foreground leading-relaxed italic">
            {solution.testimonial.quote}
          </blockquote>
          <div className="mt-6">
            <div className="font-bold text-foreground">
              {solution.testimonial.author}
            </div>
            <div className="text-sm text-foreground/50">
              {solution.testimonial.role}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* CTA */}
      <section className="container-enterprise pb-20">
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-8 md:p-12 text-center">
          <h2 className="heading-section text-foreground">
            Ready to transform your {solution.name.toLowerCase()} marketing?
          </h2>
          <p className="mt-2 text-foreground/60 max-w-xl mx-auto">
            Start with a 14-day free trial and set up your first campaign today.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link href="/signup">
              <Button className="bg-primary hover:bg-primary-600 text-white px-8">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/contact">
              <Button
                variant="outline"
                className="border-border text-foreground"
              >
                Talk to Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
