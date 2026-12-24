import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { contact } from "../data";
import { Eyebrow } from "../ui";

export function FinalCta() {
  return (
    <section
      id="contact"
      className="bg-card py-24 text-center text-foreground"
    >
      <div className="mx-auto max-w-4xl px-6 lg:px-8">
        <div className="mb-4 flex justify-center">
          <Eyebrow>{"Let's build your growth engine"}</Eyebrow>
        </div>
        <h2 className="heading-section text-foreground mx-auto max-w-3xl">
          Ready to turn your website into a lead-generating asset?
        </h2>
        <p className="mx-auto mt-5 max-w-2xl leading-7 text-muted-foreground">
          Book a free 30-minute strategy call. Growthik will audit your current
          setup and hand you a practical roadmap with no obligation.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a
            href={contact.phoneHref}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-primary-600"
          >
            Book your free strategy call
            <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            href="#work"
            className="inline-flex items-center rounded-lg border border-border px-6 py-3.5 text-sm font-semibold text-foreground transition hover:border-primary hover:text-primary-400"
          >
            View case studies
          </Link>
        </div>
      </div>
    </section>
  );
}
