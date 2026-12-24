import {
  siClaude, siDiscord, siGoogle, siGooglegemini, siHubspot, siMake, siMeta, siN8n, siRazorpay, siShopify, siStripe, siWoocommerce, siWordpress, siZapier,
} from "simple-icons";

/**
 * building: code exists but is not in use yet. planned: nothing exists yet.
 * Only write "ready" after the connection was tested with a real account.
 */
export type IntegrationStatus = "ready" | "building" | "planned";
export type Integration = { name: string; path?: string; mark?: string; color: string; use: string; status: IntegrationStatus };

const from = (icon: { path: string; hex: string }) => ({ path: icon.path, color: `#${icon.hex}` });

/** Icons come from Simple Icons. Companies that left that library get their initials instead. */
export const integrations: Integration[] = [
  { name: "Google", ...from(siGoogle), use: "Sign-in, Google Ads, GA4 and Search Console", status: "building" },
  { name: "Meta", ...from(siMeta), use: "Facebook and Instagram ads, WhatsApp Cloud API", status: "building" },
  { name: "Microsoft", path: "M0 0h11.4v11.4H0zM12.6 0H24v11.4H12.6zM0 12.6h11.4V24H0zM12.6 12.6H24V24H12.6z", color: "#0078D4", use: "Sign-in with a work account", status: "building" },
  { name: "LinkedIn", mark: "in", color: "#0A66C2", use: "Posts and lead forms", status: "planned" },
  { name: "OpenAI", mark: "AI", color: "#0a1033", use: "Language models for the assistant", status: "planned" },
  { name: "Claude", ...from(siClaude), use: "Language models for the assistant", status: "planned" },
  { name: "Gemini", ...from(siGooglegemini), use: "Language models for the assistant", status: "planned" },
  { name: "Stripe", ...from(siStripe), use: "International card payments", status: "planned" },
  { name: "Razorpay", ...from(siRazorpay), use: "UPI and card payments in India", status: "building" },
  { name: "Shopify", ...from(siShopify), use: "Orders, products and customers", status: "planned" },
  { name: "WooCommerce", ...from(siWoocommerce), use: "Orders, products and customers", status: "planned" },
  { name: "WordPress", ...from(siWordpress), use: "Forms, pages and blog posts", status: "planned" },
  { name: "Slack", mark: "#", color: "#4A154B", use: "Alerts for the team", status: "planned" },
  { name: "Discord", ...from(siDiscord), use: "Alerts for the team", status: "planned" },
  { name: "Zapier", ...from(siZapier), use: "Links to other apps", status: "planned" },
  { name: "Make", ...from(siMake), use: "Links to other apps", status: "planned" },
  { name: "n8n", ...from(siN8n), use: "Links to other apps", status: "planned" },
  { name: "HubSpot", ...from(siHubspot), use: "Contacts and deals", status: "planned" },
];

export const statusLabel: Record<IntegrationStatus, string> = { ready: "Ready", building: "Being built", planned: "Planned" };
