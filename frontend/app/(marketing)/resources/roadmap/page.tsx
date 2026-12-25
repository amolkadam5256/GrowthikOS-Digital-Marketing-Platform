import type { Metadata } from "next";
import { Check, Hammer, Map, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/site/motion";

export const metadata: Metadata = {
  title: "Roadmap",
  description: "What works in GrowthikOS today, what we are building now and what comes after that.",
};

/** Keep this the same as docs/ROADMAP.md. */
const stages: { name: string; icon: LucideIcon; copy: string; items: [string, string][] }[] = [
  { name: "Works today", icon: Check, copy: "You can use these now.", items: [
    ["Accounts and devices", "Sign-up, login, password reset and a list of signed-in devices you can close."],
    ["Teams and roles", "Invitations, seats per plan, six built-in roles and your own roles."],
    ["Workspaces", "A separate space for every client or branch."],
    ["Plans and trial", "A 14-day trial of any paid plan, invoices and coupons."],
    ["Contact lists and drafts", "Contacts, campaigns and templates for WhatsApp and email are saved. Sending comes later."],
  ] },
  { name: "Being built", icon: Hammer, copy: "Next in line, in this order.", items: [
    ["Online payment", "UPI and card payments through Razorpay."],
    ["Leads and CRM", "A pipeline with leads from forms, ads, WhatsApp and imports."],
    ["Ads and analytics connections", "Google Ads, Meta Ads, GA4 and Search Console on one screen."],
    ["AI assistant", "Answers from your own numbers. It asks before it changes anything."],
  ] },
  { name: "Planned", icon: Map, copy: "After that. The order may change.", items: [
    ["Sending", "WhatsApp Cloud API and bulk email, with consent and unsubscribe."],
    ["SEO tools", "Site audit first, then rankings and AI search checks."],
    ["Automation and white-label reports", "Workflows across channels and reports with your logo."],
    ["Website builder and marketplace", "Pages, blog and ready-made building blocks."],
    ["Mobile apps", "GrowthikOS for iPhone and Android."],
  ] },
];

export default function RoadmapPage() {
  return (
    <div>
      <section className="page-hero under-header site-dark site-glow">
        <h1 className="heading-page">Product roadmap</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">See what works today, what we are building and what comes next.</p>
      </section>
      <section className="container-enterprise grid grid-cols-1 gap-14 py-20 lg:grid-cols-3 lg:gap-10">
        {stages.map((stage, i) => (
          <Reveal key={stage.name} delay={i * 90}>
            <stage.icon className="h-9 w-9 text-primary-400" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="poster mt-5 text-4xl">{stage.name}</h2>
            <p className="mt-3 text-muted-foreground">{stage.copy}</p>
            <ol className="mt-8 border-t-2 border-foreground">
              {stage.items.map(([title, copy]) => <li key={title} className="border-b border-border py-5"><h3 className="text-lg font-semibold">{title}</h3><p className="mt-1.5 leading-7 text-muted-foreground">{copy}</p></li>)}
            </ol>
          </Reveal>
        ))}
      </section>
    </div>
  );
}
