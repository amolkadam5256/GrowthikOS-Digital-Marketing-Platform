import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { GhostCta, PrimaryCta } from "@/components/site/kit";
import { Drift } from "@/components/site/motion";
import { SocialLinks } from "@/components/marketing/SocialLinks";
import { company } from "@/lib/company";
import { products } from "@/lib/products-data";
import { solutions } from "@/lib/solutions-data";
import { Globe, Mail, MapPin, Phone } from "lucide-react";

const productLinks = products.map((p) => ({ label: p.name, href: `/products/${p.slug}` }));
const solutionLinks = solutions.map((s) => ({ label: s.name, href: `/solutions/${s.slug}` }));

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
    <footer>
      <section className="site-blue overflow-hidden">
        <div className="container-enterprise py-20 sm:py-28">
          <h2 className="poster max-w-[12ch] text-[clamp(2.75rem,8vw,7.5rem)]">Ready to scale your marketing?</h2>
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <p className="max-w-xl text-lg leading-8 text-muted-foreground">
              Automate campaigns, track performance and grow revenue across every
              channel from one connected workspace.
            </p>
            <div className="flex flex-wrap gap-3">
              <PrimaryCta href="/start-free-trial">Start free trial</PrimaryCta>
              <GhostCta href="/book-demo">Book a demo</GhostCta>
            </div>
          </div>
        </div>
      </section>

      <div className="site-navy overflow-hidden">
      <div className="container-enterprise py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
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
            <h3 className="font-sans! text-sm font-semibold tracking-normal text-foreground">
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
            <h3 className="font-sans! text-sm font-semibold tracking-normal text-foreground">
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
            <h3 className="font-sans! text-sm font-semibold tracking-normal text-foreground">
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
            <h3 className="font-sans! text-sm font-semibold tracking-normal text-foreground">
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

      <div aria-hidden="true" translate="no" className="pointer-events-none -mb-[2vw] overflow-hidden text-center leading-none">
        <Drift axis="x" by={40}><span className="poster whitespace-nowrap text-[16.5vw] text-white/5">GrowthikOS</span></Drift>
      </div>
      <div className="border-t border-border">
        <div className="container-enterprise flex flex-wrap items-center justify-between gap-4 py-6">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Growthik Media. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-sm text-muted-foreground transition hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="text-sm text-muted-foreground transition hover:text-foreground">
              Terms
            </Link>
            <Link href="/resources/api-docs" className="text-sm text-muted-foreground transition hover:text-foreground">
              API
            </Link>
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
}
