import {
  MessageCircle,
  Mail,
  Users,
  Search,
  Megaphone,
  Share2,
  PieChart,
  Bot,
  Workflow,
  Globe,
  ClipboardList,
  Calendar,
  CreditCard,
  FileText,
  type LucideIcon,
} from "lucide-react";

export type ProductData = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  /** Partly ready: some screens work. Coming soon: only a preview with sample data. */
  status: "Partly ready" | "Coming soon" | "Ready";
  features: {
    title: string;
    description: string;
    bullets: string[];
  }[];
  benefits: { title: string; description: string }[];
  /** Four steps of a typical job, shown as a small demo. */
  flow: string[];
  /** Names from lib/integrations.ts. */
  connects: string[];
  startingPrice: string;
  cta: string;
};

export const products: ProductData[] = [
  {
    slug: "whatsapp-automation",
    name: "WhatsApp Automation",
    tagline: "Turn conversations into conversions",
    description:
      "Send broadcasts, automate chats, manage inbox, and build chatbot flows — all powered by the official WhatsApp Business API.",
    icon: MessageCircle,
    status: "Partly ready",
    features: [
      {
        title: "Unified Inbox",
        description:
          "Manage all WhatsApp conversations in one place with agent assignment, labels, and notes.",
        bullets: [
          "Multi-agent inbox",
          "Smart routing",
          "Labels & tags",
          "Internal notes",
        ],
      },
      {
        title: "Broadcast Campaigns",
        description:
          "Send templated messages to segmented audiences with scheduling and A/B testing.",
        bullets: [
          "Template-based broadcasts",
          "Audience segmentation",
          "Scheduled sending",
          "A/B testing",
        ],
      },
      {
        title: "Chatbot Flows",
        description:
          "Build visual chatbot flows with triggers, conditions, and actions — no code required.",
        bullets: [
          "Visual flow builder",
          "Trigger-based automation",
          "Dynamic variables",
          "CRM integration",
        ],
      },
      {
        title: "Templates & Analytics",
        description:
          "Manage Meta-approved templates and track delivery, read, and response rates.",
        bullets: [
          "Template management",
          "Meta approval tracking",
          "Delivery analytics",
          "Response time metrics",
        ],
      },
    ],
    benefits: [
      {
        title: "Where customers already are",
        description: "Most of your customers open WhatsApp every day, so a reply there reaches them faster than an email.",
      },
      {
        title: "The official route",
        description: "Planned on Meta's own WhatsApp Business Cloud API, not on unofficial tools that put your number at risk.",
      },
      {
        title: "Real-time Engagement",
        description:
          "Engage customers in real-time conversations with instant two-way messaging.",
      },
    ],
    flow: ["A customer sends a message", "The chatbot answers common questions", "A person takes over when needed", "The chat is saved on the contact"],
    connects: ["Meta", "Shopify", "WooCommerce", "Slack"],
    startingPrice: "₹1,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "email-marketing",
    name: "Email Marketing",
    tagline: "Deliver messages that drive revenue",
    description:
      "Create beautiful campaigns, automate drip sequences, and maximize deliverability with built-in SPF/DKIM/DMARC management.",
    icon: Mail,
    status: "Partly ready",
    features: [
      {
        title: "Campaign Builder",
        description:
          "Drag-and-drop email builder with responsive templates and dynamic content blocks.",
        bullets: [
          "Drag-and-drop editor",
          "Dynamic content",
          "Reusable blocks",
          "Brand templates",
        ],
      },
      {
        title: "Automation & Drip",
        description:
          "Visual journey builder for welcome series, abandoned cart, and behavior-triggered sequences.",
        bullets: [
          "Visual drip builder",
          "Behavior triggers",
          "Time delays",
          "Conditional branching",
        ],
      },
      {
        title: "Subscriber Management",
        description:
          "Manage lists, segments, and consent with GDPR-compliant subscriber tools.",
        bullets: [
          "List management",
          "Smart segments",
          "Consent tracking",
          "CSV import/export",
        ],
      },
      {
        title: "Deliverability",
        description:
          "Built-in SPF, DKIM, and DMARC setup with provider configuration for maximum inbox placement.",
        bullets: [
          "SPF/DKIM/DMARC",
          "Bounce handling",
          "Spam score check",
          "Multi-provider support",
        ],
      },
    ],
    benefits: [
      {
        title: "Built for the inbox",
        description: "SPF, DKIM and DMARC checks and bounce handling help your emails stay out of the spam folder.",
      },
      {
        title: "Visual Automation",
        description:
          "Build complex automation workflows visually — no technical skills required.",
      },
      {
        title: "Revenue Attribution",
        description:
          "Track exactly how much revenue each email campaign generates for your business.",
      },
    ],
    flow: ["Choose who gets the email", "Write it or start from a template", "Send it at the right time", "See opens, clicks and replies"],
    connects: ["Shopify", "WooCommerce", "WordPress", "HubSpot"],
    startingPrice: "₹1,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "crm",
    name: "CRM",
    tagline: "Manage your entire sales pipeline",
    description:
      "Track leads, close deals, manage contacts, and forecast revenue with a CRM built for growing businesses.",
    icon: Users,
    status: "Coming soon",
    features: [
      {
        title: "Pipeline Management",
        description:
          "Visual Kanban boards with drag-and-drop deal stages and custom pipelines.",
        bullets: [
          "Kanban view",
          "Custom stages",
          "Drag-and-drop",
          "Multiple pipelines",
        ],
      },
      {
        title: "Contact & Company Records",
        description:
          "Complete contact and company profiles with activity history, notes, and associated deals.",
        bullets: [
          "Contact profiles",
          "Company records",
          "Activity timeline",
          "Custom fields",
        ],
      },
      {
        title: "Lead Management",
        description:
          "Capture leads from web forms, ads, and imports with automatic assignment and scoring.",
        bullets: [
          "Lead capture",
          "Auto-assignment",
          "Lead scoring",
          "Source tracking",
        ],
      },
      {
        title: "Reports & Forecasting",
        description:
          "Sales reports, conversion funnels, revenue forecasting, and team performance analytics.",
        bullets: [
          "Sales dashboard",
          "Conversion funnel",
          "Revenue forecast",
          "Team performance",
        ],
      },
    ],
    benefits: [
      {
        title: "360° Customer View",
        description:
          "See every interaction, deal, and communication with a customer in one unified timeline.",
      },
      {
        title: "Automated Workflows",
        description:
          "Automate lead assignment, follow-ups, and stage transitions to speed up your sales cycle.",
      },
      {
        title: "Integration Ready",
        description:
          "Connects with WhatsApp, Email, and all your marketing channels for seamless data flow.",
      },
    ],
    flow: ["A lead comes in from a form or chat", "It gets an owner and a next step", "The deal moves through your stages", "You see what will close this month"],
    connects: ["Meta", "LinkedIn", "HubSpot", "Slack"],
    startingPrice: "₹4,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "seo",
    name: "SEO Platform",
    tagline: "Rank higher. Get found. Grow faster.",
    description:
      "Track keyword rankings, audit your site, analyze backlinks, and spy on competitors — all in one SEO suite.",
    icon: Search,
    status: "Coming soon",
    features: [
      {
        title: "Keyword Tracking",
        description:
          "Monitor keyword rankings across search engines with daily updates and SERP feature tracking.",
        bullets: [
          "Daily rank tracking",
          "SERP features",
          "Keyword difficulty",
          "Rank history",
        ],
      },
      {
        title: "Site Audit",
        description:
          "Comprehensive crawl-based audits to find and fix technical SEO issues.",
        bullets: [
          "Broken link detection",
          "Meta tag analysis",
          "Speed insights",
          "Fix suggestions",
        ],
      },
      {
        title: "Backlink Analysis",
        description:
          "Monitor your backlink profile, detect toxic links, and discover new link-building opportunities.",
        bullets: [
          "Backlink profile",
          "New/lost links",
          "Domain authority",
          "Toxic link detection",
        ],
      },
      {
        title: "Competitor Intelligence",
        description:
          "Analyze competitor keywords, backlinks, and content strategies to find gaps and opportunities.",
        bullets: [
          "Keyword overlap",
          "Gap analysis",
          "Position tracking",
          "Content analysis",
        ],
      },
    ],
    benefits: [
      {
        title: "Data-Driven SEO",
        description:
          "Make SEO decisions based on real data, not guesswork. Track everything that matters.",
      },
      {
        title: "Automated Audits",
        description:
          "Schedule regular site audits and get actionable fix suggestions delivered to your inbox.",
      },
      {
        title: "Competitive Edge",
        description:
          "Know exactly what your competitors are doing and find opportunities they have missed.",
      },
    ],
    flow: ["Scan the website for problems", "Pick keywords worth ranking for", "Fix pages in order of effect", "Follow your positions every week"],
    connects: ["Google", "WordPress", "OpenAI", "Claude"],
    startingPrice: "₹4,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "google-ads",
    name: "Google Ads",
    tagline: "Maximize your ad spend ROI",
    description:
      "Manage Google Ads campaigns, optimize keywords, track conversions, and improve your quality score from one dashboard.",
    icon: Megaphone,
    status: "Coming soon",
    features: [
      {
        title: "Campaign Management",
        description:
          "Create, manage, and optimize Google Ads campaigns directly from GrowthikOS.",
        bullets: [
          "Campaign builder",
          "Budget management",
          "Ad group management",
          "Status monitoring",
        ],
      },
      {
        title: "Keyword Optimization",
        description:
          "Track keyword performance, manage bids, and improve quality scores.",
        bullets: [
          "Keyword performance",
          "Bid management",
          "Quality score",
          "Negative keywords",
        ],
      },
      {
        title: "Conversion Tracking",
        description:
          "Set up and monitor conversion events with attribution modeling.",
        bullets: [
          "Conversion events",
          "Attribution models",
          "Revenue tracking",
          "Goal setup",
        ],
      },
      {
        title: "Performance Reports",
        description:
          "Comprehensive reports on ROAS, CPC, CTR, and more with budget pacing alerts.",
        bullets: [
          "ROAS tracking",
          "Budget pacing",
          "Recommendations",
          "Custom reports",
        ],
      },
    ],
    benefits: [
      {
        title: "Save Ad Spend",
        description:
          "AI-powered recommendations help you reduce wasted spend and focus on what converts.",
      },
      {
        title: "Unified View",
        description:
          "See Google Ads performance alongside your other marketing channels in one dashboard.",
      },
      {
        title: "Bidding in view",
        description: "See which bidding strategy each campaign uses and what it brings.",
      },
    ],
    flow: ["Connect your ad account", "See spend, clicks and leads together", "Pause what costs too much", "Move budget to what brings leads"],
    connects: ["Google", "Slack", "Zapier"],
    startingPrice: "₹4,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "meta-ads",
    name: "Meta Ads",
    tagline: "Reach billions on Facebook & Instagram",
    description:
      "Create and manage Meta ad campaigns, build audiences, track pixel events, and optimize for conversions.",
    icon: Share2,
    status: "Coming soon",
    features: [
      {
        title: "Campaign Builder",
        description:
          "Create Meta ad campaigns with objective selection, budget allocation, and creative management.",
        bullets: [
          "Objective selection",
          "Budget setup",
          "Creative management",
          "A/B testing",
        ],
      },
      {
        title: "Audience Targeting",
        description:
          "Build custom audiences, lookalike audiences, and saved audiences for precise targeting.",
        bullets: [
          "Custom audiences",
          "Lookalike audiences",
          "Saved audiences",
          "Interest targeting",
        ],
      },
      {
        title: "Pixel & Conversions",
        description:
          "Manage Meta Pixel events, set up Conversion API, and track attribution across campaigns.",
        bullets: [
          "Pixel management",
          "Event tracking",
          "Conversion API",
          "Attribution",
        ],
      },
      {
        title: "Performance Analytics",
        description:
          "Track reach, engagement, conversions, and ROAS with exportable performance reports.",
        bullets: [
          "Campaign analytics",
          "Attribution reports",
          "Exportable data",
          "Custom dashboards",
        ],
      },
    ],
    benefits: [
      {
        title: "Creative Testing",
        description:
          "Easily A/B test ad creatives to find what resonates with your audience.",
      },
      {
        title: "Full Funnel Tracking",
        description:
          "Track the customer journey from ad click to purchase with pixel and conversion data.",
      },
      {
        title: "Audience Insights",
        description:
          "Understand who your best customers are and find more people like them.",
      },
    ],
    flow: ["Choose an audience", "Test two or three ads", "Follow every lead to the sale", "Put more money behind the winner"],
    connects: ["Meta", "Shopify", "WooCommerce"],
    startingPrice: "₹4,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "social-media",
    name: "Social Media",
    tagline: "Plan, publish, and analyze across channels",
    description:
      "Manage all your social media accounts from one place. Schedule posts, track engagement, and grow your following.",
    icon: Share2,
    status: "Coming soon",
    features: [
      {
        title: "Multi-Account Management",
        description:
          "Connect Instagram, Facebook, LinkedIn, Twitter, and YouTube accounts in one dashboard.",
        bullets: [
          "5+ platforms",
          "Unified inbox",
          "Account switching",
          "Profile management",
        ],
      },
      {
        title: "Content Calendar",
        description:
          "Visual content calendar with drag-and-drop scheduling and bulk publishing.",
        bullets: [
          "Calendar view",
          "Drag-and-drop",
          "Bulk scheduling",
          "Best time suggestions",
        ],
      },
      {
        title: "Post Composer",
        description:
          "Rich post composer with media upload, hashtag suggestions, and platform-specific previews.",
        bullets: [
          "Media library",
          "Hashtag suggestions",
          "Preview mode",
          "Emoji picker",
        ],
      },
      {
        title: "Analytics",
        description:
          "Track engagement, follower growth, top posts, and best posting times across all accounts.",
        bullets: [
          "Engagement metrics",
          "Follower growth",
          "Top content",
          "Best times",
        ],
      },
    ],
    benefits: [
      {
        title: "A week in one sitting",
        description: "Schedule a week of content at once instead of logging in to every platform each day.",
      },
      {
        title: "AI Captions",
        description:
          "Generate engaging captions and hashtag suggestions with AI-powered writing assistance.",
      },
      {
        title: "Cross-Platform Insights",
        description:
          "Compare performance across all social platforms in a single analytics dashboard.",
      },
    ],
    flow: ["Plan the month in one calendar", "Write one post for every channel", "Get it approved by the team", "Publish it and compare the results"],
    connects: ["Meta", "LinkedIn", "OpenAI", "Gemini"],
    startingPrice: "₹1,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "analytics",
    name: "Analytics",
    tagline: "One dashboard for all your data",
    description:
      "Unified analytics across all your marketing channels. Track revenue, attribution, funnels, and user behavior.",
    icon: PieChart,
    status: "Coming soon",
    features: [
      {
        title: "Unified Dashboard",
        description:
          "See all your marketing data in one place — WhatsApp, Email, Ads, SEO, and Social combined.",
        bullets: [
          "Cross-channel view",
          "Revenue attribution",
          "Custom date ranges",
          "Real-time data",
        ],
      },
      {
        title: "GA4 Integration",
        description:
          "Connect Google Analytics 4 to track website events, conversions, and user journeys.",
        bullets: [
          "Event tracking",
          "Conversion setup",
          "User journeys",
          "Behavior flow",
        ],
      },
      {
        title: "Funnel Builder",
        description:
          "Build custom conversion funnels and analyze drop-off points to optimize your customer journey.",
        bullets: [
          "Custom funnels",
          "Drop-off analysis",
          "Segmentation",
          "Conversion rates",
        ],
      },
      {
        title: "Custom Reports",
        description:
          "Build and schedule custom reports with drag-and-drop widgets and automated email delivery.",
        bullets: [
          "Report builder",
          "Scheduled exports",
          "White-label PDFs",
          "Widget library",
        ],
      },
    ],
    benefits: [
      {
        title: "Single Source of Truth",
        description:
          "Get one view of your marketing performance.",
      },
      {
        title: "Revenue Attribution",
        description:
          "Know exactly which channel, campaign, and touchpoint drove each conversion.",
      },
      {
        title: "Actionable Insights",
        description:
          "AI-generated recommendations highlight what is working and what needs attention.",
      },
    ],
    flow: ["Connect your channels", "Compare them on one screen", "Find where people drop off", "Share the report with your team"],
    connects: ["Google", "Meta", "Shopify", "Stripe"],
    startingPrice: "₹4,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "ai-assistant",
    name: "AI Assistant",
    tagline: "Your AI marketing co-pilot",
    description:
      "Generate content, optimize campaigns, write ad copy, and get smart suggestions powered by artificial intelligence.",
    icon: Bot,
    status: "Coming soon",
    features: [
      {
        title: "Content Generation",
        description:
          "Generate blog posts, social captions, email subject lines, and ad copy with AI.",
        bullets: [
          "Blog writer",
          "Social captions",
          "Email copy",
          "Ad copywriter",
        ],
      },
      {
        title: "SEO Optimization",
        description:
          "AI-powered keyword suggestions, meta tag generation, and content optimization scores.",
        bullets: [
          "Keyword suggestions",
          "Meta tags",
          "Content scoring",
          "Readability analysis",
        ],
      },
      {
        title: "Smart Suggestions",
        description:
          "Get proactive recommendations for improving campaigns, send times, and audience targeting.",
        bullets: [
          "Send time optimization",
          "Audience suggestions",
          "Campaign improvements",
          "A/B test ideas",
        ],
      },
      {
        title: "Image Generation",
        description:
          "Create campaign visuals, social media graphics, and banner ads with AI image tools.",
        bullets: [
          "Social graphics",
          "Banner ads",
          "Campaign visuals",
          "Brand-consistent designs",
        ],
      },
    ],
    benefits: [
      {
        title: "No more blank page",
        description: "Start from a draft in seconds, then make it sound like your brand.",
      },
      {
        title: "Advice from your own numbers",
        description: "Suggestions come from your campaigns and pages, not from general tips.",
      },
      {
        title: "You stay in charge",
        description: "Nothing is published or changed until you approve it.",
      },
    ],
    flow: ["Ask in plain words", "Get a draft or an answer", "Change what you like", "Approve it before it goes out"],
    connects: ["OpenAI", "Claude", "Gemini"],
    startingPrice: "₹4,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "automation",
    name: "Automation",
    tagline: "Automate everything, scale anything",
    description:
      "Build visual workflows that connect your marketing channels. Trigger actions across WhatsApp, Email, CRM, and more.",
    icon: Workflow,
    status: "Coming soon",
    features: [
      {
        title: "Visual Workflow Builder",
        description:
          "Drag-and-drop workflow builder with triggers, conditions, delays, and multi-channel actions.",
        bullets: [
          "Drag-and-drop canvas",
          "Conditional logic",
          "Time delays",
          "Parallel paths",
        ],
      },
      {
        title: "Event Triggers",
        description:
          "Start workflows based on form submissions, tag changes, dates, page visits, and more.",
        bullets: [
          "Form submissions",
          "Tag changes",
          "Date triggers",
          "Page visits",
        ],
      },
      {
        title: "Multi-Channel Actions",
        description:
          "Send WhatsApp, Email, update CRM, trigger webhooks, and call APIs from a single workflow.",
        bullets: ["Send messages", "Update CRM", "Webhooks", "API calls"],
      },
      {
        title: "Execution History",
        description:
          "Track every workflow run with detailed logs, success/failure status, and retry capabilities.",
        bullets: [
          "Run history",
          "Detailed logs",
          "Error tracking",
          "Manual retry",
        ],
      },
    ],
    benefits: [
      {
        title: "Routine work runs itself",
        description: "Follow-ups, reminders and reports go out without anyone having to remember them.",
      },
      {
        title: "Cross-Channel Power",
        description:
          "Connect all your marketing channels in a single workflow for truly integrated campaigns.",
      },
      {
        title: "Room to grow",
        description: "Handle more leads and campaigns with the same team.",
      },
    ],
    flow: ["Choose what starts the workflow", "Add the steps that follow", "Set the conditions", "Switch it on and watch each run"],
    connects: ["Zapier", "Make", "n8n", "Slack"],
    startingPrice: "₹9,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "website-builder",
    name: "Website Builder",
    tagline: "Build beautiful websites in minutes",
    description:
      "Drag-and-drop website builder with SEO tools, CMS, media library, and one-click publishing.",
    icon: Globe,
    status: "Coming soon",
    features: [
      {
        title: "Page Builder",
        description:
          "Visual drag-and-drop page builder with responsive design and pre-built templates.",
        bullets: [
          "Drag-and-drop",
          "Responsive design",
          "Template gallery",
          "Custom CSS",
        ],
      },
      {
        title: "CMS & Blog",
        description:
          "Content management system with blog posts, categories, tags, and media library.",
        bullets: [
          "Blog management",
          "Media library",
          "Categories & tags",
          "Image optimization",
        ],
      },
      {
        title: "SEO & Analytics",
        description:
          "Built-in SEO settings per page with analytics tracking and conversion goals.",
        bullets: [
          "Page SEO settings",
          "Analytics tracking",
          "Conversion goals",
          "Sitemap generation",
        ],
      },
      {
        title: "Publishing",
        description:
          "One-click publishing with custom domain configuration, SSL, and deployment management.",
        bullets: [
          "Custom domains",
          "Free SSL",
          "CDN delivery",
          "Version history",
        ],
      },
    ],
    benefits: [
      {
        title: "No Developer Needed",
        description:
          "Build and publish professional websites without writing a single line of code.",
      },
      {
        title: "SEO Optimized",
        description:
          "Every page is automatically optimized for search engines with built-in SEO tools.",
      },
      {
        title: "Marketing Integrated",
        description:
          "Embed forms, connect to CRM, and trigger automations directly from your website.",
      },
    ],
    flow: ["Start from a template", "Drag in text, pictures and forms", "Check the page title and description", "Publish it on your own domain"],
    connects: ["WordPress", "Google", "Shopify", "Razorpay"],
    startingPrice: "₹9,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "projects",
    name: "Projects",
    tagline: "Manage work, hit deadlines, every time",
    description:
      "Project management with tasks, milestones, team assignments, and progress tracking for marketing teams.",
    icon: ClipboardList,
    status: "Coming soon",
    features: [
      {
        title: "Task Management",
        description:
          "Create tasks, assign to team members, set due dates, and track completion status.",
        bullets: [
          "Task creation",
          "Assignments",
          "Due dates",
          "Priority levels",
        ],
      },
      {
        title: "Milestones",
        description:
          "Set project milestones and track progress against key deliverables and deadlines.",
        bullets: [
          "Milestone tracking",
          "Progress bars",
          "Deadline alerts",
          "Dependencies",
        ],
      },
      {
        title: "Team Collaboration",
        description:
          "Collaborate with comments, file attachments, and real-time status updates.",
        bullets: [
          "Comments & threads",
          "File attachments",
          "Status updates",
          "@mentions",
        ],
      },
      {
        title: "Views & Reports",
        description:
          "Board view, list view, timeline view, and progress reports for every project.",
        bullets: [
          "Board view",
          "List view",
          "Timeline view",
          "Progress reports",
        ],
      },
    ],
    benefits: [
      {
        title: "Marketing Focused",
        description:
          "Built specifically for marketing teams with campaign-specific templates and workflows.",
      },
      {
        title: "Connected Tools",
        description:
          "Link tasks to campaigns, contacts, and content across your GrowthikOS workspace.",
      },
      {
        title: "Never Miss a Deadline",
        description:
          "Smart reminders and progress tracking ensure every project ships on time.",
      },
    ],
    flow: ["Create a project for a campaign", "Split it into tasks with owners", "Follow progress on the board", "Close it with a short review"],
    connects: ["Slack", "Discord", "Google"],
    startingPrice: "₹1,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "calendar",
    name: "Calendar",
    tagline: "Your marketing command center",
    description:
      "Shared team calendar for campaigns, meetings, content schedules, and deadlines with drag-and-drop planning.",
    icon: Calendar,
    status: "Coming soon",
    features: [
      {
        title: "Shared Calendar",
        description:
          "Team-wide calendar with color-coded event types and permission-based access.",
        bullets: [
          "Team calendar",
          "Color coding",
          "Permissions",
          "Shared availability",
        ],
      },
      {
        title: "Campaign Scheduling",
        description:
          "Plan and schedule marketing campaigns across channels with timeline visualization.",
        bullets: [
          "Campaign timeline",
          "Multi-channel view",
          "Drag-and-drop",
          "Recurring events",
        ],
      },
      {
        title: "Content Calendar",
        description:
          "Visual content schedule linked to your social media and email campaigns.",
        bullets: [
          "Content schedule",
          "Linked campaigns",
          "Draft mode",
          "Approval workflow",
        ],
      },
      {
        title: "Integrations",
        description:
          "Sync with Google Calendar, Outlook, and internal campaign schedules.",
        bullets: [
          "Google Calendar",
          "Outlook sync",
          "Campaign sync",
          "Webhook events",
        ],
      },
    ],
    benefits: [
      {
        title: "One Schedule",
        description:
          "See all marketing activities — campaigns, content, meetings, and deadlines in one view.",
      },
      {
        title: "Team Alignment",
        description:
          "Everyone knows what is happening and when with a shared marketing calendar.",
      },
      {
        title: "Campaign Coordination",
        description:
          "Coordinate multi-channel campaigns with visual timeline planning.",
      },
    ],
    flow: ["Put campaigns and meetings in one view", "Drag them to a better date", "Everyone sees the change", "Get a reminder before the deadline"],
    connects: ["Google", "Microsoft", "Slack"],
    startingPrice: "₹1,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "invoices",
    name: "Invoices",
    tagline: "Get paid faster, track everything",
    description:
      "Create professional invoices, track payments, manage recurring billing, and monitor revenue — all in one place.",
    icon: CreditCard,
    status: "Coming soon",
    features: [
      {
        title: "Invoice Creation",
        description:
          "Create branded invoices with line items, taxes, discounts, and payment terms.",
        bullets: [
          "Branded invoices",
          "Line items",
          "Tax management",
          "Payment terms",
        ],
      },
      {
        title: "Payment Tracking",
        description:
          "Track payment status, send reminders, and record partial or full payments.",
        bullets: [
          "Status tracking",
          "Payment reminders",
          "Partial payments",
          "Payment history",
        ],
      },
      {
        title: "Recurring Billing",
        description:
          "Set up recurring invoices for subscription clients with automatic generation.",
        bullets: [
          "Recurring invoices",
          "Auto-generation",
          "Client subscriptions",
          "Billing cycles",
        ],
      },
      {
        title: "Reports",
        description:
          "Revenue reports, outstanding payments, client-wise billing summaries, and tax reports.",
        bullets: [
          "Revenue reports",
          "Outstanding tracker",
          "Client summaries",
          "Tax reports",
        ],
      },
    ],
    benefits: [
      {
        title: "Professional Invoices",
        description:
          "Send beautifully branded invoices that make a great impression on your clients.",
      },
      {
        title: "Faster Payments",
        description:
          "Automated payment reminders reduce late payments and improve cash flow.",
      },
      {
        title: "Revenue Visibility",
        description:
          "See exactly how much you have earned, what is pending, and who owes you.",
      },
    ],
    flow: ["Create an invoice with your logo", "Send it to the client", "Get a reminder when it is late", "See what is paid and what is open"],
    connects: ["Razorpay", "Stripe", "WooCommerce"],
    startingPrice: "₹1,999/mo",
    cta: "Start Free Trial",
  },
  {
    slug: "knowledge-base",
    name: "Knowledge Base",
    tagline: "Document everything, support everyone",
    description:
      "Build an internal wiki and customer-facing help center with searchable articles, categories, and FAQ.",
    icon: FileText,
    status: "Coming soon",
    features: [
      {
        title: "Article Management",
        description:
          "Create rich-text articles with images, videos, code blocks, and embeds.",
        bullets: [
          "Rich-text editor",
          "Image embedding",
          "Video support",
          "Code blocks",
        ],
      },
      {
        title: "Categories & Search",
        description:
          "Organize articles into categories and subcategories with full-text search.",
        bullets: [
          "Category structure",
          "Full-text search",
          "Tags",
          "Suggested articles",
        ],
      },
      {
        title: "Internal Wiki",
        description:
          "Private knowledge base for your team with SOPs, playbooks, and onboarding guides.",
        bullets: [
          "Team-only access",
          "SOP templates",
          "Onboarding guides",
          "Version history",
        ],
      },
      {
        title: "Customer Help Center",
        description:
          "Public-facing help center with branded design, feedback collection, and analytics.",
        bullets: [
          "Public portal",
          "Branded design",
          "Feedback collection",
          "View analytics",
        ],
      },
    ],
    benefits: [
      {
        title: "Reduce Support Tickets",
        description:
          "Self-service help center lets customers find answers without contacting support.",
      },
      {
        title: "Team Knowledge",
        description:
          "Centralize SOPs and playbooks so every team member has access to the same information.",
      },
      {
        title: "Always Up to Date",
        description:
          "Version control and review workflows ensure your documentation stays current.",
      },
    ],
    flow: ["Write an article once", "File it where people look", "Customers and staff search it", "Update it when something changes"],
    connects: ["Slack", "WordPress", "OpenAI", "Claude"],
    startingPrice: "₹4,999/mo",
    cta: "Start Free Trial",
  },
];

export function getProductBySlug(slug: string): ProductData | undefined {
  return products.find((p) => p.slug === slug);
}

export function getAllProductSlugs(): string[] {
  return products.map((p) => p.slug);
}
