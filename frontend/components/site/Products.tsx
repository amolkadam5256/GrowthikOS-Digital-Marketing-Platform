import Link from "next/link";
import { cn } from "@/lib/utils";
import { products } from "@/lib/products-data";
import { Band, Head, Soon, toneClass } from "./kit";
import { Drift, Reveal } from "./motion";
import { ProductDrawing } from "./visuals";

const rows = [products.slice(0, 5), products.slice(5, 10), products.slice(10)];

/** A poster of product names that slides as the page moves. */
export function ProductPoster() {
  return (
    <section aria-hidden="true" className="site-blue overflow-hidden py-14 sm:py-20">
      {rows.map((row, r) => (
        <Drift key={r} axis="x" by={r % 2 ? -140 : 140} className={cn("-mx-40 flex justify-center gap-x-8 whitespace-nowrap", r % 2 && "poster-outline")}>
          {row.map((product) => <span key={product.slug} className="poster text-[clamp(3rem,9.5vw,9.5rem)]">{product.name}</span>)}
        </Drift>
      ))}
    </section>
  );
}

/** One wide card in every row of three, on alternating sides. */
const wide = new Set([0, 5, 6, 11, 12]);
const tones: Record<number, string> = { 1: "site-navy", 6: "site-blue", 9: "site-navy", 12: "site-navy" };

export function ProductWall() {
  return (
    <Band id="products">
      <Head title="Everything you need to scale" copy="One platform in place of a stack of disconnected tools." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product, i) => (
          <Reveal key={product.slug} delay={(i % 4) * 70} className={cn(wide.has(i) && "lg:col-span-2", i === 14 && "sm:col-span-2 lg:col-span-1")}>
            <article className={cn(tones[i] ?? toneClass.mist, "group relative flex h-full flex-col rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1.5")}>
              <ProductDrawing slug={product.slug} className="transition-transform duration-500 group-hover:scale-[1.03]" />
              <div className="mt-7 flex items-start justify-between gap-3">
                <h3 className="heading-card"><Link href={`/products/${product.slug}`} className="card-link">{product.name}</Link></h3>
                <Soon>{product.status}</Soon>
              </div>
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">{product.description}</p>
              <span className="mt-4 text-sm font-semibold text-primary-400 group-hover:underline">Learn more</span>
            </article>
          </Reveal>
        ))}
      </div>
    </Band>
  );
}
