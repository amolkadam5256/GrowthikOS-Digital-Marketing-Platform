import { SHOW_UNCONFIRMED_CLAIMS } from "@/lib/claims";
import Link from "next/link";
import { CompanySection } from "./CompanySection";
import { Button } from "@/components/ui/button";
import {
  Target,
  Heart,
  Lightbulb,
  Shield,
  Users,
  Globe,
  Zap,
  Award,
  TrendingUp,
  Clock,
} from "lucide-react";

const values = [
  {
    icon: Heart,
    title: "Customer First",
    description:
      "Every feature we build, every decision we make, starts with how it serves our customers better.",
  },
  {
    icon: Lightbulb,
    title: "Innovation Always",
    description:
      "We push boundaries, embrace AI, and constantly evolve to keep you ahead of the competition.",
  },
  {
    icon: Shield,
    title: "Trust & Transparency",
    description:
      "Your data is sacred. We are transparent about our practices and never compromise on security.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description:
      "We build with our community, not just for them. Your feedback shapes our roadmap.",
  },
];

const milestones = [
  {
    year: "2023",
    title: "Founded",
    description:
      "GrowthikOS was born with a vision to simplify digital marketing.",
  },
  {
    year: "2023",
    title: "WhatsApp Module",
    description:
      "Launched our first module with WhatsApp Business API integration.",
  },
  {
    year: "2024",
    title: "Email & CRM",
    description:
      "Expanded to email marketing and CRM with pipeline management.",
  },
  {
    year: "2024",
    title: "1,000 Customers",
    description: "Crossed 1,000 active business customers across India.",
  },
  {
    year: "2025",
    title: "AI Assistant",
    description:
      "Integrated AI-powered content generation and smart suggestions.",
  },
  {
    year: "2025",
    title: "Full Platform",
    description:
      "Launched 15+ integrated modules covering all marketing channels.",
  },
];

const stats = [
  { value: "5,000+", label: "Active Businesses" },
  { value: "50M+", label: "Messages Sent" },
  { value: "99.9%", label: "Uptime SLA" },
  { value: "24/7", label: "Support" },
];

export function AboutPage() {
  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="page-hero under-header site-dark site-glow">
        <h1 className="heading-page text-foreground">
          Marketing made simple.
          <br />
          <span className="text-primary-400">Growth made possible.</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          GrowthikOS was founded with a simple mission: to give every business,
          from a small shop in Mumbai to a growing startup in Pune, access
          to the same powerful marketing tools that enterprise companies use.
        </p>
      </section>

      {/* Stats */}
      {SHOW_UNCONFIRMED_CLAIMS && (
      <section className="container-enterprise pb-16">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-card p-6 text-center"
            >
              <div className="text-xl font-bold text-primary-400">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-foreground/60">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* Mission */}
      <section className="container-enterprise pb-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary-400 mb-6">
              <Target className="h-4 w-4" />
              Our Mission
            </div>
            <h2 className="heading-section text-foreground">
              Democratize enterprise marketing tools
            </h2>
            <p className="mt-4 text-foreground/60 leading-relaxed">
              For too long, powerful marketing automation has been locked behind
              expensive enterprise contracts. Small and medium businesses
              deserve the same capabilities, wrapped in a product they can
              actually afford and understand.
            </p>
            <p className="mt-4 text-foreground/60 leading-relaxed">
              GrowthikOS brings together WhatsApp, Email, CRM, SEO, Ads, Social
              Media, Analytics, and AI into one unified platform. No more
              juggling 10 different tools. No more data silos. Just growth.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-primary/10 p-2">
                  <Zap className="h-5 w-5 text-primary-400" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Unified Platform</h3>
                  <p className="text-sm text-foreground/60 mt-1">
                    All your marketing channels in one place, working together
                    seamlessly.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-primary/10 p-2">
                  <Globe className="h-5 w-5 text-primary-400" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Built for India</h3>
                  <p className="text-sm text-foreground/60 mt-1">
                    Prices in rupees, UPI payments and a WhatsApp-first approach.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-muted p-2">
                  <Award className="h-5 w-5 text-primary-400" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Enterprise Grade</h3>
                  <p className="text-sm text-foreground/60 mt-1">
                    Role-based access, audit logs and separate workspaces for
                    every client.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center mb-12">
          Our values
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-xl border border-border bg-card p-6"
            >
              <div className="rounded-lg bg-primary/10 p-3 w-fit">
                <value.icon className="h-6 w-6 text-primary-400" />
              </div>
              <h3 className="mt-4 font-bold text-foreground">{value.title}</h3>
              <p className="mt-2 text-sm text-foreground/60 leading-relaxed">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <CompanySection />

      {/* Timeline */}
      {SHOW_UNCONFIRMED_CLAIMS && (
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center mb-12">
          Our journey
        </h2>
        <div className="max-w-3xl mx-auto space-y-0">
          {milestones.map((milestone, idx) => (
            <div key={idx} className="relative flex gap-6 pb-8">
              <div className="flex flex-col items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white text-xs font-bold shrink-0">
                  {milestone.year.slice(2)}
                </div>
                {idx < milestones.length - 1 && (
                  <div className="w-px flex-1 bg-foreground/10 mt-2" />
                )}
              </div>
              <div className="pb-4">
                <div className="text-xs font-bold text-primary-400">
                  {milestone.year}
                </div>
                <h3 className="font-bold text-foreground mt-1">
                  {milestone.title}
                </h3>
                <p className="text-sm text-foreground/60 mt-1">
                  {milestone.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* Team CTA */}
      <section className="container-enterprise pb-20">
        <div className="rounded-xl border border-border bg-card p-8 md:p-12 text-center">
          <TrendingUp className="h-8 w-8 text-primary-400 mx-auto mb-4" />
          <h2 className="heading-section text-foreground">
            Join our growing team
          </h2>
          <p className="mt-2 text-foreground/60 max-w-xl mx-auto">
            We are always looking for talented people who share our passion for
            building great products. Check out our open positions.
          </p>
          <Link href="/careers" className="inline-block mt-6">
            <Button className="bg-primary hover:bg-primary-600 text-white">
              View Open Positions
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
