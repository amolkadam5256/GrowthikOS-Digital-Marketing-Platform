import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/SignupForm";
import { Faq } from "@/components/site/Faq";
import { Band } from "@/components/site/kit";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "Start free trial", description: "Create a GrowthikOS account and try any paid plan for 14 days. No credit card is needed." };

const steps = [
  ["Create your account", "Use your email or your Indian mobile number."],
  ["Set up your organization", "Add your company name and invite your team."],
  ["Choose a plan in Billing", "Press Try free for 14 days. The trial starts at that moment."],
];

const questions = [
  { question: "What happens after 14 days?", answer: "The trial ends by itself. No card is saved, so nothing is charged. You can keep using the Free plan." },
  { question: "What can I use during the trial?", answer: "Teams, roles, workspaces, contact lists, campaign drafts and templates. Features marked Soon are not available yet, also not in the trial." },
  { question: "Can I try more than one plan?", answer: "Each organization gets one trial. Choose the plan you are most likely to use." },
];

export default function StartFreeTrialPage() {
  return (
    <>
      <PageHero className="lg:items-start" title="Try it free for 14 days" copy="No credit card required. Cancel anytime.">
        <div className="site rounded-3xl p-6 shadow-2xl sm:p-9"><SignupForm embedded /></div>
      </PageHero>
      <Band>
        <h2 className="heading-section">Three steps to your trial</h2>
        <ol className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
          {steps.map(([title, copy], i) => <li key={title} className="border-t-4 border-primary pt-6"><span className="poster text-6xl text-primary-400" translate="no">{i + 1}</span><h3 className="mt-6 text-2xl font-semibold">{title}</h3><p className="mt-3 text-lg leading-8 text-muted-foreground">{copy}</p></li>)}
        </ol>
      </Band>
      <Band tone="mist"><div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20"><h2 className="heading-section">Before you start</h2><Faq items={questions} /></div></Band>
    </>
  );
}
