import type { MetadataRoute } from "next";
import { translatedLocales, localizePathname } from "@/i18n/config";
import { localizedAlternates } from "@/i18n/seo";
import { products } from "@/lib/products-data";
import { siteUrl } from "@/lib/site";
import { solutions } from "@/lib/solutions-data";

const PAGES = [
  "/products", "/solutions", "/ai-agents", "/integrations", "/book-demo", "/start-free-trial",
  "/pricing", "/about", "/contact", "/partners", "/careers", "/press", "/privacy", "/terms", "/resources",
  "/resources/blog", "/resources/documentation", "/resources/tutorials", "/resources/help-center",
  "/resources/academy", "/resources/roadmap", "/resources/release-notes", "/resources/community", "/resources/api-docs",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(Object.entries(localizedAlternates("/")).map(([code, path]) => [code, `${siteUrl}${path}`]));
  const paths = [
    ...PAGES, ...products.map((p) => `/products/${p.slug}`), ...solutions.map((s) => `/solutions/${s.slug}`),
  ];
  return [
    ...translatedLocales.map((locale) => ({ url: `${siteUrl}${localizePathname("/", locale)}`, priority: 1, alternates: { languages } })),
    ...paths.map((path) => ({ url: `${siteUrl}${path}`, priority: path === "/pricing" ? 0.9 : 0.6 })),
  ];
}
