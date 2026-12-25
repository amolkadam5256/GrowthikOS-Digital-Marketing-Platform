import { JsonLd } from "@/components/shared/JsonLd";
import { Faq } from "@/components/site/Faq";
import { Band, Head, PrimaryCta } from "@/components/site/kit";
import { PageHero } from "@/components/site/PageHero";
import { Plans, PlanTable } from "@/components/site/Plans";
import { faqGraph } from "@/lib/site";

const faqItems = [
  { question: "Can I switch plans later?", answer: "Yes. You can upgrade or downgrade your plan at any time. An upgrade starts when it is paid. After a downgrade, people above the new limit lose access until you upgrade again." },
  { question: "Is there a free trial?", answer: "Yes. Every paid plan can be tried for 14 days, once per organization. No credit card required to start." },
  { question: "How do I pay?", answer: "Online payment is still being built. Until then, contact us and we arrange the payment and an invoice with you." },
  { question: "Do unused messages or emails roll over?", answer: "No. Unused messages and emails do not carry over to the next month." },
  { question: "Can I cancel anytime?", answer: "Yes. Cancel your subscription at any time from your billing settings. You retain access until the end of your current billing period." },
  { question: "Are taxes included?", answer: "Prices are in Indian rupees. Taxes may be added." },
];

export function PricingPage() {
  return (
    <>
      <JsonLd data={faqGraph(faqItems)} />
      <PageHero title="Simple, transparent pricing" copy="Start free and upgrade when you are ready. Features marked Soon are not available yet." />
      <Band><h2 className="sr-only">Plans</h2><Plans /></Band>
      <Band tone="mist"><Head title="Compare the plans" copy="Every limit is a number, so you always know what you get." /><PlanTable /></Band>
      <Band tone="dark" glow>
        <Head title="Need a custom solution?" copy="Tell us how many people, workspaces and messages you need. We make a plan for you." action={<PrimaryCta href="/book-demo">Talk to sales</PrimaryCta>} />
      </Band>
      <Band><div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20"><h2 className="heading-section">Frequently asked questions</h2><Faq items={faqItems} /></div></Band>
    </>
  );
}
