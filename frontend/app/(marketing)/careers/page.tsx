import { SHOW_UNCONFIRMED_CLAIMS } from "@/lib/claims";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  MapPin,
  Clock,
  Heart,
  GraduationCap,
  Rocket,
  Coffee,
  Laptop,
  Globe,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Join the GrowthikOS team and help build the future of marketing automation. Remote-friendly roles across engineering, design, and business.",
};

const perks = [
  {
    icon: Heart,
    title: "Health Insurance",
    description:
      "Comprehensive health, dental, and vision coverage for you and family.",
  },
  {
    icon: GraduationCap,
    title: "Learning Budget",
    description: "₹50,000 annual budget for courses, conferences, and books.",
  },
  {
    icon: Rocket,
    title: "ESOPs",
    description: "Employee stock options so you share in the company success.",
  },
  {
    icon: Coffee,
    title: "Flexible Hours",
    description:
      "Work when you are most productive. We care about output, not hours.",
  },
  {
    icon: Laptop,
    title: "Equipment",
    description: "Latest MacBook or equivalent plus whatever tools you need.",
  },
  {
    icon: Globe,
    title: "Remote Friendly",
    description:
      "Work from anywhere in India. Office in Pune if you prefer.",
  },
];

const openings = [
  {
    title: "Senior Full Stack Engineer",
    department: "Engineering",
    location: "Pune / Remote",
    type: "Full-time",
  },
  {
    title: "Product Designer",
    department: "Design",
    location: "Remote",
    type: "Full-time",
  },
  {
    title: "DevOps Engineer",
    department: "Engineering",
    location: "Pune",
    type: "Full-time",
  },
  {
    title: "Customer Success Manager",
    department: "Business",
    location: "Pune",
    type: "Full-time",
  },
  {
    title: "Content Marketing Lead",
    department: "Marketing",
    location: "Remote",
    type: "Full-time",
  },
  {
    title: "AI/ML Engineer",
    department: "Engineering",
    location: "Pune / Remote",
    type: "Full-time",
  },
  {
    title: "Sales Development Representative",
    department: "Sales",
    location: "Pune",
    type: "Full-time",
  },
  {
    title: "Technical Writer",
    department: "Product",
    location: "Remote",
    type: "Part-time",
  },
];

export default function CareersPage() {
  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="page-hero under-header site-navy site-glow">
        <h1 className="heading-page text-foreground">
          Build the future of marketing
        </h1>
        <p className="mt-4 text-lg text-foreground/60 max-w-2xl mx-auto">
          Join a team of passionate builders creating tools that help
          businesses grow. We move fast, think big, and ship daily.
        </p>
        {SHOW_UNCONFIRMED_CLAIMS && (
          <div className="mt-6 inline-flex items-center gap-2 text-sm text-foreground/50">
          <Briefcase className="h-4 w-4" />
          {openings.length} open positions
        </div>
        )}
      </section>

      {/* Perks */}
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center mb-12">
          Why join GrowthikOS?
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {perks.map((perk) => (
            <div
              key={perk.title}
              className="rounded-xl border border-border bg-card p-6"
            >
              <div className="rounded-lg bg-primary/10 p-3 w-fit">
                <perk.icon className="h-5 w-5 text-primary-400" />
              </div>
              <h3 className="mt-4 font-bold text-foreground">{perk.title}</h3>
              <p className="mt-2 text-sm text-foreground/60">
                {perk.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Open Positions */}
      {SHOW_UNCONFIRMED_CLAIMS && (
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center mb-12">
          Open positions
        </h2>
        <div className="max-w-4xl mx-auto space-y-3">
          {openings.map((job) => (
            <div
              key={job.title}
              className="flex flex-col md:flex-row md:items-center justify-between rounded-xl border border-border bg-card p-6 gap-4 transition hover:border-primary/30"
            >
              <div>
                <h3 className="font-bold text-foreground">{job.title}</h3>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-foreground/50">
                  <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary-400">
                    {job.department}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {job.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {job.type}
                  </span>
                </div>
              </div>
              <Link href="/contact">
                <Button
                  variant="outline"
                  className="border-border text-foreground hover:bg-foreground/5 shrink-0"
                >
                  Apply
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* CTA */}
      <section className="container-enterprise pb-20">
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <h2 className="heading-section text-foreground">
            Want to work with us?
          </h2>
          <p className="mt-2 text-foreground/60 max-w-xl mx-auto">
            We are always looking for talented people. Send us your resume and
            tell us how you can contribute.
          </p>
          <Link href="/contact" className="inline-block mt-6">
            <Button className="bg-primary hover:bg-primary-600 text-white">
              Send Open Application
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
