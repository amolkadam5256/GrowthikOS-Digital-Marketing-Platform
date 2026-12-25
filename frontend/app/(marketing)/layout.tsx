import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { MotionProvider } from "@/components/site/motion";
import { MarketingHeader } from "@/components/marketing/layout/MarketingHeader";
import { JsonLd } from "@/components/shared/JsonLd";
import { siteGraph } from "@/lib/site";
import { MarketingFooter } from "@/components/marketing/layout/MarketingFooter";

/** "./" is the address of the page itself. */
export const metadata: Metadata = { alternates: { canonical: "./" } };

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], display: "swap" });

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`site min-h-screen ${bricolage.variable}`}>
      <MotionProvider />
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-[#0d0d0d]">Skip to content</a>
      <JsonLd data={siteGraph} />
      <MarketingHeader />
      <main id="content" className="relative">{children}</main>
      <MarketingFooter />
    </div>
  );
}
