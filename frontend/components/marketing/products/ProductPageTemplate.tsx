import Link from "next/link";
import { Check } from "lucide-react";
import { JsonLd } from "@/components/shared/JsonLd";
import { Faq } from "@/components/site/Faq";
import { FlowSteps } from "@/components/site/FlowSteps";
import { BrandIcon } from "@/components/site/Integrations";
import { Band, GhostCta, Head, PrimaryCta, Soon, TextLink } from "@/components/site/kit";
import { Reveal } from "@/components/site/motion";
import { PageHero } from "@/components/site/PageHero";
import { ProductMockup } from "@/components/site/ProductMockup";
import { ProductDrawing } from "@/components/site/visuals";
import { integrations, statusLabel } from "@/lib/integrations";
import { formatINR, plans } from "@/lib/pricing";
import { products, type ProductData } from "@/lib/products-data";
import { crumbGraph, faqGraph, siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

export function ProductPageTemplate({ product }: { product: ProductData }) {
  const { slug, name, features } = product;
  const price = Number(product.startingPrice.replace(/\D/g, ""));
  const plan = plans.find((p) => p.monthlyPrice === price) ?? plans[1];
  const connections = integrations.filter((item) => product.connects.includes(item.name));
  const at = products.indexOf(product);
  const others = [1, 2, 3].map((n) => products[(at + n) % products.length]);

  const faq = [
    { question: `Can I use ${name} today?`, answer: product.status === "Ready"
      ? "Yes. It is part of the plans that list it."
      : product.status === "Partly ready"
        ? "In part. You can save contacts, campaigns and templates now. Sending messages is not available yet."
        : "Not yet. You can look at a preview with sample data after you sign up. The roadmap shows what we are building first." },
    { question: `Which plan includes ${name}?`, answer: `It is planned for the ${plan.name} plan, from ${formatINR(plan.monthlyPrice)} per month, and for the larger plans.` },
    { question: "Is there a free trial?", answer: "Yes. Every paid plan can be tried for 14 days, once per organization. No card is needed to start." },
    { question: "Who can see my data?", answer: "Only people you invite to your organization. You decide what each of them can see and change." },
  ];
  const schema = {
    "@context": "https://schema.org", "@type": "Product", name: `GrowthikOS ${name}`, description: product.description, url: `${siteUrl}/products/${slug}`,
    brand: { "@type": "Brand", name: "GrowthikOS" }, image: `${siteUrl}/og-image.png`,
    offers: { "@type": "Offer", price: plan.monthlyPrice, priceCurrency: "INR", url: `${siteUrl}/pricing`, availability: product.status === "Coming soon" ? "https://schema.org/PreOrder" : "https://schema.org/InStock" },
  };

  return (
    <>
      <JsonLd data={schema} />
      <JsonLd data={faqGraph(faq)} />
      <JsonLd data={crumbGraph([["Products", "/products"], [name, `/products/${slug}`]])} />

      <PageHero
        title={product.tagline}
        copy={product.description}
        label={<><product.icon className="h-6 w-6 text-primary-400" aria-hidden="true" />{name}<Soon>{product.status}</Soon></>}
        actions={<><PrimaryCta href="/start-free-trial">Start free trial</PrimaryCta><GhostCta href="/book-demo">Book a demo</GhostCta></>}
      >
        <ProductMockup product={{ slug, name, features }} />
      </PageHero>

      <Band tone="mist">
        <Head title="How it works" copy="A typical job, from start to finish." />
        <FlowSteps steps={product.flow} />
      </Band>

      <Band>
        <Head title="Everything you need" />
        <div className="border-t border-border">
          {features.map((feature) => (
            <Reveal key={feature.title} className="grid grid-cols-1 gap-6 border-b border-border py-10 lg:grid-cols-[1fr_1fr_1fr] lg:gap-14 lg:py-14">
              <h3 className="poster text-3xl lg:text-4xl">{feature.title}</h3>
              <p className="text-lg leading-8 text-muted-foreground">{feature.description}</p>
              <ul className="space-y-3">{feature.bullets.map((bullet) => <li key={bullet} className="flex items-start gap-3 leading-6"><Check className="mt-0.5 h-5 w-5 shrink-0 text-primary-400" aria-hidden="true" />{bullet}</li>)}</ul>
            </Reveal>
          ))}
        </div>
      </Band>

      <Band tone="navy" glow>
        <Head title="What changes for you" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {product.benefits.map((benefit, i) => (
            <Reveal key={benefit.title} fx="zoom-in" delay={i * 90} className={cn("rounded-3xl p-8", ["site-blue", "border border-border bg-card", "site-mist"][i % 3])}>
              <h3 className="poster text-3xl leading-tight">{benefit.title}</h3>
              <p className="mt-16 leading-7 text-muted-foreground">{benefit.description}</p>
            </Reveal>
          ))}
        </div>
      </Band>

      <Band>
        <Head title="Connects with" copy="These connections are not live yet. Each one shows how far it is." action={<TextLink href="/integrations">See all integrations</TextLink>} />
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {connections.map((item) => <li key={item.name} className="flex items-center gap-4"><BrandIcon item={item} /><span><span className="block font-semibold" translate="no">{item.name}</span><span className="text-sm text-muted-foreground">{statusLabel[item.status]}</span></span></li>)}
        </ul>
      </Band>

      <Band tone="mist">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20"><h2 className="heading-section">Questions and answers</h2><Faq items={faq} /></div>
      </Band>

      <Band>
        <Head title="Goes well with" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {others.map((other) => (
            <article key={other.slug} className="site-mist group relative rounded-3xl p-7 transition-transform duration-300 hover:-translate-y-1.5">
              <ProductDrawing slug={other.slug} />
              <h3 className="heading-card mt-7"><Link href={`/products/${other.slug}`} className="card-link">{other.name}</Link></h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{other.tagline}</p>
            </article>
          ))}
        </div>
      </Band>
    </>
  );
}
