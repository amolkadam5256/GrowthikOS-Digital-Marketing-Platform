import type { Metadata } from "next";
import { BlogList } from "./BlogList";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Marketing insights, strategies, and tips from the GrowthikOS team. Stay ahead with the latest trends in digital marketing.",
};

export default function BlogPage() {
  return (
    <div className="container-enterprise bg-background py-20">
      <div className="mb-10 text-center">
        <h1 className="heading-page text-foreground">Marketing blog</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Practical guides on SEO, ads, email and WhatsApp marketing. These are the articles we are writing now.
        </p>
      </div>
      <BlogList />
    </div>
  );
}
