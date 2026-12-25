import type { Metadata } from "next";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Logo } from "@/components/brand/Logo";

// Links in account emails carry one-time codes, so these pages stay out of search engines.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div data-app-shell="" className="site-dark flex min-h-screen">
      {/* Left: Form */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          {/* Logo */}
          <div className="mb-10 flex items-center justify-between">
            <Link href="/">
              <Logo />
            </Link>
            <LanguageSwitcher />
          </div>
          {children}
        </div>
      </div>

      {/* Right: Brand Story (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center border-s border-border bg-card p-16">
        <div className="max-w-lg">
          <h2 className="heading-section text-foreground">
            The all-in-one marketing platform built for growing businesses
          </h2>
          <div className="mt-8 space-y-6">
            <Feature text="WhatsApp, email, CRM, SEO and ads in one place" />
            <Feature text="AI-powered content creation and smart automation" />
            <Feature text="Unified analytics across all your marketing channels" />
            <Feature text="14-day free trial. No credit card required." />
          </div>
        </div>
      </div>
    </div>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary">
        <svg
          className="h-3.5 w-3.5 text-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
      <span className="text-sm text-foreground/85">{text}</span>
    </div>
  );
}
