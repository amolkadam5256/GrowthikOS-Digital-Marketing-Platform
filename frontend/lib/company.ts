const agencyUrl = "https://www.growthikmedia.com";

/** One place for the real business details, taken from growthikmedia.com. Every page reads from here. */
export const company = {
  name: "Growthik Media",
  product: "GrowthikOS",
  website: { label: "www.growthikmedia.com", href: agencyUrl },
  founded: "2020",
  phone: { label: "+91 80557 54054", href: "tel:+918055754054" },
  phoneAlt: { label: "+91 77092 66280", href: "tel:+917709266280" },
  whatsappNumber: "918055754054",
  email: "growthikmedia@gmail.com",
  emailAlt: "amolkadam1274@gmail.com",
  addressLines: [
    "Akshay Palace CHS",
    "Warje Malwadi Road, Warje",
    "Pune, Maharashtra 411058",
    "India",
  ],
  addressShort: "Akshay Palace CHS, Warje, Pune 411058",
  geo: { latitude: 18.480683, longitude: 73.804763 },
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Akshay+Palace+CHS+Warje+Malwadi+Road+Pune+411058",
  googleReviewsUrl: "https://share.google/0OoJEAVJyM0LuBFcT",
  social: [
    { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/growthikmedia" },
    { label: "Facebook", icon: "facebook", href: "https://www.facebook.com/growthikmedia" },
    { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/company/growthikmedia" },
    { label: "YouTube", icon: "youtube", href: "https://www.youtube.com/@growthikmedia" },
    { label: "X (Twitter)", icon: "x", href: "https://x.com/growthikmedia" },
  ],
  founder: {
    name: "Amol Kadam",
    role: "Founder & Digital Marketing Strategist",
    social: [
      { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/amolkadam77/" },
      { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/adflux_77/" },
      { label: "Facebook", icon: "facebook", href: "https://www.facebook.com/profile.php?id=61595067885489" },
    ],
  },
  services: [
    { label: "SEO", description: "Technical, local and content SEO that builds organic demand over time.", href: `${agencyUrl}/services/seo/` },
    { label: "Google Ads", description: "High-intent search campaigns measured on leads and cost per result.", href: `${agencyUrl}/services/ppc-google-ads/` },
    { label: "Meta Ads", description: "Facebook and Instagram campaigns for reach, remarketing and conversions.", href: `${agencyUrl}/services/meta-ads/` },
    { label: "Website development", description: "Next.js, React and WordPress sites built to load fast and convert.", href: `${agencyUrl}/services/website-development/` },
    { label: "Social media marketing", description: "Content, reels and campaigns for the channels your customers use.", href: `${agencyUrl}/services/social-media-marketing/` },
    { label: "Branding and design", description: "Names, logos, brochures and a brand identity that stays consistent.", href: `${agencyUrl}/services/branding-design/` },
  ],
  work: [
    { client: "Reet Foods", description: "Corporate gifting website with a quotation flow and WhatsApp enquiries.", href: `${agencyUrl}/portfolio/reet-foods-corporate-gifting-website/` },
    { client: "House of Bunkar", description: "Social media management, reels production and Meta Ads.", href: `${agencyUrl}/portfolio/house-of-bunkar-digital-marketing-case-study/` },
  ],
  hours: [
    { days: "Monday - Friday", time: "10 AM - 7 PM" },
    { days: "Saturday", time: "10 AM - 4 PM" },
    { days: "Sunday", time: null },
  ],
} as const;

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${company.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
