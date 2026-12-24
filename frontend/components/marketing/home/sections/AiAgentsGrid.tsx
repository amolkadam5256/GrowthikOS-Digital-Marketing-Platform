import Link from "next/link";
import { BarChart3, Headphones, Megaphone, PenLine, Search, Share2, Users } from "lucide-react";
import { Section } from "../ui";

const agents = [
  { name: "SEO agent", copy: "Finds page issues and keyword gaps.", icon: Search, href: "/products/seo" },
  { name: "Ads agent", copy: "Watches spend and suggests budget moves.", icon: Megaphone, href: "/products/google-ads" },
  { name: "Content agent", copy: "Drafts posts, emails and landing copy.", icon: PenLine, href: "/products/ai-assistant" },
  { name: "Social agent", copy: "Plans the calendar and writes captions.", icon: Share2, href: "/products/social-media" },
  { name: "CRM agent", copy: "Scores leads and reminds you to follow up.", icon: Users, href: "/products/crm" },
  { name: "Support agent", copy: "Suggests replies from your knowledge base.", icon: Headphones, href: "/products/knowledge-base" },
  { name: "Analytics agent", copy: "Explains what changed and why.", icon: BarChart3, href: "/products/analytics" },
];

export function AiAgentsGrid() {
  return (
    <Section tone="card" align="left" title="An AI agent for each job" copy="Each one works inside its own product, with you approving what goes out.">
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {agents.map((agent) => (
          <li key={agent.name} className="border-t border-border">
            <Link href={agent.href} className="group flex items-start gap-4 py-5">
              <agent.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary-400" aria-hidden="true" />
              <span>
                <span className="block font-semibold text-foreground group-hover:text-primary-400">{agent.name}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{agent.copy}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
