import type { Metadata } from "next";
import { Map, CheckCircle, Clock, Rocket, ThumbsUp } from "lucide-react";

export const metadata: Metadata = {
  title: "Roadmap",
  description: "See what we are building next and vote on features.",
};

const roadmapItems = [
  {
    status: "shipped",
    title: "AI Content Generator",
    description: "Generate blog posts, ad copy, and social captions with AI.",
    quarter: "Q4 2024",
  },
  {
    status: "shipped",
    title: "CRM Pipeline Builder",
    description: "Visual drag-and-drop pipeline builder with custom stages.",
    quarter: "Q4 2024",
  },
  {
    status: "shipped",
    title: "Meta Ads Integration",
    description: "Manage Facebook and Instagram ad campaigns from GrowthikOS.",
    quarter: "Q4 2024",
  },
  {
    status: "in-progress",
    title: "Website Builder v2",
    description: "New drag-and-drop page builder with 50+ templates.",
    quarter: "Q1 2025",
  },
  {
    status: "in-progress",
    title: "Advanced Automation v2",
    description: "Conditional branching, delays, and multi-channel workflows.",
    quarter: "Q1 2025",
  },
  {
    status: "in-progress",
    title: "White-Label Dashboards",
    description: "Agency partners can white-label dashboards for clients.",
    quarter: "Q1 2025",
  },
  {
    status: "planned",
    title: "Mobile App (iOS + Android)",
    description: "Native mobile app for managing campaigns on the go.",
    quarter: "Q2 2025",
  },
  {
    status: "planned",
    title: "Marketplace & App Store",
    description: "Third-party integrations and plugins marketplace.",
    quarter: "Q2 2025",
  },
  {
    status: "planned",
    title: "AI Chatbot Builder v2",
    description: "Advanced chatbot with natural language understanding.",
    quarter: "Q3 2025",
  },
];

export default function RoadmapPage() {
  return (
    <div className="bg-background">
      <section className="container-enterprise py-20 text-center">
        <Map className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-page text-foreground">
          Product Roadmap
        </h1>
        <p className="mt-4 text-base text-muted-foreground max-w-2xl mx-auto">
          See what we have shipped, what we are building, and what is coming
          next.
        </p>
      </section>
      <section className="container-enterprise pb-20">
        <div className="max-w-3xl mx-auto space-y-4">
          {roadmapItems.map((item, idx) => (
            <div
              key={idx}
              className="flex gap-4 rounded-xl border border-border bg-card p-6"
            >
              <div className="shrink-0 mt-1">
                {item.status === "shipped" && (
                  <CheckCircle className="h-5 w-5 text-primary-400" />
                )}
                {item.status === "in-progress" && (
                  <Clock className="h-5 w-5 text-warning" />
                )}
                {item.status === "planned" && (
                  <Rocket className="h-5 w-5 text-primary-400" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-foreground">{item.title}</h3>
                  <span className="text-xs text-foreground/40">
                    {item.quarter}
                  </span>
                </div>
                <p className="text-sm text-foreground/60">{item.description}</p>
              </div>
              {item.status === "planned" && (
                <button className="shrink-0 flex items-center gap-1 text-xs text-foreground/40 hover:text-primary-400 transition">
                  <ThumbsUp className="h-3.5 w-3.5" /> Vote
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
