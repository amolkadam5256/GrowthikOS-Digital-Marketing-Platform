import { ArrowDown, ArrowRight, Bot, FileText, Mail, MessageCircle, Users, Zap } from "lucide-react";
import { GhostCta, Section } from "../ui";

const flow = [
  { name: "New lead arrives", kind: "Trigger", icon: Zap },
  { name: "AI scores the lead", kind: "AI agent", icon: Bot },
  { name: "Contact is updated", kind: "CRM", icon: Users },
  { name: "Welcome series starts", kind: "Email", icon: Mail },
  { name: "Sales gets an alert", kind: "WhatsApp", icon: MessageCircle },
  { name: "Weekly report is sent", kind: "Report", icon: FileText },
];

export function WorkflowBuilder() {
  return (
    <Section title="Build workflows without code" copy="Choose a trigger, add the steps, and let the follow-up run by itself.">
      <ol className="mx-auto grid max-w-sm gap-10 lg:max-w-none lg:grid-cols-6 lg:gap-8">
        {flow.map((step, i) => (
          <li key={step.name} className="relative rounded-xl border border-border bg-card p-5">
            <step.icon className="h-5 w-5 text-primary-400" aria-hidden="true" />
            <p className="mt-4 text-xs text-muted-foreground">{step.kind}</p>
            <p className="mt-1 text-sm font-semibold text-foreground">{step.name}</p>
            {i < flow.length - 1 && (
              <>
                <ArrowDown className="absolute -bottom-7 left-1/2 h-4 w-4 -translate-x-1/2 text-muted-foreground lg:hidden" aria-hidden="true" />
                <ArrowRight className="absolute -right-6 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-muted-foreground lg:block" aria-hidden="true" />
              </>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-10 text-center">
        <GhostCta href="/products/automation">See automation</GhostCta>
      </div>
    </Section>
  );
}
