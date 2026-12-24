import { SHOW_UNCONFIRMED_CLAIMS } from "@/lib/claims";
import { company } from "@/lib/company";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Newspaper,
  Download,
  Mail,
  Calendar,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Press & Media",
  description:
    "Download Growthik logos and find our media contact.",
};

const facts = [
  { label: "Company", value: company.name },
  { label: "Founded", value: company.founded },
  { label: "Founder", value: company.founder.name },
  { label: "Address", value: company.addressShort },
  { label: "Website", value: company.website.label },
];

const pressReleases = [
  {
    date: "January 15, 2025",
    title: "GrowthikOS Launches AI-Powered Marketing Assistant",
    description:
      "New AI module helps businesses create content, optimize SEO, and generate ad copy in seconds.",
    category: "Product Launch",
  },
  {
    date: "December 1, 2024",
    title: "GrowthikOS Crosses 5,000 Active Business Customers",
    description:
      "Platform reaches major milestone with businesses across India using its unified marketing suite.",
    category: "Milestone",
  },
  {
    date: "October 20, 2024",
    title: "GrowthikOS Announces Series A Funding of $5M",
    description:
      "Funding led by top-tier VCs to accelerate product development and expand to Southeast Asia.",
    category: "Funding",
  },
  {
    date: "August 5, 2024",
    title: "GrowthikOS Partners with Meta for WhatsApp Business API",
    description:
      "Official Meta partnership enables direct WhatsApp Cloud API integration for all customers.",
    category: "Partnership",
  },
  {
    date: "June 12, 2024",
    title: "GrowthikOS Launches CRM with Visual Pipeline Builder",
    description:
      "New CRM module brings drag-and-drop deal management to small and medium businesses.",
    category: "Product Launch",
  },
  {
    date: "March 1, 2024",
    title: "GrowthikOS Wins Best Marketing Platform Award at TechSpike 2024",
    description:
      "Recognized for innovation in unified marketing automation for SMBs in India.",
    category: "Award",
  },
];

const brandAssets = [
  { name: "Logo for dark backgrounds (SVG)", file: "/brand/growthik-media-wordmark-light.svg" },
  { name: "Logo for light backgrounds (SVG)", file: "/brand/growthik-media-wordmark.svg" },
  { name: "Logo with clear background (PNG)", file: "/brand/growthik-media-transparent-logo.png" },
  { name: "Brand mark (SVG)", file: "/brand/growthik-media-brand-mark.svg" },
];

export default function PressPage() {
  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="page-hero under-header site-navy site-glow">
        <Newspaper className="h-10 w-10 text-primary-400 mx-auto mb-4" />
        <h1 className="heading-page text-foreground">
          Press &amp; Media
        </h1>
        <p className="mt-4 text-lg text-foreground/60 max-w-2xl mx-auto">
          Logos and brand resources for GrowthikOS. For media questions, write to {company.email}.
        </p>
      </section>

      {/* Press Releases */}
      {SHOW_UNCONFIRMED_CLAIMS && (
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground mb-10">
          Press releases
        </h2>
        <div className="space-y-4 max-w-4xl">
          {pressReleases.map((release, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-card p-6 flex flex-col md:flex-row md:items-start gap-4"
            >
              <div className="shrink-0 md:w-40">
                <div className="flex items-center gap-2 text-sm text-foreground/50">
                  <Calendar className="h-3.5 w-3.5" />
                  {release.date}
                </div>
                <span className="mt-2 inline-block rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary-400">
                  {release.category}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-foreground text-lg">
                  {release.title}
                </h3>
                <p className="mt-1 text-sm text-foreground/60 leading-relaxed">
                  {release.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* Brand Assets */}
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground mb-10">
          Brand assets
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 max-w-2xl">
          {brandAssets.map((asset) => (
            <div
              key={asset.name}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-5"
            >
              <div>
                <h3 className="font-bold text-foreground text-sm">
                  {asset.name}
                </h3>
              </div>
              <Button asChild variant="outline" size="sm">
                <a href={asset.file} download>
                  <Download aria-hidden="true" />
                  Download
                </a>
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Company facts */}
      <section className="container-enterprise pb-20">
        <h2 className="heading-section text-foreground mb-10">Company facts</h2>
        <dl className="max-w-2xl rounded-xl border border-border bg-card p-6 text-sm">
          {facts.map((fact) => (
            <div key={fact.label} className="flex justify-between gap-6 border-b border-border py-3 last:border-0">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd className="text-end font-medium text-foreground">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Media Contact */}
      <section className="container-enterprise pb-20">
        <div className="rounded-xl border border-border bg-card p-8 text-center max-w-2xl mx-auto">
          <Mail className="h-8 w-8 text-primary-400 mx-auto mb-4" />
          <h2 className="heading-section text-foreground">
            Media inquiries
          </h2>
          <p className="mt-2 text-foreground/60">
            For press inquiries, interview requests, or additional information,
            please contact our communications team.
          </p>
          <a
            href={`mailto:${company.email}`}
            className="text-primary-400 font-medium mt-4 inline-block"
          >
            {company.email}
          </a>
        </div>
      </section>
    </div>
  );
}
