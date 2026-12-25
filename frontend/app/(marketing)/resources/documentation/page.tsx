import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";
import { BookOpen, ArrowRight, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Comprehensive guides for every GrowthikOS feature and module.",
};

const docs = [
  {
    title: "Getting Started",
    description:
      "Set up your workspace, invite your team, and configure your first module.",
    sections: 12,
  },
  {
    title: "WhatsApp Module",
    description:
      "Connect your number, create templates, send broadcasts, and build chatbot flows.",
    sections: 24,
  },
  {
    title: "Email Marketing",
    description:
      "Configure sender identity, create campaigns, set up automations, and manage subscribers.",
    sections: 20,
  },
  {
    title: "CRM",
    description:
      "Set up pipelines, manage contacts and deals, configure lead scoring, and create reports.",
    sections: 18,
  },
  {
    title: "SEO Platform",
    description:
      "Add projects, track keywords, run site audits, and analyze backlinks.",
    sections: 15,
  },
  {
    title: "Google Ads",
    description:
      "Connect your Google Ads account, manage campaigns, and track conversions.",
    sections: 12,
  },
  {
    title: "Meta Ads",
    description:
      "Set up pixel, create campaigns, manage audiences, and track events.",
    sections: 14,
  },
  {
    title: "Social Media",
    description:
      "Connect accounts, schedule posts, manage content calendar, and view analytics.",
    sections: 10,
  },
  {
    title: "Analytics",
    description:
      "Set up tracking, build dashboards, create funnels, and configure goals.",
    sections: 16,
  },
  {
    title: "Automation",
    description:
      "Build workflows, configure triggers and conditions, and monitor execution.",
    sections: 18,
  },
  {
    title: "API Reference",
    description:
      "REST API endpoints, authentication, rate limits, and webhook configuration.",
    sections: 30,
  },
  {
    title: "Integrations",
    description:
      "Connect third-party tools, configure webhooks, and set up Zapier/Make.",
    sections: 8,
  },
];

export default function DocumentationPage() {
  return (
    <div className="bg-background">
      <section className="page-hero under-header site-dark site-glow">
        <BookOpen className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-page text-foreground">
          Documentation
        </h1>
        <p className="mt-4 text-lg text-foreground/60 max-w-2xl mx-auto">
          Comprehensive guides to help you set up and use every feature of
          GrowthikOS.
        </p>
      </section>
      <section className="container-enterprise pb-20">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
          {docs.map((doc) => (
            <div
              key={doc.title}
              className="rounded-xl border border-border bg-card p-6"
            >
              <Badge variant="secondary" className="mb-3">Coming soon</Badge>
              <h3 className="font-bold text-foreground">
                {doc.title}
              </h3>
              <p className="mt-2 text-sm text-foreground/60">
                {doc.description}
              </p>
              <div className="mt-3 text-xs text-foreground/40">
                {doc.sections} sections
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
