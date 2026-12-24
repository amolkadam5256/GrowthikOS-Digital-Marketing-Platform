import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { SocialLinks } from "@/components/marketing/SocialLinks";
import { company } from "@/lib/company";
import { Globe, Mail, MapPin, Phone } from "lucide-react";

const productLinks = [
  { label: "WhatsApp", href: "/products/whatsapp" },
  { label: "Email Marketing", href: "/products/email" },
  { label: "CRM", href: "/products/crm" },
  { label: "SEO Platform", href: "/products/seo" },
  { label: "Google Ads", href: "/products/google-ads" },
  { label: "Meta Ads", href: "/products/meta-ads" },
  { label: "Social Media", href: "/products/social-media" },
  { label: "Analytics", href: "/products/analytics" },
  { label: "AI Assistant", href: "/products/ai-assistant" },
  { label: "Automation", href: "/products/automation" },
  { label: "Website Builder", href: "/products/website-builder" },
];

const solutionLinks = [
  { label: "Small Business", href: "/solutions/small-business" },
  { label: "Agency", href: "/solutions/agency" },
  { label: "E-commerce", href: "/solutions/ecommerce" },
  { label: "Healthcare", href: "/solutions/healthcare" },
  { label: "Education", href: "/solutions/education" },
  { label: "Real Estate", href: "/solutions/real-estate" },
  { label: "Manufacturing", href: "/solutions/manufacturing" },
  { label: "Restaurant", href: "/solutions/restaurant" },
  { label: "Enterprise", href: "/solutions/enterprise" },
];

const resourceLinks = [
  { label: "Blog", href: "/resources/blog" },
  { label: "Documentation", href: "/resources/documentation" },
  { label: "Tutorials", href: "/resources/tutorials" },
  { label: "Help Center", href: "/resources/help-center" },
  { label: "API Docs", href: "/resources/api-docs" },
  { label: "Roadmap", href: "/resources/roadmap" },
  { label: "Release Notes", href: "/resources/release-notes" },
  { label: "Community", href: "/resources/community" },
];

const companyLinks = [
  { label: "About", href: "/about" },
  { label: "Careers", href: "/careers" },
  { label: "Partners", href: "/partners" },
  { label: "Contact", href: "/contact" },
  { label: "Press", href: "/press" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-card text-foreground">
      <div className="border-b border-border">
        <div className="container-enterprise py-16 text-center sm:py-20">
          <h2 className="heading-section text-foreground mx-auto max-w-3xl">
            Ready to scale your marketing?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            Automate campaigns, track performance and grow revenue across every
            channel from one connected workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/signup">Start free trial</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">Book a demo</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="container-enterprise py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="inline-block">
              <Logo />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
              GrowthikOS is the marketing platform from Growthik Media, built in Pune
              for businesses and agencies.
            </p>
            <div className="mt-6 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary-400" />
                <a href={company.mapsUrl} target="_blank" rel="noopener noreferrer" className="transition hover:text-foreground">
                  {company.addressShort}
                </a>
              </div>
              {[company.phone, company.phoneAlt].map((phone) => (
                <div key={phone.href} className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-primary-400" />
                  <a href={phone.href} className="transition hover:text-foreground"><bdi dir="ltr">{phone.label}</bdi></a>
                </div>
              ))}
              {[company.email, company.emailAlt].map((email) => (
                <div key={email} className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary-400" />
                  <a href={`mailto:${email}`} className="transition hover:text-foreground">{email}</a>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-primary-400" />
                <a href={company.website.href} target="_blank" rel="noopener noreferrer" className="transition hover:text-foreground">
                  {company.website.label}
                </a>
              </div>
              <SocialLinks links={company.social} className="pt-2" />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Products
            </h3>
            <ul className="mt-4 space-y-2.5">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Solutions
            </h3>
            <ul className="mt-4 space-y-2.5">
              {solutionLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5">
              {resourceLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-enterprise flex flex-wrap items-center justify-between gap-4 py-6">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Growthik Media. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-xs text-muted-foreground transition hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="text-xs text-muted-foreground transition hover:text-foreground">
              Terms
            </Link>
            <Link href="/resources/api-docs" className="text-xs text-muted-foreground transition hover:text-foreground">
              API
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
