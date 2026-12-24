import { FaqAccordion } from "../interactive/FaqAccordion";
import { Section } from "../ui";

export function FaqSection() {
  return (
    <Section id="faq" tone="card" title="Frequently asked questions" copy="Straight answers about pricing, timelines, SEO, ads and AI search.">
      <div className="mx-auto max-w-3xl">
        <FaqAccordion />
      </div>
    </Section>
  );
}
