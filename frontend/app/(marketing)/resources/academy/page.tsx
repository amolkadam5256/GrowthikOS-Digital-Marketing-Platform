import type { Metadata } from "next";
import { whatsappLink } from "@/lib/company";
import { Button } from "@/components/ui/button";
import { GraduationCap, Award, Clock, CheckCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Academy",
  description: "Structured learning paths with certifications for GrowthikOS.",
};

const paths = [
  {
    title: "Marketing Fundamentals",
    level: "Beginner",
    modules: 8,
    duration: "4 hours",
    description:
      "Learn core marketing concepts and how to apply them with GrowthikOS.",
  },
  {
    title: "WhatsApp Mastery",
    level: "Intermediate",
    modules: 12,
    duration: "6 hours",
    description:
      "Master WhatsApp Business API, chatbot flows, broadcasts, and analytics.",
  },
  {
    title: "Email Marketing Pro",
    level: "Intermediate",
    modules: 10,
    duration: "5 hours",
    description:
      "Build effective email campaigns, automations, and deliverability management.",
  },
  {
    title: "CRM & Sales Pipeline",
    level: "Advanced",
    modules: 10,
    duration: "5 hours",
    description:
      "Set up CRM pipelines, lead scoring, deal management, and sales automation.",
  },
  {
    title: "Marketing Automation",
    level: "Advanced",
    modules: 14,
    duration: "7 hours",
    description:
      "Build complex multi-channel workflows with triggers and conditions.",
  },
  {
    title: "Analytics & Reporting",
    level: "Intermediate",
    modules: 8,
    duration: "4 hours",
    description:
      "Master dashboards, funnels, attribution, and custom report building.",
  },
];

export default function AcademyPage() {
  return (
    <div className="bg-background">
      <section className="container-enterprise py-20 text-center">
        <GraduationCap className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-page text-foreground">
          GrowthikOS Academy
        </h1>
        <p className="mt-4 text-lg text-foreground/60 max-w-2xl mx-auto">
          Structured learning paths from beginner to advanced. Earn
          certifications and level up your marketing skills.
        </p>
      </section>
      <section className="container-enterprise pb-20">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
          {paths.map((p) => (
            <div
              key={p.title}
              className="rounded-xl border border-border bg-card p-6"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary-400">
                  {p.level}
                </span>
                <span className="flex items-center gap-1 text-xs text-foreground/40">
                  <Clock className="h-3 w-3" /> {p.duration}
                </span>
              </div>
              <h3 className="font-bold text-foreground">{p.title}</h3>
              <p className="mt-2 text-sm text-foreground/60">{p.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-foreground/40">
                  {p.modules} modules
                </span>
                <Award className="h-4 w-4 text-warning" />
              </div>
              <Button asChild variant="outline" className="mt-4 w-full">
                <a href={whatsappLink(`Hi, please tell me when the "${p.title}" course opens.`)} target="_blank" rel="noopener noreferrer">
                  Tell me when it opens
                </a>
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
