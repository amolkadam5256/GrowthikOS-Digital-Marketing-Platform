import { Section } from "../ui";

const tools = ["Google", "Meta", "Microsoft", "LinkedIn", "OpenAI", "Claude", "Gemini", "Stripe", "Razorpay", "Shopify", "WooCommerce", "WordPress", "Slack", "Discord", "Zapier", "Make", "n8n", "HubSpot"];

export function IntegrationsSection() {
  return (
    <Section title="Works with the tools you already use" copy="GrowthikOS is designed to connect with these platforms. Ask us which ones are ready for your plan.">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
        {tools.map((tool) => (
          <li key={tool} className="flex h-20 items-center justify-center bg-background text-sm font-semibold text-foreground/80">
            {tool}
          </li>
        ))}
      </ul>
    </Section>
  );
}
