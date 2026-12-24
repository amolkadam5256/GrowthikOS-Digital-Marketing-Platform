import Link from "next/link";
import {
  Blocks, BookOpen, Bot, Braces, Building2, Factory, FileText, GraduationCap, MessageSquareText, Palette, ScrollText, ShieldCheck, UserCog, Users, Video, Workflow as WorkflowIcon,
} from "lucide-react";
import { JsonLd } from "@/components/shared/JsonLd";
import { productFaq } from "@/lib/faq";
import { getProductBySlug, type ProductData } from "@/lib/products-data";
import { faqGraph } from "@/lib/site";
import { AgentExplorer } from "./Agents";
import { AnalyticsBoard } from "./AnalyticsBoard";
import { Copilot } from "./Copilot";
import { Faq } from "./Faq";
import { Hero, type HeroCopy } from "./Hero";
import { Industries } from "./Industries";
import { IntegrationGrid } from "./Integrations";
import { Band, GhostCta, Head, PlayMark, PrimaryCta, Soon, TextLink } from "./kit";
import { Reveal } from "./motion";
import { Plans } from "./Plans";
import { ProductStory } from "./ProductStory";
import { ProductPoster, ProductWall } from "./Products";
import { ReportDemo } from "./Report";
import { Workflow } from "./Workflow";

const core = ["seo", "google-ads", "analytics", "crm", "email-marketing", "website-builder"]
  .map((slug) => getProductBySlug(slug))
  .filter((p): p is ProductData => Boolean(p))
  .map(({ slug, name, tagline, description, status, features }) => ({ slug, name, tagline, description, status, features }));

const marketplace = [
  { name: "AI agents", copy: "Ready-made agents for common marketing jobs.", icon: Bot },
  { name: "Templates", copy: "Emails, landing pages and report layouts.", icon: FileText },
  { name: "Prompt packs", copy: "Tested prompts for ads, SEO and content.", icon: MessageSquareText },
  { name: "Automations", copy: "Workflows you can switch on and edit.", icon: WorkflowIcon },
  { name: "Integrations", copy: "Connections to the tools you already use.", icon: Blocks },
  { name: "Industry packs", copy: "Everything above, set up for one industry.", icon: Factory },
];

const roles = [
  { role: "Founders and CEOs", copy: "One weekly view of spend, leads and revenue.", href: "/products/analytics" },
  { role: "Marketing managers", copy: "Plan campaigns, assign work and track results.", href: "/products/projects" },
  { role: "SEO and ads specialists", copy: "Rankings, audits, budgets and ROAS side by side.", href: "/products/seo" },
  { role: "Content writers", copy: "Briefs, drafts and a publishing calendar.", href: "/products/ai-assistant" },
  { role: "Sales teams", copy: "A clear pipeline with reminders to follow up.", href: "/products/crm" },
  { role: "Support teams", copy: "WhatsApp inbox and answers in one place.", href: "/products/whatsapp-automation" },
];

/** soon: not usable yet, see docs/ROADMAP.md. */
const enterprise = [
  { name: "Role-based access", copy: "Decide what each person can see and change.", icon: UserCog },
  { name: "Audit logs", copy: "A record of sign-ins and important changes.", icon: ScrollText },
  { name: "Many workspaces", copy: "Keep every client or branch separate.", icon: Building2 },
  { name: "Account protection", copy: "Lockout after failed sign-ins and session control.", icon: ShieldCheck },
  { name: "White label", copy: "Your logo and colors on client reports.", icon: Palette, soon: true },
  { name: "API access", copy: "Connect GrowthikOS to your own systems.", icon: Braces, soon: true },
];

const learn = [
  { icon: GraduationCap, title: "Academy", copy: "Courses on each channel.", href: "/resources/academy" },
  { icon: BookOpen, title: "Documentation", copy: "How every feature works.", href: "/resources/documentation" },
  { icon: Video, title: "Tutorials", copy: "Step-by-step guides.", href: "/resources/tutorials" },
  { icon: Users, title: "Community", copy: "Learn with other marketers.", href: "/resources/community" },
];

export function Home({ hero }: { hero?: HeroCopy }) {
  return (
    <>
      <JsonLd data={faqGraph(productFaq)} />
      <Hero copy={hero} />
      <Copilot />
      <ProductPoster />
      <ProductWall />
      <ProductStory products={core} />

      <Band tone="mist" id="automation">
        <Head title="Build workflows without code" copy="Connect triggers, AI agents, CRM, email, WhatsApp and reports. Click a step to see what it does." action={<TextLink href="/products/automation">See automation</TextLink>} note={<Soon>Coming soon</Soon>} />
        <Workflow />
      </Band>

      <Band id="analytics">
        <Head title="See every channel on one screen" copy="Traffic, leads, spend and revenue together, so you know what to do next. Change the period or the channels." />
        <Reveal fx="zoom-in"><AnalyticsBoard /></Reveal>
      </Band>

      <Band tone="mist" id="integrations">
        <Head title="Works with the tools you already use" copy="These are the connections we are building. Each one shows how far it is." action={<TextLink href="/integrations">See all integrations</TextLink>} />
        <IntegrationGrid />
      </Band>

      <Band tone="navy" id="agents" glow>
        <Head title="An AI agent for each job" copy="Each one works inside its own product, with you approving what goes out." action={<TextLink href="/ai-agents">Meet the agents</TextLink>} />
        <AgentExplorer />
      </Band>

      <Band id="marketplace">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-32 lg:self-start">
            <Soon>Coming soon</Soon>
            <h2 className="heading-section mt-5">Ready-made building blocks for your workspace</h2>
            <p className="mt-6 max-w-md text-lg leading-8 text-muted-foreground">Growthik Marketplace is on our roadmap and not open yet.</p>
            <div className="mt-8"><TextLink href="/resources/roadmap">See the roadmap</TextLink></div>
          </Reveal>
          <div className="grid grid-cols-1 gap-4 [perspective:1200px] sm:grid-cols-2">
            {marketplace.map((item, i) => (
              <Reveal key={item.name} fx="flip-left" delay={(i % 2) * 90}>
                <div className="flex h-full min-h-44 flex-col justify-between rounded-3xl border-2 border-dashed border-input p-6">
                  <item.icon className="h-9 w-9 text-primary-400" strokeWidth={1.5} aria-hidden="true" />
                  <div><h3 className="heading-card">{item.name}</h3><p className="mt-1.5 text-sm leading-6 text-muted-foreground">{item.copy}</p></div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Band>

      <Band tone="mist" id="solutions">
        <Head title="Set up for your industry" copy="Start with the campaigns, pages and reports your kind of business needs." />
        <Industries />
      </Band>

      <Band>
        <Head title="Useful for the whole team" />
        <ul className="grid grid-cols-1 gap-x-12 border-t border-border md:grid-cols-2">
          {roles.map((item, i) => (
            <li key={item.role} className="border-b border-border">
              <Reveal fx={i % 2 ? "fade-left" : "fade-right"}>
                <Link href={item.href} className="group flex items-start gap-5 py-8">
                  <PlayMark className="mt-2 h-4 text-(--ember) transition-transform group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5" />
                  <span><span className="poster block text-2xl group-hover:text-primary-400 sm:text-3xl">{item.role}</span><span className="mt-2.5 block leading-7 text-muted-foreground">{item.copy}</span></span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="mist" id="reports">
        <Head title="Reports your clients will actually read" copy="Clean, white-label reports with your logo and colors. Pick a report and a color to see it change." note={<Soon />} />
        <ReportDemo />
      </Band>

      <Band tone="navy" id="enterprise" glow>
        <Head title="Ready for larger teams" copy="Control, separation and records for agencies and multi-branch companies." />
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {enterprise.map((item, i) => (
            <Reveal key={item.name} delay={(i % 3) * 80}>
              <item.icon className="h-9 w-9 text-primary-400" strokeWidth={1.4} aria-hidden="true" />
              <h3 className="heading-card mt-5 flex items-center gap-3">{item.name}{item.soon && <Soon />}</h3>
              <p className="mt-2 leading-7 text-muted-foreground">{item.copy}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-14"><PrimaryCta href="/book-demo">Talk to sales</PrimaryCta></div>
      </Band>

      <Band id="learn">
        <Head title="Learn as you go" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {learn.map((item, i) => (
            <Reveal key={item.title} delay={i * 70}>
              <Link href={item.href} className={`${["site-blue", "site-mist", "site-navy", "site-mist"][i]} flex min-h-56 flex-col justify-between rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1.5`}>
                <item.icon className="h-12 w-12 text-primary-400" strokeWidth={1.2} aria-hidden="true" />
                <span><span className="poster block text-3xl">{item.title}</span><span className="mt-2 block text-sm text-muted-foreground">{item.copy}</span></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Band>

      <Band tone="mist" id="pricing">
        <Head title="Simple, transparent pricing" copy="Try any paid plan for 14 days. Features marked Soon are not available yet." />
        <Plans slugs={["starter", "professional", "business"]} />
        <div className="mt-10 flex flex-wrap items-center gap-4"><GhostCta href="/pricing">Compare all plans</GhostCta><p className="text-muted-foreground">There is also a Free plan for one person.</p></div>
      </Band>

      <Band id="faq">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-32 lg:self-start"><h2 className="heading-section">Frequently asked questions</h2><div className="mt-7"><TextLink href="/contact">Ask us something else</TextLink></div></Reveal>
          <Faq items={productFaq} />
        </div>
      </Band>
    </>
  );
}
