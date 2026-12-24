import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "../ui";

const roles = [
  { role: "Founders and CEOs", copy: "One weekly view of spend, leads and revenue.", href: "/products/analytics" },
  { role: "Marketing managers", copy: "Plan campaigns, assign work and track results.", href: "/products/projects" },
  { role: "SEO and ads specialists", copy: "Rankings, audits, budgets and ROAS side by side.", href: "/products/seo" },
  { role: "Content writers", copy: "Briefs, drafts and a publishing calendar.", href: "/products/ai-assistant" },
  { role: "Sales teams", copy: "A clear pipeline with reminders to follow up.", href: "/products/crm" },
  { role: "Support teams", copy: "WhatsApp inbox and answers in one place.", href: "/products/whatsapp" },
];

export function RoleBasedSolutions() {
  return (
    <Section title="Useful for the whole team">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roles.map((item) => (
          <Link key={item.role} href={item.href} className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/60">
            <h3 className="heading-card flex items-center justify-between text-foreground">
              {item.role}
              <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary-400" aria-hidden="true" />
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.copy}</p>
          </Link>
        ))}
      </div>
    </Section>
  );
}
