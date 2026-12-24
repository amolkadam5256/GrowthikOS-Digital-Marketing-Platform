import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import type { ProductData } from "@/lib/products-data";

export function ProductPageTemplate({ product }: { product: ProductData }) {
  const Icon = product.icon;

  return (
    <div className="bg-background">
      {/* Hero */}
      <section
        className={`border-b border-border bg-gradient-to-br ${product.heroGradient}`}
      >
        <div className="container-enterprise py-20">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary-400 mb-6">
            <Icon className="h-4 w-4" />
            {product.name}
          </div>
          <h1 className="heading-page text-foreground">
            {product.tagline}
          </h1>
          <p className="mt-4 text-base text-muted-foreground max-w-2xl leading-relaxed">
            {product.description}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/signup">
              <Button className="bg-primary hover:bg-primary-600 text-white text-sm px-8 h-10">
                {product.cta} <ArrowRight className="ms-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button
                variant="outline"
                className="border-border text-foreground text-sm h-10"
              >
                View Pricing
              </Button>
            </Link>
            <span className="text-sm text-foreground/50">
              Starting at {product.startingPrice}
            </span>
          </div>
        </div>
        </div>
      </section>

      {/* Features */}
      <section className="container-enterprise py-20">
        <h2 className="heading-section text-foreground text-center mb-4">
          Everything you need
        </h2>
        <p className="text-center text-foreground/60 mb-12 max-w-2xl mx-auto">
          What you get with {product.name}.
        </p>
        <div className="grid gap-8 md:grid-cols-2">
          {product.features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-border bg-card p-8"
            >
              <h3 className="text-lg font-bold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-foreground/60 leading-relaxed">
                {feature.description}
              </p>
              <ul className="mt-4 grid grid-cols-2 gap-2">
                {feature.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-center gap-2 text-sm text-foreground/80"
                  >
                    <Check className="h-4 w-4 text-primary-400 shrink-0" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="container-enterprise pb-20">
        <div className="grid gap-6 lg:grid-cols-3">
          {product.benefits.map((benefit, idx) => (
            <div key={benefit.title} className="text-center p-6">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary-400 mb-4">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-foreground">{benefit.title}</h3>
              <p className="mt-2 text-sm text-foreground/60 leading-relaxed">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-enterprise pb-20">
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-8 md:p-12 text-center">
          <h2 className="heading-section text-foreground">
            Ready to get started with {product.name}?
          </h2>
          <p className="mt-2 text-foreground/60 max-w-xl mx-auto">
            Start your 14-day free trial today. No credit card required.
            Upgrade, downgrade, or cancel anytime.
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
