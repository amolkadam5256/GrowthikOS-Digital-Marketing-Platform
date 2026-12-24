import type { Metadata } from "next";
import { AboutPage } from "./AboutPage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about GrowthikOS mission to democratize enterprise-grade marketing tools for businesses of all sizes in India and beyond.",
};

export default function Page() {
  return <AboutPage />;
}
