import { company } from "./company";
import { plans } from "./pricing";

/** Public address of the product. Set NEXT_PUBLIC_APP_URL to change it. */
export const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://os.growthikmedia.com").replace(/\/$/, "");

const agency = "https://www.growthikmedia.com";

/** Facts about the company and the product that search and answer engines read (schema.org). */
export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${agency}/#organization`,
      name: company.name,
      url: agency,
      logo: `${siteUrl}/brand/growthik-media-transparent-logo.png`,
      email: company.email,
      telephone: company.phone.label,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Akshay Palace CHS, Warje Malwadi Road, Warje",
        addressLocality: "Pune",
        addressRegion: "Maharashtra",
        postalCode: "411058",
        addressCountry: "IN",
      },
      sameAs: company.social.map((profile) => profile.href),
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: company.product, publisher: { "@id": `${agency}/#organization` } },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/#software`,
      name: company.product,
      url: siteUrl,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description: "Marketing workspace for teams: contacts, campaigns, reports, roles and billing in one place.",
      publisher: { "@id": `${agency}/#organization` },
      offers: plans.filter((plan) => plan.monthlyPrice >= 0).map((plan) => ({
        "@type": "Offer", name: plan.name, price: plan.monthlyPrice, priceCurrency: "INR", url: `${siteUrl}/pricing`,
      })),
    },
  ],
};

export function faqGraph(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
