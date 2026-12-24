import { ArrowUpRight, Building2 } from "lucide-react";
import { SocialLinks } from "@/components/marketing/SocialLinks";
import { company } from "@/lib/company";

const facts = [
  { label: "Company", value: company.name },
  { label: "Founded", value: company.founded },
  { label: "Based in", value: "Warje, Pune" },
  { label: "Works with", value: "Businesses across Pune, PCMC and India" },
];

const cardClass = "group rounded-xl border border-border bg-card p-6 transition hover:border-primary/30";

/** Who makes GrowthikOS. All facts come from lib/company.ts. */
export function CompanySection() {
  return (
    <>
      <section className="container-enterprise pb-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
            <Building2 className="h-6 w-6 text-primary-400" aria-hidden="true" />
            <h2 className="heading-section text-foreground mt-4">The company behind GrowthikOS</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Growthik Media is a digital marketing and web development agency based in Pune. It helps businesses get enquiries through search, paid advertising, branding and better websites.
            </p>
            <dl className="mt-6 space-y-3 text-sm">
              {facts.map((fact) => (
                <div key={fact.label} className="flex justify-between gap-6 border-t border-border pt-3">
                  <dt className="text-muted-foreground">{fact.label}</dt>
                  <dd className="text-end font-medium text-foreground">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <a href={company.website.href} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary-400">
              {company.website.label} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="flex flex-col rounded-xl border border-border bg-card p-6 sm:p-8">
            <h2 className="heading-section text-foreground">Meet the founder</h2>
            <blockquote className="mt-4 leading-relaxed text-muted-foreground">
              I started Growthik because I was tired of agencies that charge a lot and deliver very little. We track revenue, not just traffic, and we treat every client&apos;s business like it&apos;s our own.
            </blockquote>
            <div className="mt-6 border-t border-border pt-4">
              <p className="font-semibold text-foreground">{company.founder.name}</p>
              <p className="text-sm text-muted-foreground">{company.founder.role}</p>
              <SocialLinks links={company.founder.social} className="mt-3" />
            </div>
          </div>
        </div>
      </section>

      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center">What Growthik Media does</h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
          Need people as well as software? The agency can run the work for you.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {company.services.map((service) => (
            <a key={service.href} href={service.href} target="_blank" rel="noopener noreferrer" className={cardClass}>
              <h3 className="font-bold text-foreground">{service.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center">Client work</h2>
        <div className="mx-auto mt-10 grid grid-cols-1 max-w-4xl gap-4 md:grid-cols-2">
          {company.work.map((project) => (
            <a key={project.href} href={project.href} target="_blank" rel="noopener noreferrer" className={cardClass}>
              <h3 className="font-bold text-foreground">{project.client}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary-400">
                Read the case study <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
        <p className="mt-6 text-center text-sm">
          <a href={company.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-primary-400">
            Read our reviews on Google
          </a>
        </p>
      </section>
    </>
  );
}
