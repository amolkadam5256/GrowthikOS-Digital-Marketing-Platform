import { FaqAccordion } from "../interactive/FaqAccordion";
import { JsonLd } from "@/components/shared/JsonLd";
import { productFaq } from "@/lib/faq";
import { faqGraph } from "@/lib/site";
import { Section } from "../ui";

export function FaqSection() {
  return (
    <Section id="faq" tone="card" title="Frequently asked questions" copy="Straight answers about plans, people, security and what is ready today.">
      <div className="mx-auto max-w-3xl">
        <FaqAccordion />
        <JsonLd data={faqGraph(productFaq)} />
      </div>
    </Section>
  );
}
