import type { Metadata } from "next";
import { GhostCta, PrimaryCta } from "@/components/site/kit";
import { PageHero } from "@/components/site/PageHero";
import { ProductPoster, ProductWall } from "@/components/site/Products";

export const metadata: Metadata = { title: "Products", description: "Fifteen products in one marketing platform: WhatsApp, email, CRM, SEO, ads, analytics, AI, automation, websites and more." };

export default function ProductsPage() {
  return (
    <>
      <PageHero title="Fifteen products, one login" copy="Contacts, reports and permissions are shared, so nothing has to be copied from one tool to the next." actions={<><PrimaryCta href="/start-free-trial">Start free trial</PrimaryCta><GhostCta href="/pricing">See the prices</GhostCta></>} />
      <ProductWall />
      <ProductPoster />
    </>
  );
}
