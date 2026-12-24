import type { Metadata } from "next";
import { Industries } from "@/components/site/Industries";
import { Band, GhostCta, PrimaryCta } from "@/components/site/kit";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "Solutions", description: "GrowthikOS for small businesses, agencies, e-commerce, healthcare, education, real estate and five more industries." };

export default function SolutionsPage() {
  return (
    <>
      <PageHero title="Set up for your industry" copy="Start with the campaigns, pages and reports your kind of business needs." actions={<><PrimaryCta href="/start-free-trial">Start free trial</PrimaryCta><GhostCta href="/book-demo">Book a demo</GhostCta></>} />
      <Band><h2 className="sr-only">Industries</h2><Industries /></Band>
    </>
  );
}
