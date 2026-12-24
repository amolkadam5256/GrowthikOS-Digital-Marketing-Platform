import { Braces, Building2, Palette, ScrollText, ShieldCheck, UserCog } from "lucide-react";
import { PrimaryCta, Section } from "../ui";

const highlights = [
  { name: "Role-based access", copy: "Decide what each person can see and change.", icon: UserCog },
  { name: "Audit logs", copy: "A record of sign-ins and important changes.", icon: ScrollText },
  { name: "Many workspaces", copy: "Keep every client or branch separate.", icon: Building2 },
  { name: "White label", copy: "Your logo and colors on client reports.", icon: Palette },
  { name: "API access", copy: "Connect GrowthikOS to your own systems.", icon: Braces },
  { name: "Account protection", copy: "Lockout after failed sign-ins and session control.", icon: ShieldCheck },
];

export function EnterpriseSection() {
  return (
    <Section id="enterprise" title="Ready for larger teams" copy="Control, separation and records for agencies and multi-branch companies.">
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {highlights.map((item) => (
          <div key={item.name}>
            <item.icon className="h-6 w-6 text-primary-400" aria-hidden="true" />
            <h3 className="heading-card mt-4 text-foreground">{item.name}</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{item.copy}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 text-center">
        <PrimaryCta href="/contact">Talk to sales</PrimaryCta>
      </div>
    </Section>
  );
}
