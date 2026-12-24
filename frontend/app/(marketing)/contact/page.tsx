import type { Metadata } from "next";
import { ContactPage } from "./ContactPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the GrowthikOS team. We are here to help with sales inquiries, support, partnerships, and more.",
};

export default function Page() {
  return <ContactPage />;
}
