/** Plans shown on the homepage and the pricing page. The limits are enforced by backend/scripts/seed_plans.py: change both. */
export type Plan = {
  name: string;
  slug: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  popular?: boolean;
  /** soon: planned, but not usable yet. Remove it only when the feature really works. */
  features: { label: string; included: boolean; soon?: boolean }[];
  cta: string;
};

export const plans: Plan[] = [
  {
    name: "Free",
    slug: "free",
    description: "For individuals exploring the platform",
    monthlyPrice: 0,
    yearlyPrice: 0,
    cta: "Get Started Free",
    features: [
      { label: "1 person, 1 device", included: true },
      { label: "1 workspace", included: true },
      { label: "500 WhatsApp messages/month", included: true, soon: true },
      { label: "1,000 emails/month", included: true, soon: true },
      { label: "Basic social media (2 accounts)", included: true, soon: true },
      { label: "Basic analytics dashboard", included: true, soon: true },
      { label: "Community support", included: true },
      { label: "CRM", included: false },
      { label: "SEO Platform", included: false },
      { label: "AI Assistant", included: false },
      { label: "Automation workflows", included: false },
      { label: "White-label reports", included: false },
      { label: "Priority support", included: false },
    ],
  },
  {
    name: "Starter",
    slug: "starter",
    description: "For small businesses getting started",
    monthlyPrice: 1999,
    yearlyPrice: 19990,
    cta: "Start Free Trial",
    features: [
      { label: "3 people, 2 devices each", included: true },
      { label: "3 workspaces", included: true },
      { label: "5,000 WhatsApp messages/month", included: true, soon: true },
      { label: "25,000 emails/month", included: true, soon: true },
      { label: "Social media (5 accounts)", included: true, soon: true },
      { label: "Advanced analytics", included: true, soon: true },
      { label: "Projects & calendar", included: true, soon: true },
      { label: "Email support", included: true },
      { label: "CRM", included: false },
      { label: "SEO Platform", included: false },
      { label: "AI Assistant", included: false },
      { label: "Automation workflows", included: false },
      { label: "White-label reports", included: false },
    ],
  },
  {
    name: "Professional",
    slug: "professional",
    description: "For growing businesses scaling marketing",
    monthlyPrice: 4999,
    yearlyPrice: 49990,
    popular: true,
    cta: "Start Free Trial",
    features: [
      { label: "10 people, 2 devices each", included: true },
      { label: "10 workspaces", included: true },
      { label: "25,000 WhatsApp messages/month", included: true, soon: true },
      { label: "100,000 emails/month", included: true, soon: true },
      { label: "Social media (15 accounts)", included: true, soon: true },
      { label: "Advanced analytics + funnels", included: true, soon: true },
      { label: "CRM with pipeline", included: true, soon: true },
      { label: "SEO Platform", included: true, soon: true },
      { label: "Google Ads & Meta Ads", included: true, soon: true },
      { label: "AI Assistant (500 credits)", included: true, soon: true },
      { label: "Knowledge base", included: true, soon: true },
      { label: "White-label reports", included: true, soon: true },
      { label: "Priority chat support", included: true },
    ],
  },
  {
    name: "Business",
    slug: "business",
    description: "For agencies and larger teams",
    monthlyPrice: 9999,
    yearlyPrice: 99990,
    cta: "Start Free Trial",
    features: [
      { label: "25 people, 3 devices each", included: true },
      { label: "50 workspaces", included: true },
      { label: "100,000 WhatsApp messages/month", included: true, soon: true },
      { label: "500,000 emails/month", included: true, soon: true },
      { label: "Social media (50 accounts)", included: true, soon: true },
      { label: "Full analytics suite + heatmaps", included: true, soon: true },
      { label: "CRM with custom pipelines", included: true, soon: true },
      { label: "SEO Platform + competitor intel", included: true, soon: true },
      { label: "Google Ads & Meta Ads", included: true, soon: true },
      { label: "AI Assistant (2,000 credits)", included: true, soon: true },
      { label: "Automation workflows", included: true, soon: true },
      { label: "Website Builder", included: true, soon: true },
      { label: "Dedicated account manager", included: true },
    ],
  },
  {
    name: "Enterprise",
    slug: "enterprise",
    description: "For large organizations with custom needs",
    monthlyPrice: -1,
    yearlyPrice: -1,
    cta: "Contact Sales",
    features: [
      { label: "Everything in Business", included: true },
      { label: "Message and email volumes agreed with you", included: true, soon: true },
      { label: "Custom API rate limits", included: true, soon: true },
      { label: "Dedicated infrastructure", included: true },
      { label: "Custom integrations", included: true },
      { label: "Service level agreement", included: true },
      { label: "On-premise deployment option", included: true, soon: true },
      { label: "Custom AI model training", included: true, soon: true },
      { label: "Advanced security & compliance", included: true },
      { label: "White-label platform", included: true, soon: true },
      { label: "Phone support", included: true },
      { label: "Custom onboarding & training", included: true },
    ],
  },
];

export const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

export const isCustomPrice = (plan: Plan) => plan.monthlyPrice < 0;
