import type { Metadata } from "next";
import { HelpCircle, Search, ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Help Center",
  description: "Find answers to common questions about GrowthikOS.",
};

const faqCategories = [
  {
    title: "Account & Billing",
    count: 45,
    questions: [
      "How do I upgrade my plan?",
      "Can I cancel anytime?",
      "What payment methods are accepted?",
      "How does billing work for teams?",
    ],
  },
  {
    title: "WhatsApp",
    count: 52,
    questions: [
      "How do I connect my WhatsApp number?",
      "What is a template message?",
      "How do broadcasts work?",
      "What are chatbot flows?",
    ],
  },
  {
    title: "Email Marketing",
    count: 38,
    questions: [
      "How do I set up SPF/DKIM?",
      "What are the sending limits?",
      "How do automations work?",
      "How to import subscribers?",
    ],
  },
  {
    title: "CRM",
    count: 35,
    questions: [
      "How do I create a pipeline?",
      "How to import contacts?",
      "What is lead scoring?",
      "How do custom fields work?",
    ],
  },
  {
    title: "Integrations",
    count: 28,
    questions: [
      "Which tools can I connect?",
      "How do webhooks work?",
      "Is there an API?",
      "How to set up Zapier?",
    ],
  },
  {
    title: "Security & Privacy",
    count: 22,
    questions: [
      "Is my data encrypted?",
      "Where is data stored?",
      "Is GrowthikOS GDPR compliant?",
      "How to manage team permissions?",
    ],
  },
];

export default function HelpCenterPage() {
  return (
    <div className="bg-background">
      <section className="page-hero under-header site-dark site-glow">
        <HelpCircle className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-page text-foreground">
          Help Center
        </h1>
        <p className="mt-4 text-lg text-foreground/60 max-w-2xl mx-auto">
          Find answers to common questions. Can&apos;t find what you need?
          Contact our support team.
        </p>
      </section>
      <section className="container-enterprise pb-20">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-w-4xl mx-auto">
          {faqCategories.map((cat) => (
            <div
              key={cat.title}
              className="rounded-xl border border-border bg-card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-foreground">{cat.title}</h3>
                <span className="text-xs text-foreground/40">
                  {cat.count} articles
                </span>
              </div>
              <ul className="space-y-2">
                {cat.questions.map((q) => (
                  <li
                    key={q}
                    className="flex items-center gap-2 text-sm text-foreground/70 hover:text-primary-400 cursor-pointer transition"
                  >
                    <ChevronRight className="h-3 w-3 shrink-0" /> {q}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
