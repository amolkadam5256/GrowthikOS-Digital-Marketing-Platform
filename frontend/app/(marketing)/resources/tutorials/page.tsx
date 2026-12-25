import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";
import { Code, Play, Clock, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Tutorials",
  description: "Step-by-step video and written tutorials for GrowthikOS.",
};

const tutorials = [
  {
    title: "Getting Started with GrowthikOS",
    description:
      "A complete walkthrough of setting up your workspace and first module.",
    duration: "15 min",
    level: "Beginner",
    type: "Video",
  },
  {
    title: "Setting Up WhatsApp Business API",
    description:
      "Connect your WhatsApp number and send your first broadcast message.",
    duration: "20 min",
    level: "Beginner",
    type: "Video",
  },
  {
    title: "Building Your First Email Campaign",
    description:
      "Create, design, and send your first email campaign from scratch.",
    duration: "18 min",
    level: "Beginner",
    type: "Written",
  },
  {
    title: "CRM Pipeline Setup",
    description:
      "Configure custom pipeline stages and automate deal progression.",
    duration: "25 min",
    level: "Intermediate",
    type: "Video",
  },
  {
    title: "Creating Automation Workflows",
    description:
      "Build a multi-channel workflow that sends WhatsApp, Email, and updates CRM.",
    duration: "30 min",
    level: "Advanced",
    type: "Video",
  },
  {
    title: "SEO Site Audit & Fixes",
    description:
      "Run a site audit, identify issues, and implement fixes step by step.",
    duration: "22 min",
    level: "Intermediate",
    type: "Written",
  },
  {
    title: "Social Media Content Calendar",
    description:
      "Plan and schedule a month of social media content in 30 minutes.",
    duration: "12 min",
    level: "Beginner",
    type: "Video",
  },
  {
    title: "AI Content Generation",
    description:
      "Use the AI Assistant to generate blog posts, ad copy, and social captions.",
    duration: "10 min",
    level: "Intermediate",
    type: "Written",
  },
];

export default function TutorialsPage() {
  return (
    <div className="bg-background">
      <section className="page-hero under-header site-dark site-glow">
        <Code className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-page text-foreground">
          Tutorials
        </h1>
        <p className="mt-4 text-lg text-foreground/60 max-w-2xl mx-auto">
          Step-by-step tutorials to help you master every feature of GrowthikOS.
        </p>
      </section>
      <section className="container-enterprise pb-20">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 max-w-4xl mx-auto">
          {tutorials.map((t) => (
            <div
              key={t.title}
              className="rounded-xl border border-border bg-card p-6"
            >
              <Badge variant="secondary" className="mb-3">Coming soon</Badge>
              <div className="flex items-center gap-2 mb-3">
                {t.type === "Video" && (
                  <Play className="h-4 w-4 text-primary-400" />
                )}
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary-400">
                  {t.level}
                </span>
                <span className="flex items-center gap-1 text-xs text-foreground/40">
                  <Clock className="h-3 w-3" /> {t.duration}
                </span>
              </div>
              <h3 className="font-bold text-foreground">
                {t.title}
              </h3>
              <p className="mt-2 text-sm text-foreground/60">{t.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
