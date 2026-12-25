import { SHOW_UNCONFIRMED_CLAIMS } from "@/lib/claims";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Handshake,
  Users,
  TrendingUp,
  Award,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Partner with GrowthikOS as a reseller, agency, or technology partner. Grow your business while helping your clients succeed.",
};

const partnerTypes = [
  {
    icon: Users,
    title: "Agency Partner",
    description:
      "Manage multiple client accounts with white-label dashboards, dedicated support, and volume discounts.",
    benefits: [
      "White-label client portals",
      "Dedicated partner manager",
      "Volume-based pricing",
      "Co-marketing support",
    ],
  },
  {
    icon: Handshake,
    title: "Reseller Partner",
    description:
      "Resell GrowthikOS to your customers with margin protection and sales enablement tools.",
    benefits: [
      "A margin we agree on together",
      "Sales training & collateral",
      "Lead sharing program",
      "Joint sales calls",
    ],
  },
  {
    icon: Award,
    title: "Technology Partner",
    description:
      "Integrate your product with GrowthikOS via our API and reach our combined customer base.",
    benefits: [
      "API integration support",
      "Marketplace listing",
      "Joint go-to-market",
      "Technical documentation",
    ],
  },
];

const stats = [
  { value: "200+", label: "Active Partners" },
  { value: "5,000+", label: "Clients Served" },
  { value: "₹2Cr+", label: "Partner Revenue" },
  { value: "95%", label: "Partner Retention" },
];

export default function PartnersPage() {
  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="page-hero under-header site-dark site-glow">
        <h1 className="heading-page text-foreground">
          Grow together.
          <br />
          <span className="text-primary-400">Win together.</span>
        </h1>
        <p className="mt-4 text-base text-muted-foreground max-w-2xl mx-auto">
          Join the GrowthikOS partner ecosystem and deliver best-in-class
          marketing solutions to your clients while growing your own revenue.
        </p>
        <Link href="/contact" className="inline-block mt-8">
          <Button className="bg-primary hover:bg-primary-600 text-white">
            Become a Partner <ArrowRight className="ms-2 h-4 w-4" />
          </Button>
        </Link>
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

      {/* Partner Types */}
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground text-center mb-12">
          Partnership programs
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {partnerTypes.map((type) => (
            <div
              key={type.title}
              className="rounded-xl border border-border bg-card p-8"
            >
              <div className="rounded-lg bg-primary/10 p-3 w-fit">
                <type.icon className="h-6 w-6 text-primary-400" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-foreground">
                {type.title}
              </h3>
              <p className="mt-2 text-sm text-foreground/60">
                {type.description}
              </p>
              <ul className="mt-6 space-y-2">
                {type.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-primary-400 shrink-0" />
                    <span className="text-foreground">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-enterprise pb-20">
        <div className="rounded-xl border border-border bg-card p-8 md:p-12 text-center">
          <TrendingUp className="h-8 w-8 text-primary-400 mx-auto mb-4" />
          <h2 className="heading-section text-foreground">
            Ready to partner?
          </h2>
          <p className="mt-2 text-foreground/60 max-w-xl mx-auto">
            Our partnerships team will walk you through the program and help you
            get started within 48 hours.
          </p>
          <Link href="/contact" className="inline-block mt-6">
            <Button className="bg-primary hover:bg-primary-600 text-white">
              Apply Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
