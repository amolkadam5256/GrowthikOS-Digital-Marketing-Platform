import Link from "next/link";
import { products } from "@/lib/products-data";
import { Section } from "../ui";

export function PlatformCategories() {
  return (
    <Section
      title="Everything you need to scale"
      copy="One platform in place of a stack of disconnected tools. Pick a product to see what it does."
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {products.map((product) => (
          <Link
            key={product.slug}
            href={`/products/${product.slug}`}
            className="group flex flex-col gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/60 hover:bg-accent"
          >
            <product.icon className="h-6 w-6 text-primary-400" aria-hidden="true" />
            <span className="text-sm font-semibold text-foreground">{product.name}</span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
