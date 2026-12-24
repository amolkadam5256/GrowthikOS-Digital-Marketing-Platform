import type { Metadata } from "next";
import { Sparkles, Bug, Zap, Star } from "lucide-react";

export const metadata: Metadata = {
  title: "Release Notes",
  description: "Latest product updates and improvements.",
};

const releases = [
  {
    version: "v2.8.0",
    date: "January 15, 2025",
    items: [
      {
        type: "new",
        title: "AI Content Generator",
        description:
          "Generate blog posts, ad copy, and social captions with AI.",
      },
      {
        type: "new",
        title: "WhatsApp Flow Builder v2",
        description:
          "New visual flow builder with conditional branching and delays.",
      },
      {
        type: "improvement",
        title: "CRM Dashboard",
        description: "Redesigned CRM dashboard with revenue pipeline widget.",
      },
      {
        type: "fix",
        title: "Email Bounce Handling",
        description:
          "Fixed issue where hard bounces were not updating contact status.",
      },
    ],
  },
  {
    version: "v2.7.0",
    date: "January 1, 2025",
    items: [
      {
        type: "new",
        title: "Meta Ads Module",
        description:
          "Manage Facebook and Instagram ad campaigns from GrowthikOS.",
      },
      {
        type: "improvement",
        title: "Analytics Funnels",
        description: "Added custom funnel builder with drop-off analysis.",
      },
      {
        type: "fix",
        title: "Social Media Scheduling",
        description: "Fixed timezone issue in scheduled post times.",
      },
    ],
  },
  {
    version: "v2.6.0",
    date: "December 15, 2024",
    items: [
      {
        type: "new",
        title: "Automation Module",
        description:
          "Visual workflow builder with triggers, conditions, and multi-channel actions.",
      },
      {
        type: "new",
        title: "Knowledge Base",
        description: "Internal wiki and customer-facing help center.",
      },
      {
        type: "improvement",
        title: "Search Performance",
        description: "Improved global search speed by 60%.",
      },
      {
        type: "fix",
        title: "WhatsApp Template Variables",
        description: "Fixed variable rendering in WhatsApp template previews.",
      },
    ],
  },
  {
    version: "v2.5.0",
    date: "December 1, 2024",
    items: [
      {
        type: "new",
        title: "Website Builder",
        description: "Drag-and-drop page builder with 30+ templates.",
      },
      {
        type: "improvement",
        title: "Email Deliverability",
        description: "Added built-in spam score checker before sending.",
      },
      {
        type: "improvement",
        title: "Mobile Responsiveness",
        description: "Improved mobile experience across all modules.",
      },
    ],
  },
];

function TypeIcon({ type }: { type: string }) {
  if (type === "new") return <Star className="h-4 w-4 text-primary-400" />;
  if (type === "improvement")
    return <Zap className="h-4 w-4 text-primary-400" />;
  return <Bug className="h-4 w-4 text-destructive-text" />;
}

function TypeLabel({ type }: { type: string }) {
  if (type === "new")
    return (
      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-2xs font-bold text-primary-400">
        NEW
      </span>
    );
  if (type === "improvement")
    return (
      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-2xs font-bold text-primary-400">
        IMPROVED
      </span>
    );
  return (
    <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-2xs font-bold text-destructive-text">
      FIXED
    </span>
  );
}

export default function ReleaseNotesPage() {
  return (
    <div className="bg-background">
      <section className="container-enterprise py-20 text-center">
        <Sparkles className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-page text-foreground">
          Release Notes
        </h1>
        <p className="mt-4 text-base text-muted-foreground max-w-2xl mx-auto">
          Latest updates, new features, and improvements to GrowthikOS.
        </p>
      </section>
      <section className="container-enterprise pb-20">
        <div className="max-w-3xl mx-auto space-y-8">
          {releases.map((release) => (
            <div
              key={release.version}
              className="rounded-xl border border-border bg-card p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <span className="rounded-lg bg-primary/10 px-3 py-1 text-sm font-mono font-bold text-primary-400">
                  {release.version}
                </span>
                <span className="text-sm text-foreground/50">
                  {release.date}
                </span>
              </div>
              <div className="space-y-4">
                {release.items.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      <TypeIcon type={item.type} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-bold text-foreground">
                          {item.title}
                        </h4>
                        <TypeLabel type={item.type} />
                      </div>
                      <p className="text-sm text-foreground/60">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
