import type { Metadata } from "next";
import { IntegrationGrid } from "@/components/site/Integrations";
import { Band, GhostCta, Head, PrimaryCta } from "@/components/site/kit";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "Integrations", description: "Google, Meta, Shopify, WordPress, Razorpay, Slack, Zapier and more: see which connections are being built and which are planned." };

export default function IntegrationsPage() {
  return (
    <>
      <PageHero title="Works with the tools you already use" copy="Eighteen connections, with an honest note on how far each one is." actions={<><PrimaryCta href="/contact">Ask for an integration</PrimaryCta><GhostCta href="/resources/roadmap">See the roadmap</GhostCta></>} />
      <Band><Head title="All integrations" copy="None of these is live yet. Being built means the code exists and still needs a real account and a test." /><IntegrationGrid detailed /></Band>
      <Band tone="mist"><Head title="Your accounts stay yours" copy="You connect an account on the provider's own page. We never ask for your password, and you can disconnect at any time." /></Band>
    </>
  );
}
