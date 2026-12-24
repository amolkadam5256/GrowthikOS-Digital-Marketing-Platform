import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Only the public pages are for search engines; everything behind the login stays out.
const PRIVATE = ["/api/", "/home", "/dashboard", "/settings", "/billing", "/onboarding", "/verify-email", "/reset-password", "/accept-invite"];

export default function robots(): MetadataRoute.Robots {
  if (process.env.NEXT_PUBLIC_ENVIRONMENT === "development") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    // The same rules welcome search engines and AI assistants (ChatGPT, Claude, Perplexity, Gemini).
    rules: { userAgent: "*", allow: "/", disallow: PRIVATE },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
