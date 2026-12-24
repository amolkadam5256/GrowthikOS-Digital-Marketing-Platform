import { Blocks, Bot, FileText, Factory, MessageSquareText, Workflow } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GhostCta, Section } from "../ui";

const items = [
  { name: "AI agents", copy: "Ready-made agents for common marketing jobs.", icon: Bot },
  { name: "Templates", copy: "Emails, landing pages and report layouts.", icon: FileText },
  { name: "Prompt packs", copy: "Tested prompts for ads, SEO and content.", icon: MessageSquareText },
  { name: "Automations", copy: "Workflows you can switch on and edit.", icon: Workflow },
  { name: "Integrations", copy: "Connections to the tools you already use.", icon: Blocks },
  { name: "Industry packs", copy: "Everything above, set up for one industry.", icon: Factory },
];

export function AiMarketplace() {
  return (
    <Section title="Growthik Marketplace" copy="Ready-made building blocks for your workspace. This is on our roadmap and not open yet.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.name} className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <item.icon className="h-6 w-6 text-primary-400" aria-hidden="true" />
              <Badge variant="secondary">Coming soon</Badge>
            </div>
            <h3 className="heading-card mt-5 text-foreground">{item.name}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.copy}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 text-center">
        <GhostCta href="/resources/roadmap">See the roadmap</GhostCta>
      </div>
    </Section>
  );
}
