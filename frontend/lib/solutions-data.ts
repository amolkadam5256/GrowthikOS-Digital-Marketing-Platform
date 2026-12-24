import {
  Building2,
  Briefcase,
  ShoppingBag,
  Heart,
  GraduationCap,
  Home,
  Factory,
  UtensilsCrossed,
  Landmark,
  Plane,
  type LucideIcon,
} from "lucide-react";

export type SolutionData = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  painPoints: { title: string; description: string }[];
  solutions: { title: string; modules: string[]; description: string }[];
  stats: { value: string; label: string }[];
  testimonial: { quote: string; author: string; role: string };
};

export const solutions: SolutionData[] = [
  {
    slug: "small-business",
    name: "Small Business",
    tagline: "Grow your local business with smart marketing",
    description:
      "Everything a small business needs to attract customers, build reputation, and grow revenue — without a big marketing budget.",
    icon: Building2,
    painPoints: [
      {
        title: "Limited Budget",
        description: "Marketing tools are too expensive for small businesses.",
      },
      {
        title: "No Marketing Team",
        description: "You are the owner, manager, and marketer all in one.",
      },
      {
        title: "Inconsistent Leads",
        description: "Some months are great, others are dead quiet.",
      },
    ],
    solutions: [
      {
        title: "WhatsApp Outreach",
        modules: ["WhatsApp"],
        description:
          "Reach customers where they are with broadcasts and automated replies.",
      },
      {
        title: "Email Campaigns",
        modules: ["Email"],
        description:
          "Send newsletters, offers, and updates to your customer list.",
      },
      {
        title: "Social Presence",
        modules: ["Social Media"],
        description:
          "Maintain an active social media presence without daily effort.",
      },
      {
        title: "Local SEO",
        modules: ["SEO"],
        description: "Rank for local searches and attract nearby customers.",
      },
    ],
    stats: [
      { value: "3x", label: "More Inquiries" },
      { value: "50%", label: "Time Saved" },
      { value: "2x", label: "Revenue Growth" },
    ],
    testimonial: {
      quote:
        "GrowthikOS helped us double our walk-in customers in just 3 months. The WhatsApp broadcasts alone paid for the subscription.",
      author: "Rajesh Kumar",
      role: "Owner, Kumar Electronics",
    },
  },
  {
    slug: "agency",
    name: "Agency",
    tagline: "Manage all your clients from one platform",
    description:
      "White-label dashboards, multi-client management, and reporting tools built for marketing agencies of all sizes.",
    icon: Briefcase,
    painPoints: [
      {
        title: "Tool Sprawl",
        description:
          "Juggling 5+ different tools for each client is expensive and chaotic.",
      },
      {
        title: "Reporting Overhead",
        description: "Creating client reports takes hours every month.",
      },
      {
        title: "Scaling Challenges",
        description: "Adding new clients means adding new tool subscriptions.",
      },
    ],
    solutions: [
      {
        title: "Multi-Client Workspace",
        modules: ["CRM", "Email", "WhatsApp"],
        description:
          "Separate workspaces per client with unified agency dashboard.",
      },
      {
        title: "White-Label Reports",
        modules: ["Analytics"],
        description: "Generate branded reports automatically for each client.",
      },
      {
        title: "Campaign Management",
        modules: ["Google Ads", "Meta Ads", "SEO"],
        description: "Manage all client campaigns from one interface.",
      },
      {
        title: "Automation",
        modules: ["Automation"],
        description:
          "Automate repetitive tasks across clients with reusable workflows.",
      },
    ],
    stats: [
      { value: "60%", label: "Time Saved on Reports" },
      { value: "40%", label: "Lower Tool Costs" },
      { value: "3x", label: "Client Capacity" },
    ],
    testimonial: {
      quote:
        "We replaced 6 different tools with GrowthikOS. Our margins improved by 35% and client onboarding takes half the time.",
      author: "Priya Sharma",
      role: "CEO, Digital Spark Agency",
    },
  },
  {
    slug: "ecommerce",
    name: "E-commerce",
    tagline: "Drive more sales across your online store",
    description:
      "Recover abandoned carts, run targeted campaigns, and turn visitors into loyal customers with integrated e-commerce marketing.",
    icon: ShoppingBag,
    painPoints: [
      {
        title: "Cart Abandonment",
        description: "70% of carts are abandoned before checkout.",
      },
      {
        title: "Customer Retention",
        description:
          "Acquiring new customers costs 5x more than retaining existing ones.",
      },
      {
        title: "Channel Fragmentation",
        description:
          "Running ads, email, and WhatsApp separately is inefficient.",
      },
    ],
    solutions: [
      {
        title: "Abandoned Cart Recovery",
        modules: ["WhatsApp", "Email", "Automation"],
        description: "Automatically send reminders via WhatsApp and email.",
      },
      {
        title: "Product Campaigns",
        modules: ["Email", "Meta Ads", "Google Ads"],
        description: "Promote new arrivals, sales, and recommendations.",
      },
      {
        title: "Customer Segmentation",
        modules: ["CRM", "Analytics"],
        description: "Segment by purchase history, value, and behavior.",
      },
      {
        title: "Re-engagement",
        modules: ["WhatsApp", "Social Media"],
        description: "Win back inactive customers with targeted messages.",
      },
    ],
    stats: [
      { value: "25%", label: "Cart Recovery Rate" },
      { value: "40%", label: "Repeat Purchase Increase" },
      { value: "3.5x", label: "ROAS on Ads" },
    ],
    testimonial: {
      quote:
        "Our abandoned cart recovery went from 5% to 28% after implementing GrowthikOS WhatsApp automations.",
      author: "Ankit Mehta",
      role: "Founder, StyleKart",
    },
  },
  {
    slug: "healthcare",
    name: "Healthcare",
    tagline: "Improve patient engagement and outcomes",
    description:
      "Communication tools for clinics, hospitals, and healthcare providers to engage patients effectively.",
    icon: Heart,
    painPoints: [
      {
        title: "Appointment No-Shows",
        description:
          "Missed appointments waste resources and affect patient care.",
      },
      {
        title: "Patient Communication",
        description:
          "Reaching patients through their preferred channel is difficult.",
      },
      {
        title: "Follow-up Compliance",
        description:
          "Patients forget post-treatment follow-ups and medication schedules.",
      },
    ],
    solutions: [
      {
        title: "Appointment Reminders",
        modules: ["WhatsApp", "Automation"],
        description:
          "Automated reminders via WhatsApp and SMS reduce no-shows.",
      },
      {
        title: "Patient Outreach",
        modules: ["Email", "WhatsApp"],
        description: "Health tips, vaccination drives, and wellness campaigns.",
      },
      {
        title: "Feedback Collection",
        modules: ["CRM", "Automation"],
        description: "Automated post-visit feedback and satisfaction surveys.",
      },
      {
        title: "Scheduling",
        modules: ["Calendar", "Projects"],
        description: "Manage doctor schedules, OPD hours, and events.",
      },
    ],
    stats: [
      { value: "45%", label: "Fewer No-Shows" },
      { value: "60%", label: "Better Engagement" },
      { value: "3x", label: "Patient Retention" },
    ],
    testimonial: {
      quote:
        "Since using GrowthikOS, our appointment no-show rate dropped from 30% to just 8%. The WhatsApp reminders work wonders.",
      author: "Dr. Sunita Rao",
      role: "Director, HealthPlus Clinics",
    },
  },
  {
    slug: "education",
    name: "Education",
    tagline: "Attract and retain more students",
    description:
      "From lead generation to enrollment management, GrowthikOS helps educational institutions grow their student base.",
    icon: GraduationCap,
    painPoints: [
      {
        title: "Lead Management",
        description:
          "Inquiry leads fall through the cracks during admission season.",
      },
      {
        title: "Parent Communication",
        description: "Keeping parents informed requires multiple channels.",
      },
      {
        title: "Enrollment Funnel",
        description:
          "Tracking students from inquiry to enrollment is manual and error-prone.",
      },
    ],
    solutions: [
      {
        title: "Lead Capture & Follow-up",
        modules: ["CRM", "WhatsApp", "Automation"],
        description: "Capture leads from ads and auto-follow-up via WhatsApp.",
      },
      {
        title: "Admission Campaigns",
        modules: ["Email", "Google Ads", "Meta Ads"],
        description: "Run targeted admission campaigns across channels.",
      },
      {
        title: "Parent Communication",
        modules: ["WhatsApp", "Email"],
        description: "Send updates, events, and report cards to parents.",
      },
      {
        title: "Enrollment Tracking",
        modules: ["CRM", "Analytics"],
        description:
          "Track the entire enrollment pipeline from inquiry to admission.",
      },
    ],
    stats: [
      { value: "50%", label: "More Enrollments" },
      { value: "70%", label: "Faster Follow-up" },
      { value: "2x", label: "Lead Conversion" },
    ],
    testimonial: {
      quote:
        "We increased our admission conversion rate by 45% in the first year. The CRM pipeline tracking is a game-changer.",
      author: "Vikram Singh",
      role: "Director, Bright Future Academy",
    },
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    tagline: "Generate qualified leads and close more deals",
    description:
      "Lead generation, follow-up automation, and deal management tools tailored for real estate developers and agents.",
    icon: Home,
    painPoints: [
      {
        title: "Lead Quality",
        description: "Most leads from portals are unqualified or unresponsive.",
      },
      {
        title: "Follow-up Gaps",
        description: "Agents miss follow-ups, losing hot prospects.",
      },
      {
        title: "Deal Tracking",
        description:
          "No visibility into which deals are progressing and which are stalling.",
      },
    ],
    solutions: [
      {
        title: "Lead Generation",
        modules: ["Google Ads", "Meta Ads", "CRM"],
        description: "Run targeted ads and capture leads directly in CRM.",
      },
      {
        title: "Auto Follow-up",
        modules: ["WhatsApp", "Automation"],
        description: "Automated WhatsApp and email sequences for new leads.",
      },
      {
        title: "Deal Pipeline",
        modules: ["CRM"],
        description:
          "Visual pipeline from lead to site visit to booking to possession.",
      },
      {
        title: "Campaign Analytics",
        modules: ["Analytics"],
        description: "Track which campaigns generate the most bookings.",
      },
    ],
    stats: [
      { value: "3x", label: "More Site Visits" },
      { value: "40%", label: "Faster Closings" },
      { value: "2.5x", label: "Lead Quality" },
    ],
    testimonial: {
      quote:
        "GrowthikOS automated our entire lead follow-up process. Our agents now focus on closing instead of chasing.",
      author: "Meera Patel",
      role: "VP Sales, Skyline Developers",
    },
  },
  {
    slug: "manufacturing",
    name: "Manufacturing",
    tagline: "Generate B2B leads and manage distributor relationships",
    description:
      "Marketing automation designed for manufacturers to generate B2B leads, manage distributors, and showcase products.",
    icon: Factory,
    painPoints: [
      {
        title: "B2B Lead Generation",
        description:
          "Finding qualified B2B buyers is time-consuming and expensive.",
      },
      {
        title: "Distributor Communication",
        description:
          "Managing communication with multiple distributors is chaotic.",
      },
      {
        title: "Product Awareness",
        description:
          "Showcasing products to a global B2B audience is difficult.",
      },
    ],
    solutions: [
      {
        title: "B2B Lead Gen",
        modules: ["SEO", "Google Ads", "CRM"],
        description:
          "Rank for industry keywords and capture qualified B2B leads.",
      },
      {
        title: "Distributor Management",
        modules: ["WhatsApp", "Email", "CRM"],
        description: "Organized communication channels for each distributor.",
      },
      {
        title: "Product Marketing",
        modules: ["Email", "Social Media"],
        description:
          "Share catalogs, updates, and industry content with buyers.",
      },
      {
        title: "Trade Show Follow-up",
        modules: ["Automation", "CRM"],
        description: "Automate follow-ups after trade shows and exhibitions.",
      },
    ],
    stats: [
      { value: "4x", label: "More B2B Leads" },
      { value: "50%", label: "Distributor Engagement" },
      { value: "2x", label: "Trade Show ROI" },
    ],
    testimonial: {
      quote:
        "Our B2B lead generation improved by 300% after implementing GrowthikOS SEO and automation tools.",
      author: "Suresh Reddy",
      role: "MD, Precision Engineering",
    },
  },
  {
    slug: "restaurant",
    name: "Restaurant",
    tagline: "Fill more tables, build loyal customers",
    description:
      "Local marketing tools for restaurants to drive dine-in traffic, boost delivery orders, and build a loyal customer base.",
    icon: UtensilsCrossed,
    painPoints: [
      {
        title: "Weekday Traffic",
        description: "Weekdays are slow while weekends are packed.",
      },
      {
        title: "Review Management",
        description: "Negative reviews can devastate a restaurant reputation.",
      },
      {
        title: "Customer Retention",
        description: "First-time visitors rarely return without a reason.",
      },
    ],
    solutions: [
      {
        title: "Weekday Promotions",
        modules: ["WhatsApp", "Social Media"],
        description: "Send weekday offers to drive traffic during slow hours.",
      },
      {
        title: "Loyalty Programs",
        modules: ["Email", "Automation"],
        description: "Automated birthday, anniversary, and loyalty rewards.",
      },
      {
        title: "Review Requests",
        modules: ["WhatsApp", "Automation"],
        description:
          "Automatically request reviews after positive dining experiences.",
      },
      {
        title: "Local Marketing",
        modules: ["SEO", "Google Ads"],
        description: "Rank for local food searches and run geo-targeted ads.",
      },
    ],
    stats: [
      { value: "40%", label: "More Weekday Traffic" },
      { value: "3x", label: "Repeat Customers" },
      { value: "4.5★", label: "Average Rating" },
    ],
    testimonial: {
      quote:
        "Our Tuesday and Wednesday revenue doubled after starting WhatsApp promotions through GrowthikOS.",
      author: "Chef Arjun Malhotra",
      role: "Owner, Spice Route",
    },
  },
  {
    slug: "finance",
    name: "Finance",
    tagline: "Build trust and acquire financial clients",
    description:
      "Marketing tools for banks, NBFCs, insurance companies, and financial advisors to acquire and nurture client relationships.",
    icon: Landmark,
    painPoints: [
      {
        title: "Trust Building",
        description:
          "Financial services require building significant trust before conversion.",
      },
      {
        title: "Regulatory Compliance",
        description:
          "Marketing communications must comply with financial regulations.",
      },
      {
        title: "Long Sales Cycles",
        description: "Financial products have long decision-making cycles.",
      },
    ],
    solutions: [
      {
        title: "Lead Nurturing",
        modules: ["Email", "Automation", "CRM"],
        description: "Long-term nurture sequences that build trust over time.",
      },
      {
        title: "Content Marketing",
        modules: ["AI Assistant", "Social Media"],
        description:
          "Educational content that positions you as a trusted advisor.",
      },
      {
        title: "Compliant Communication",
        modules: ["WhatsApp", "Email"],
        description:
          "Template-based communication that meets regulatory standards.",
      },
      {
        title: "Client Management",
        modules: ["CRM", "Calendar"],
        description:
          "Track client relationships, meetings, and policy renewals.",
      },
    ],
    stats: [
      { value: "2x", label: "Client Acquisition" },
      { value: "60%", label: "Better Retention" },
      { value: "3x", label: "Cross-sell Revenue" },
    ],
    testimonial: {
      quote:
        "The automated nurture sequences helped us convert leads 2x faster while staying fully compliant.",
      author: "Neha Gupta",
      role: "VP Marketing, FinSecure",
    },
  },
  {
    slug: "travel",
    name: "Travel & Hospitality",
    tagline: "Fill bookings and build repeat travelers",
    description:
      "Marketing automation for travel agencies, hotels, and tour operators to drive bookings and build customer loyalty.",
    icon: Plane,
    painPoints: [
      {
        title: "Seasonal Demand",
        description: "Revenue drops dramatically during off-season.",
      },
      {
        title: "Price Competition",
        description: "Competing on price with OTAs erodes margins.",
      },
      {
        title: "Customer Retention",
        description: "Most travelers book once and never return.",
      },
    ],
    solutions: [
      {
        title: "Seasonal Campaigns",
        modules: ["Email", "WhatsApp", "Meta Ads"],
        description:
          "Off-season packages and early-bird offers across channels.",
      },
      {
        title: "Direct Booking",
        modules: ["Website Builder", "SEO"],
        description:
          "Drive direct bookings through your website to avoid OTA commissions.",
      },
      {
        title: "Loyalty & Retention",
        modules: ["CRM", "Automation"],
        description:
          "Post-trip follow-ups, loyalty rewards, and referral programs.",
      },
      {
        title: "Visual Marketing",
        modules: ["Social Media", "AI Assistant"],
        description: "AI-powered content creation for stunning travel visuals.",
      },
    ],
    stats: [
      { value: "35%", label: "More Bookings" },
      { value: "50%", label: "Direct Booking Increase" },
      { value: "3x", label: "Repeat Travelers" },
    ],
    testimonial: {
      quote:
        "GrowthikOS helped us increase direct bookings by 50%, saving us lakhs in OTA commissions every year.",
      author: "Karan Desai",
      role: "CEO, Wanderlust Tours",
    },
  },
  {
    slug: "enterprise",
    name: "Enterprise",
    tagline: "Scale your marketing operations globally",
    description:
      "Enterprise-grade marketing platform with dedicated infrastructure, custom integrations, SLA guarantees, and white-label options.",
    icon: Building2,
    painPoints: [
      {
        title: "Fragmented Stack",
        description:
          "Enterprise teams use 10+ tools that do not talk to each other.",
      },
      {
        title: "Data Silos",
        description:
          "Customer data is scattered across tools, teams, and regions.",
      },
      {
        title: "Compliance",
        description:
          "Data protection and industry-specific compliance requirements.",
      },
    ],
    solutions: [
      {
        title: "Unified Platform",
        modules: ["All Modules"],
        description:
          "All marketing channels in one platform with unified data layer.",
      },
      {
        title: "Custom Integrations",
        modules: ["Automation", "API"],
        description: "Connect with your existing enterprise tools via API.",
      },
      {
        title: "Dedicated Infrastructure",
        modules: ["Platform"],
        description: "Isolated infrastructure with service levels agreed in your contract.",
      },
      {
        title: "Compliance & Security",
        modules: ["Platform"],
        description: "Role-based access, audit logs and data residency options.",
      },
    ],
    stats: [
      { value: "99.99%", label: "Uptime SLA" },
      { value: "60%", label: "Tool Cost Reduction" },
      { value: "24/7", label: "Dedicated Support" },
    ],
    testimonial: {
      quote:
        "GrowthikOS replaced our entire marketing stack of 12 tools. The unified data view transformed our decision-making.",
      author: "Aditya Joshi",
      role: "CMO, TechCorp India",
    },
  },
];

export function getSolutionBySlug(slug: string): SolutionData | undefined {
  return solutions.find((s) => s.slug === slug);
}

export function getAllSolutionSlugs(): string[] {
  return solutions.map((s) => s.slug);
}
