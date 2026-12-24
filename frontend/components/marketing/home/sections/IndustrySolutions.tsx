import Link from "next/link";
import { solutions } from "@/lib/solutions-data";
import { Section } from "../ui";

export function IndustrySolutions() {
  return (
    <Section id="solutions" tone="card" title="Set up for your industry" copy="Start with the campaigns, pages and reports your kind of business needs.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {solutions.map((solution) => (
          <Link
            key={solution.slug}
            href={`/solutions/${solution.slug}`}
            className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/60"
          >
            <solution.icon className="h-5 w-5 text-primary-400" aria-hidden="true" />
            {solution.name}
          </Link>
        ))}
      </div>
    </Section>
  );
}
