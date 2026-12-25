import type { Metadata } from "next";
import { BlogList } from "./BlogList";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Marketing insights, strategies, and tips from the GrowthikOS team. Stay ahead with the latest trends in digital marketing.",
};

export default function BlogPage() {
  return (
    <div>
      <section className="page-hero under-header site-dark site-glow">
        <h1 className="heading-page text-foreground">Marketing blog</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Practical guides on SEO, ads, email and WhatsApp marketing. These are the articles we are writing now.
        </p>
      </section>
      <div className="container-enterprise py-16"><BlogList /></div>
    </div>
  );
}
