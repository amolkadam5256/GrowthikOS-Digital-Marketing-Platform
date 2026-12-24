import { MarketingHeader } from "@/components/marketing/layout/MarketingHeader";
import { JsonLd } from "@/components/shared/JsonLd";
import { siteGraph } from "@/lib/site";
import { MarketingFooter } from "@/components/marketing/layout/MarketingFooter";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-transparent text-foreground">
      <JsonLd data={siteGraph} />
      <MarketingHeader />
      <main className="relative">{children}</main>
      <MarketingFooter />
    </div>
  );
}
