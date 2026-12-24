import Link from "next/link";
import { JsonLd } from "@/components/shared/JsonLd";
import { IndustryDrawing } from "@/components/site/visuals";
import { Band, GhostCta, Head, PlayMark, PrimaryCta, Soon, TextLink } from "@/components/site/kit";
import { Reveal } from "@/components/site/motion";
import { PageHero } from "@/components/site/PageHero";
import { ProductMockup } from "@/components/site/ProductMockup";
import { SHOW_UNCONFIRMED_CLAIMS } from "@/lib/claims";
import { products } from "@/lib/products-data";
import { crumbGraph } from "@/lib/site";
import { solutions, type SolutionData } from "@/lib/solutions-data";

/** The short module names in lib/solutions-data.ts → the product they mean. */
const findProduct = (module: string) =>
  products.find((p) => p.name === module || p.name.startsWith(module) || p.slug === module.toLowerCase().replace(/ /g, "-"));

export function SolutionPageTemplate({ solution }: { solution: SolutionData }) {
  const seed = solutions.indexOf(solution);
  const used = [...new Set(solution.solutions.flatMap((s) => s.modules).map(findProduct).filter((p) => p !== undefined))];
  const main = used[0] ?? products[0];

  return (
    <>
      <JsonLd data={crumbGraph([["Solutions", "/solutions"], [solution.name, `/solutions/${solution.slug}`]])} />
      <PageHero
        title={solution.tagline}
        copy={solution.description}
        label={<><solution.icon className="h-6 w-6 text-primary-400" aria-hidden="true" />{solution.name}</>}
        actions={<><PrimaryCta href="/start-free-trial">Start free trial</PrimaryCta><GhostCta href="/book-demo">Book a demo</GhostCta></>}
      >
        <IndustryDrawing icon={solution.icon} seed={seed} className="mx-auto aspect-square w-full max-w-[32rem]" />
      </PageHero>

      {SHOW_UNCONFIRMED_CLAIMS && (
        <Band><div className="grid grid-cols-1 gap-6 sm:grid-cols-3">{solution.stats.map((stat) => <p key={stat.label}><span className="poster block text-5xl">{stat.value}</span>{stat.label}</p>)}</div></Band>
      )}

      <Band>
        <Head title="Challenges you face" />
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {solution.painPoints.map((point, i) => (
            <li key={point.title}><Reveal delay={i * 80} className="h-full border-t-4 border-(--ember) pt-6"><h3 className="poster text-3xl leading-tight">{point.title}</h3><p className="mt-4 text-lg leading-8 text-muted-foreground">{point.description}</p></Reveal></li>
          ))}
        </ul>
      </Band>

      <Band tone="mist">
        <Head title="How GrowthikOS helps" note={<span className="flex items-center gap-2.5 text-sm text-muted-foreground"><Soon />Most of these products are still being built.</span>} action={<TextLink href="/resources/roadmap">See the roadmap</TextLink>} />
        <div className="border-t border-border">
          {solution.solutions.map((item) => (
            <Reveal key={item.title} className="grid grid-cols-1 gap-5 border-b border-border py-9 lg:grid-cols-[1.1fr_1.3fr_1fr] lg:items-baseline lg:gap-12">
              <h3 className="flex items-baseline gap-4 text-2xl font-semibold"><PlayMark className="text-(--ember)" />{item.title}</h3>
              <p className="text-lg leading-8 text-muted-foreground">{item.description}</p>
              <ul className="flex flex-wrap gap-2">
                {item.modules.map((module) => {
                  const product = findProduct(module);
                  const look = "inline-flex min-h-9 items-center rounded-full border border-input bg-card px-4 text-sm font-medium";
                  return <li key={module}>{product ? <Link href={`/products/${product.slug}`} className={`${look} hover:border-primary hover:text-primary-400`}>{module}</Link> : <span className={look}>{module}</span>}</li>;
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </Band>

      <Band tone="navy" glow>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal fx="fade-right"><p className="text-lg font-semibold text-primary-400">{main.name}</p><h2 className="heading-section mt-4">{main.tagline}</h2><p className="mt-6 text-lg leading-8 text-muted-foreground">{main.description}</p><div className="mt-8"><TextLink href={`/products/${main.slug}`}>Learn more</TextLink></div></Reveal>
          <Reveal fx="fade-left"><ProductMockup product={{ slug: main.slug, name: main.name, features: main.features }} /></Reveal>
        </div>
      </Band>

      <Band>
        <Head title="Other industries" action={<TextLink href="/solutions">See all solutions</TextLink>} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {[1, 2, 3].map((n) => {
            const index = (seed + n) % solutions.length;
            const other = solutions[index];
            return <Link key={other.slug} href={`/solutions/${other.slug}`} className="group"><IndustryDrawing icon={other.icon} seed={index} className="aspect-[4/3] w-full" /><p className="mt-4 text-xl font-semibold group-hover:text-primary-400">{other.name}</p></Link>;
          })}
        </div>
      </Band>
    </>
  );
}
