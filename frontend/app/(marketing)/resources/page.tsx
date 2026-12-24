import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Newspaper,
  Code,
  HelpCircle,
  GraduationCap,
  FileText,
  Map,
  Users,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Explore our blog, documentation, tutorials, help center, and community. Everything you need to master digital marketing with GrowthikOS.",
};

const categories = [
  {
    icon: Newspaper,
    title: "Blog",
    description:
      "Marketing insights, industry trends, tips, and strategies from our team of experts.",
    href: "/resources/blog",
  },
  {
    icon: BookOpen,
    title: "Documentation",
    description:
      "Comprehensive guides on setting up and using every GrowthikOS feature and module.",
    href: "/resources/documentation",
  },
  {
    icon: Code,
    title: "Tutorials",
    description:
      "Step-by-step tutorials with video walkthroughs to help you master the platform.",
    href: "/resources/tutorials",
  },
  {
    icon: HelpCircle,
    title: "Help Center",
    description:
      "Searchable FAQ and support articles to quickly find answers to common questions.",
    href: "/resources/help-center",
  },
  {
    icon: GraduationCap,
    title: "Academy",
    description:
      "Structured learning paths from beginner to advanced. Earn certifications along the way.",
    href: "/resources/academy",
  },
  {
    icon: Code,
    title: "API Docs",
    description:
      "Developer documentation for integrating with the GrowthikOS API and webhooks.",
    href: "/resources/api-docs",
  },
  {
    icon: Map,
    title: "Roadmap",
    description:
      "See what we are building next and vote on features you want to see prioritized.",
    href: "/resources/roadmap",
  },
  {
    icon: Users,
    title: "Community",
    description:
      "Connect with other GrowthikOS users, share strategies, and get help from the community.",
    href: "/resources/community",
  },
  {
    icon: Sparkles,
    title: "Release Notes",
    description:
      "Latest product updates, new features, bug fixes, and platform improvements.",
    href: "/resources/release-notes",
  },
];

export default function ResourcesPage() {
  return (
    <div className="bg-background">
      <section className="container-enterprise py-20 text-center">
        <h1 className="heading-page text-foreground">
          Resources &amp; Learning
        </h1>
        <p className="mt-4 text-lg text-foreground/60 max-w-2xl mx-auto">
          Everything you need to master digital marketing. From beginner guides
          to advanced strategies, we have got you covered.
        </p>
      </section>

      <section className="container-enterprise pb-20">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group rounded-xl border border-border bg-card p-8 transition hover:border-primary/30 hover:shadow-lg"
            >
              <div className="rounded-lg bg-primary/10 p-3 w-fit group-hover:bg-primary-600 transition">
                <cat.icon className="h-6 w-6 text-primary-400 group-hover:text-foreground transition" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-foreground">
                {cat.title}
              </h3>
              <p className="mt-2 text-sm text-foreground/60 leading-relaxed">
                {cat.description}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-bold text-primary-400">Open</span>
                <ArrowRight className="h-4 w-4 text-foreground/30 group-hover:text-primary-400 transition" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
