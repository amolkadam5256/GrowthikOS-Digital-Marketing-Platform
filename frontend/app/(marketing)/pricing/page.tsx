import type { Metadata } from "next";
import { PricingPage } from "./PricingPage";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Choose the right plan for your business. From free starter plans to enterprise solutions, GrowthikOS scales with your marketing needs.",
};

export default function Page() {
  return <PricingPage />;
}
