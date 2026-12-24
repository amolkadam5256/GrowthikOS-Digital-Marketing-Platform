import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getProductBySlug, type ProductData } from "@/lib/products-data";
import { Section } from "../ui";

const featured = ["seo", "google-ads", "analytics", "crm", "email", "website-builder"]
  .map(getProductBySlug)
  .filter((p): p is ProductData => Boolean(p));

export function CoreProductGrid() {
  return (
    <Section
      tone="card"
      title="The core of your marketing stack"
      copy="Six products most teams start with. They share the same contacts, reports and permissions."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((product) => (
          <Link
            key={product.slug}
            href={`/products/${product.slug}`}
            className="group flex flex-col rounded-xl border border-border bg-background p-6 transition-colors hover:border-primary/60"
          >
            <product.icon className="h-6 w-6 text-primary-400" aria-hidden="true" />
            <h3 className="heading-card mt-5 text-foreground">{product.name}</h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{product.description}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-400">
              Learn more
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
