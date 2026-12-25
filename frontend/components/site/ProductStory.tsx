"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ProductData } from "@/lib/products-data";
import { cn } from "@/lib/utils";
import { PlayMark, Soon, TextLink } from "./kit";
import { ProductMockup } from "./ProductMockup";
import { useScene } from "./motion";

export type StoryProduct = Pick<ProductData, "slug" | "name" | "tagline" | "description" | "status" | "features">;

/** Six core products. On a wide screen they pass sideways while the section stays in place; on a phone they stack. */
export function ProductStory({ products }: { products: StoryProduct[] }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, (node) => {
    const track = node.querySelector<HTMLElement>("[data-track]")!;
    const bar = node.querySelector<HTMLElement>("[data-bar]")!;
    const side = document.documentElement.dir === "rtl" ? 1 : -1;
    const distance = () => track.scrollWidth - window.innerWidth;
    const slide = gsap.to(track, {
      x: () => side * distance(), ease: "none",
      scrollTrigger: { trigger: node, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, onUpdate: (self) => { bar.style.transform = `scaleX(${self.progress})`; } },
    });
    // Tab key: bring the panel that has the focus into view.
    const onFocus = (event: FocusEvent) => {
      const panel = (event.target as Element).closest<HTMLElement>("[data-panel]");
      const trigger = slide.scrollTrigger as ScrollTrigger | undefined;
      if (!panel || !trigger || !(event.target as Element).matches(":focus-visible")) return;
      node.scrollLeft = 0;
      const index = [...track.children].indexOf(panel);
      window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * (index / (track.children.length - 1)) });
    };
    node.addEventListener("focusin", onFocus);
    return () => node.removeEventListener("focusin", onFocus);
  }, "(min-width: 1024px) and (min-height: 640px)");

  return (
    <section ref={root} className="site-dark site-glow overflow-hidden">
      <div data-track className="flex flex-col lg:w-max lg:flex-row motion-reduce:lg:w-full motion-reduce:lg:flex-col">
        {products.map((product, i) => (
          <article key={product.slug} data-panel className="flex items-center px-4 py-14 sm:px-8 lg:min-h-dvh lg:w-screen lg:py-24 motion-reduce:lg:min-h-0 motion-reduce:lg:w-full">
            <div className={cn("mx-auto grid grid-cols-1 w-full max-w-[1300px] items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20", i % 2 === 1 && "lg:grid-cols-[1.15fr_0.85fr]")}>
              <div className={cn(i % 2 === 1 && "lg:order-2")}>
                <p className="flex items-center gap-3 text-lg font-semibold"><PlayMark className="text-(--mark)" />{product.name}<Soon>{product.status}</Soon></p>
                <h2 className="heading-section mt-5">{product.tagline}</h2>
                <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">{product.description}</p>
                <div className="mt-8"><TextLink href={`/products/${product.slug}`}>Learn more</TextLink></div>
              </div>
              <ProductMockup product={product} />
            </div>
          </article>
        ))}
      </div>
      <div aria-hidden="true" className="absolute inset-x-8 bottom-8 hidden h-0.5 bg-border lg:block motion-reduce:lg:hidden"><div data-bar style={{ transform: "scaleX(0)" }} className="h-full origin-left bg-(--mark) rtl:origin-right" /></div>
    </section>
  );
}
