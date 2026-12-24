import { company } from "./company";
import { formatINR, plans } from "./pricing";

const plan = (slug: string) => plans.find((p) => p.slug === slug)!;

/** Questions about the product. Shown on the homepage and given to search and answer engines. */
export const productFaq = [
  {
    question: "What is GrowthikOS?",
    answer:
      "GrowthikOS is a marketing workspace made by Growthik Media in Pune, India. A team keeps its contacts, campaigns, reports, people and billing in one place instead of in many separate tools.",
  },
  {
    question: "How much does GrowthikOS cost?",
    answer: `The Free plan costs nothing. Starter is ${formatINR(plan("starter").monthlyPrice)}, Professional ${formatINR(plan("professional").monthlyPrice)} and Business ${formatINR(plan("business").monthlyPrice)} per month. Paying yearly costs about 17% less. Taxes may be added.`,
  },
  {
    question: "Is there a free trial?",
    answer: "Yes. Every paid plan can be tried for 14 days, once per organization. No card is needed to start.",
  },
  {
    question: "How many people can use one plan?",
    answer:
      "Free is for 1 person, Starter for 3, Professional for 10 and Business for 25. Nobody else can join until you upgrade or remove someone, and each plan also limits on how many devices a person can be signed in at once.",
  },
  {
    question: "Can I decide what each person may see and change?",
    answer:
      "Yes. There are six built-in roles: owner, admin, sub-admin, member, finance and viewer. You can also create your own roles and give extra rights to one person.",
  },
  {
    question: "How is my account protected?",
    answer:
      "Each login belongs to one browser. A copied login does not work in another browser, you can see and close every signed-in device, and changing your password signs out all other devices.",
  },
  {
    question: "Which features are still being built?",
    answer:
      "Everything marked \"Soon\" on the pricing page, such as ads connections and the AI assistant, is not available yet. We remove the mark when a feature is ready to use.",
  },
  {
    question: "How do I get help?",
    answer: `Call or WhatsApp ${company.phone.label}, or write to ${company.email}. We answer Monday to Friday from 10 AM to 7 PM and Saturday from 10 AM to 4 PM.`,
  },
];
