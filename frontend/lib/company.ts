/** One place for the real business details. Every page reads from here. */
export const company = {
  name: "Growthik Media",
  product: "GrowthikOS",
  phone: { label: "+91 80557 54054", href: "tel:+918055754054" },
  phoneAlt: { label: "+91 77092 66280", href: "tel:+917709266280" },
  whatsappNumber: "918055754054",
  email: "info@growthikmedia.com",
  supportEmail: "support@growthikmedia.com",
  salesEmail: "sales@growthikmedia.com",
  addressLines: [
    "Akshay Palace CHS",
    "Warje Malwadi Road, Warje",
    "Pune, Maharashtra 411058",
    "India",
  ],
  addressShort: "Akshay Palace CHS, Warje, Pune 411058",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Akshay+Palace+CHS+Warje+Malwadi+Road+Pune+411058",
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/growthikmedia" },
    { label: "Instagram", href: "https://www.instagram.com/growthikmedia" },
    { label: "Facebook", href: "https://www.facebook.com/growthikmedia" },
    { label: "YouTube", href: "https://www.youtube.com/@growthikmedia" },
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
