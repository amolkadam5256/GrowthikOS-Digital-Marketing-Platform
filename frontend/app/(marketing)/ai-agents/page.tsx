import type { Metadata } from "next";
import { AgentExplorer } from "@/components/site/Agents";
import { Copilot } from "@/components/site/Copilot";
import { Band, GhostCta, Head, PrimaryCta, Soon } from "@/components/site/kit";
import { FlowSteps } from "@/components/site/FlowSteps";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "AI Agents", description: "Seven AI agents for SEO, ads, content, social media, CRM, support and analytics. See what each one will do." };

const rules = [
  ["It asks first", "An agent prepares the change. A person approves it."],
  ["It sees what you see", "An agent can only read what the person asking may read."],
  ["It has a budget", "AI credits set a limit, so there are no surprise costs."],
];

export default function AiAgentsPage() {
  return (
    <>
      <PageHero title="An AI agent for each job" copy="Seven helpers that know your numbers, do the preparation and leave the decision to you." label={<Soon>Coming soon</Soon>} actions={<><PrimaryCta href="/book-demo">Book a demo</PrimaryCta><GhostCta href="/resources/roadmap">See the roadmap</GhostCta></>} />
      <Band tone="mist"><Head title="Meet the agents" copy="Choose one to see how it works. The answers are written examples." /><AgentExplorer /></Band>
      <Copilot />
      <Band tone="mist"><Head title="From question to result" /><FlowSteps steps={["You ask in plain words", "The agent reads your numbers", "It prepares a suggestion", "You approve it or change it"]} /></Band>
      <Band tone="navy" glow>
        <Head title="You stay in charge" />
        <ul className="grid grid-cols-1 gap-10 md:grid-cols-3">{rules.map(([title, copy]) => <li key={title} className="border-t border-input pt-6"><h3 className="poster text-3xl">{title}</h3><p className="mt-4 text-lg leading-8 text-muted-foreground">{copy}</p></li>)}</ul>
      </Band>
    </>
  );
}
