/** Plans shown on the homepage and the pricing page. Change prices here only. */
export type Plan = {
  name: string;
  slug: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  popular?: boolean;
  features: { label: string; included: boolean }[];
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
      { label: "1 workspace", included: true },
      { label: "500 WhatsApp messages/month", included: true },
      { label: "1,000 emails/month", included: true },
      { label: "Basic social media (2 accounts)", included: true },
      { label: "Basic analytics dashboard", included: true },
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
      { label: "3 workspaces", included: true },
      { label: "5,000 WhatsApp messages/month", included: true },
      { label: "25,000 emails/month", included: true },
      { label: "Social media (5 accounts)", included: true },
      { label: "Advanced analytics", included: true },
      { label: "Projects & calendar", included: true },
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
      { label: "10 workspaces", included: true },
      { label: "25,000 WhatsApp messages/month", included: true },
      { label: "100,000 emails/month", included: true },
      { label: "Social media (15 accounts)", included: true },
      { label: "Advanced analytics + funnels", included: true },
      { label: "CRM with pipeline", included: true },
      { label: "SEO Platform", included: true },
      { label: "Google Ads & Meta Ads", included: true },
      { label: "AI Assistant (500 credits)", included: true },
      { label: "Knowledge base", included: true },
      { label: "White-label reports", included: true },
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
      { label: "Unlimited workspaces", included: true },
      { label: "100,000 WhatsApp messages/month", included: true },
      { label: "500,000 emails/month", included: true },
      { label: "Unlimited social accounts", included: true },
      { label: "Full analytics suite + heatmaps", included: true },
      { label: "CRM with custom pipelines", included: true },
      { label: "SEO Platform + competitor intel", included: true },
      { label: "Google Ads & Meta Ads", included: true },
      { label: "AI Assistant (2,000 credits)", included: true },
      { label: "Automation workflows", included: true },
      { label: "Website Builder", included: true },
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
      { label: "Unlimited messages & emails", included: true },
      { label: "Custom API rate limits", included: true },
      { label: "Dedicated infrastructure", included: true },
      { label: "Custom integrations", included: true },
      { label: "SLA guarantee (99.99%)", included: true },
      { label: "On-premise deployment option", included: true },
      { label: "Custom AI model training", included: true },
      { label: "Advanced security & compliance", included: true },
      { label: "White-label platform", included: true },
      { label: "24/7 phone support", included: true },
      { label: "Custom onboarding & training", included: true },
    ],
  },
];

export const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

export const isCustomPrice = (plan: Plan) => plan.monthlyPrice < 0;
