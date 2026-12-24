import {
  BarChart3,
  Bot,
  Calendar,
  CalendarDays,
  ClipboardList,
  Contact,
  CreditCard,
  FileText,
  Globe,
  Inbox,
  LayoutDashboard,
  LineChart,
  Mail,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  Pencil,
  PieChart,
  Search,
  Send,
  Settings2,
  Share2,
  ShoppingBag,
  Sparkles,
  Target,
  Users,
  Workflow,
  Zap,
} from "lucide-react";
import { registerModule, type ModuleDefinition } from "./moduleRegistry";

// ── WhatsApp Module ─────────────────────────────────────────────────────────
const whatsappModule: ModuleDefinition = {
  slug: "whatsapp",
  name: "WhatsApp Automation",
  shortName: "WhatsApp",
  description:
    "Inbox, broadcasts, templates, chatbot flows, and delivery analytics.",
  longDescription:
    "Complete WhatsApp Business API integration with live inbox, bulk broadcasts, template management, chatbot flow builder, and comprehensive delivery analytics.",
  icon: MessageCircle,
  accent: "emerald",
  status: "active",
  requiredPlan: "starter",
  permissions: ["read", "write", "delete", "export"],
  route: "/tools/whatsapp",
  defaultRoute: "/tools/whatsapp/overview",
  category: "communication",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Message volume, delivery health, response rate",
    },
    {
      slug: "inbox",
      label: "Inbox",
      icon: Inbox,
      description: "Live conversations with agent assignment",
    },
    {
      slug: "contacts",
      label: "Contacts",
      icon: Contact,
      description: "Contact management, segments, import/export",
    },
    {
      slug: "campaigns",
      label: "Broadcasts",
      icon: Send,
      description: "Bulk campaigns with scheduling",
    },
    {
      slug: "templates",
      label: "Templates",
      icon: MessageSquareText,
      description: "Meta template approval and variables",
    },
    {
      slug: "automations",
      label: "Chatbot Flows",
      icon: Workflow,
      description: "Rule-based auto replies and journeys",
    },
    {
      slug: "reports",
      label: "Reports",
      icon: BarChart3,
      description: "Delivery, read, and campaign performance",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Business number, webhook, API config",
    },
  ],
  widgets: [
    {
      id: "wa-messages",
      title: "Messages Sent",
      component: "WhatsAppMessagesWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "wa-delivery",
      title: "Delivery Rate",
      component: "WhatsAppDeliveryWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/whatsapp/contacts",
    "/api/v1/whatsapp/templates",
    "/api/v1/whatsapp/broadcasts",
    "/api/v1/whatsapp/stats",
  ],
  settingsRoute: "/tools/whatsapp/settings",
};

// ── Email Module ────────────────────────────────────────────────────────────
const emailModule: ModuleDefinition = {
  slug: "email",
  name: "Email Marketing",
  shortName: "Email",
  description:
    "Lists, campaigns, drips, templates, deliverability, and analytics.",
  longDescription:
    "Full-featured email marketing with campaign builder, drip sequences, A/B testing, deliverability monitoring, and multi-provider support (SendGrid, SES, Mailgun).",
  icon: Mail,
  accent: "sky",
  status: "active",
  requiredPlan: "starter",
  permissions: ["read", "write", "delete", "export"],
  route: "/tools/email",
  defaultRoute: "/tools/email/overview",
  category: "communication",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Volume, open rate, click rate, deliverability",
    },
    {
      slug: "contacts",
      label: "Contacts",
      icon: Users,
      description: "Subscribers, lists, segments, consent",
    },
    {
      slug: "campaigns",
      label: "Campaigns",
      icon: Megaphone,
      description: "Create, schedule, A/B test campaigns",
    },
    {
      slug: "automations",
      label: "Automations",
      icon: Workflow,
      description: "Drip sequences, behavior-triggered journeys",
    },
    {
      slug: "templates",
      label: "Templates",
      icon: FileText,
      description: "Email templates and reusable blocks",
    },
    {
      slug: "reports",
      label: "Reports",
      icon: BarChart3,
      description: "Engagement, deliverability, bounce analysis",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "SPF, DKIM, DMARC, sender identity",
    },
  ],
  widgets: [
    {
      id: "em-sent",
      title: "Emails Sent",
      component: "EmailSentWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "em-open-rate",
      title: "Open Rate",
      component: "EmailOpenRateWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/email/contacts",
    "/api/v1/email/lists",
    "/api/v1/email/templates",
    "/api/v1/email/campaigns",
    "/api/v1/email/stats",
  ],
  settingsRoute: "/tools/email/settings",
};

// ── CRM Module ──────────────────────────────────────────────────────────────
const crmModule: ModuleDefinition = {
  slug: "crm",
  name: "CRM",
  shortName: "CRM",
  description:
    "Pipeline, contacts, deals, tasks, and customer lifecycle management.",
  longDescription:
    "Complete customer relationship management with visual pipeline, lead scoring, deal tracking, activity timeline, and sales forecasting.",
  icon: Users,
  accent: "violet",
  status: "active",
  requiredPlan: "professional",
  permissions: ["read", "write", "delete", "export"],
  route: "/tools/crm",
  defaultRoute: "/tools/crm/overview",
  category: "sales",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Dashboard",
      icon: LayoutDashboard,
      description: "Revenue pipeline, funnel, deal velocity",
    },
    {
      slug: "leads",
      label: "Leads",
      icon: Target,
      description: "Lead list, scoring, source tracking",
    },
    {
      slug: "deals",
      label: "Deals",
      icon: ShoppingBag,
      description: "Kanban board, deal details, stages",
    },
    {
      slug: "contacts",
      label: "Contacts",
      icon: Contact,
      description: "Contact database, activity timeline",
    },
    {
      slug: "companies",
      label: "Companies",
      icon: Globe,
      description: "Company records, industry tags",
    },
    {
      slug: "activities",
      label: "Activities",
      icon: ClipboardList,
      description: "Calls, emails, meetings, notes",
    },
    {
      slug: "pipeline",
      label: "Pipeline",
      icon: Workflow,
      description: "Visual pipeline builder, stages",
    },
    {
      slug: "tasks",
      label: "Tasks",
      icon: CalendarDays,
      description: "Task assignment, due dates, tracking",
    },
    {
      slug: "reports",
      label: "Reports",
      icon: BarChart3,
      description: "Sales reports, conversion, forecast",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Pipeline config, custom fields",
    },
  ],
  widgets: [
    {
      id: "crm-deals",
      title: "Open Deals",
      component: "CRMDealsWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "crm-leads",
      title: "New Leads",
      component: "CRMLeadsWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/crm/leads",
    "/api/v1/crm/deals",
    "/api/v1/crm/contacts",
    "/api/v1/crm/companies",
    "/api/v1/crm/activities",
    "/api/v1/crm/pipelines",
  ],
  settingsRoute: "/tools/crm/settings",
};

// ── SEO Module ──────────────────────────────────────────────────────────────
const seoModule: ModuleDefinition = {
  slug: "seo",
  name: "SEO Platform",
  shortName: "SEO",
  description:
    "Rank tracking, site audit, backlinks, competitors, and content optimization.",
  longDescription:
    "Comprehensive SEO toolkit with keyword rank tracking, technical site audits, backlink monitoring, competitor analysis, and AI-powered content optimization.",
  icon: Search,
  accent: "orange",
  status: "active",
  requiredPlan: "professional",
  permissions: ["read", "write", "export"],
  route: "/tools/seo",
  defaultRoute: "/tools/seo/overview",
  category: "marketing",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Site health, rankings summary, backlinks",
    },
    {
      slug: "projects",
      label: "Projects",
      icon: Globe,
      description: "SEO projects, domain management",
    },
    {
      slug: "keywords",
      label: "Keywords",
      icon: Search,
      description: "Rank tracker, keyword difficulty",
    },
    {
      slug: "audit",
      label: "Site Audit",
      icon: Zap,
      description: "Crawl results, issues, fix suggestions",
    },
    {
      slug: "backlinks",
      label: "Backlinks",
      icon: Share2,
      description: "Backlink profile, new/lost links",
    },
    {
      slug: "competitors",
      label: "Competitors",
      icon: Target,
      description: "Competitor keyword overlap, gap analysis",
    },
    {
      slug: "content",
      label: "Content",
      icon: Pencil,
      description: "Content optimizer, AI writer",
    },
    {
      slug: "reports",
      label: "Reports",
      icon: BarChart3,
      description: "SEO reports, white-label PDF",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Project config, crawl settings",
    },
  ],
  widgets: [
    {
      id: "seo-health",
      title: "Site Health",
      component: "SEOHealthWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "seo-rankings",
      title: "Top Keywords",
      component: "SEORankingsWidget",
      width: "md",
      height: "md",
    },
  ],
  apis: [
    "/api/v1/seo/projects",
    "/api/v1/seo/keywords",
    "/api/v1/seo/audit",
    "/api/v1/seo/backlinks",
  ],
  settingsRoute: "/tools/seo/settings",
};

// ── Google Ads Module ───────────────────────────────────────────────────────
const googleAdsModule: ModuleDefinition = {
  slug: "google-ads",
  name: "Google Ads",
  shortName: "Google Ads",
  description:
    "Campaign management, keywords, budgets, conversions, and ROAS tracking.",
  longDescription:
    "Full Google Ads management with campaign creation, keyword bidding, conversion tracking, budget optimization, and performance recommendations.",
  icon: Megaphone,
  accent: "blue",
  status: "active",
  requiredPlan: "professional",
  permissions: ["read", "write", "export"],
  route: "/tools/google-ads",
  defaultRoute: "/tools/google-ads/overview",
  category: "marketing",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Campaign summary, spend, conversions, ROAS",
    },
    {
      slug: "campaigns",
      label: "Campaigns",
      icon: Megaphone,
      description: "Campaign list, create, budget",
    },
    {
      slug: "ad-groups",
      label: "Ad Groups",
      icon: Users,
      description: "Ad group management, targeting",
    },
    {
      slug: "keywords",
      label: "Keywords",
      icon: Search,
      description: "Keyword performance, bids, quality",
    },
    {
      slug: "assets",
      label: "Assets",
      icon: FileText,
      description: "Ad copy, extensions, responsive ads",
    },
    {
      slug: "conversions",
      label: "Conversions",
      icon: Target,
      description: "Conversion tracking, attribution",
    },
    {
      slug: "reports",
      label: "Reports",
      icon: BarChart3,
      description: "Performance, budget pacing",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Account config, API connection",
    },
  ],
  widgets: [
    {
      id: "gads-spend",
      title: "Ad Spend",
      component: "GoogleAdsSpendWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "gads-roas",
      title: "ROAS",
      component: "GoogleAdsRoasWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/google-ads/campaigns",
    "/api/v1/google-ads/keywords",
    "/api/v1/google-ads/conversions",
  ],
  settingsRoute: "/tools/google-ads/settings",
};

// ── Meta Ads Module ─────────────────────────────────────────────────────────
const metaAdsModule: ModuleDefinition = {
  slug: "meta-ads",
  name: "Meta Ads",
  shortName: "Meta Ads",
  description:
    "Facebook and Instagram campaign management, audiences, pixels, and events.",
  longDescription:
    "Complete Meta advertising platform with campaign builder, audience targeting, pixel management, creative testing, and cross-platform attribution.",
  icon: Share2,
  accent: "indigo",
  status: "active",
  requiredPlan: "professional",
  permissions: ["read", "write", "export"],
  route: "/tools/meta-ads",
  defaultRoute: "/tools/meta-ads/overview",
  category: "marketing",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Campaign summary, reach, conversions",
    },
    {
      slug: "campaigns",
      label: "Campaigns",
      icon: Megaphone,
      description: "Campaign builder, objectives, budget",
    },
    {
      slug: "ad-sets",
      label: "Ad Sets",
      icon: Users,
      description: "Audience targeting, placements",
    },
    {
      slug: "ads",
      label: "Ads",
      icon: FileText,
      description: "Creative management, A/B testing",
    },
    {
      slug: "audiences",
      label: "Audiences",
      icon: Target,
      description: "Custom, lookalike, saved audiences",
    },
    {
      slug: "pixels",
      label: "Pixels",
      icon: Zap,
      description: "Pixel management, events, conversion API",
    },
    {
      slug: "reports",
      label: "Reports",
      icon: BarChart3,
      description: "Performance analytics, attribution",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Account config, API connection",
    },
  ],
  widgets: [
    {
      id: "meta-reach",
      title: "Reach",
      component: "MetaAdsReachWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "meta-conversions",
      title: "Conversions",
      component: "MetaAdsConversionsWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/meta-ads/campaigns",
    "/api/v1/meta-ads/audiences",
    "/api/v1/meta-ads/pixels",
  ],
  settingsRoute: "/tools/meta-ads/settings",
};

// ── Social Media Module ─────────────────────────────────────────────────────
const socialMediaModule: ModuleDefinition = {
  slug: "social-media",
  name: "Social Media",
  shortName: "Social",
  description:
    "Content planning, scheduling, analytics across all social platforms.",
  longDescription:
    "Unified social media management with content calendar, post scheduling, engagement analytics, and AI-powered caption generation across Instagram, Facebook, LinkedIn, Twitter, and YouTube.",
  icon: Share2,
  accent: "pink",
  status: "active",
  requiredPlan: "starter",
  permissions: ["read", "write", "export"],
  route: "/tools/social-media",
  defaultRoute: "/tools/social-media/overview",
  category: "marketing",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Engagement metrics, follower growth",
    },
    {
      slug: "accounts",
      label: "Accounts",
      icon: Users,
      description: "Connected social profiles",
    },
    {
      slug: "planner",
      label: "Planner",
      icon: Calendar,
      description: "Content calendar, drag-drop scheduling",
    },
    {
      slug: "posts",
      label: "Posts",
      icon: Pencil,
      description: "Post composer, media, hashtags",
    },
    {
      slug: "calendar",
      label: "Calendar",
      icon: CalendarDays,
      description: "Monthly/weekly scheduled content",
    },
    {
      slug: "analytics",
      label: "Analytics",
      icon: BarChart3,
      description: "Engagement, best posting times",
    },
    {
      slug: "ai-caption",
      label: "AI Caption",
      icon: Sparkles,
      description: "AI-powered caption and hashtag generation",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Account connections, posting config",
    },
  ],
  widgets: [
    {
      id: "sm-followers",
      title: "Followers",
      component: "SocialFollowersWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "sm-engagement",
      title: "Engagement",
      component: "SocialEngagementWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/social/accounts",
    "/api/v1/social/posts",
    "/api/v1/social/analytics",
  ],
  settingsRoute: "/tools/social-media/settings",
};

// ── Analytics Module ────────────────────────────────────────────────────────
const analyticsModule: ModuleDefinition = {
  slug: "analytics",
  name: "Analytics",
  shortName: "Analytics",
  description:
    "Unified analytics across all channels with funnels, revenue, and heatmaps.",
  longDescription:
    "Cross-channel analytics platform with GA4 integration, funnel analysis, revenue attribution, heatmap visualization, and custom report builder.",
  icon: PieChart,
  accent: "cyan",
  status: "active",
  requiredPlan: "professional",
  permissions: ["read", "export"],
  route: "/tools/analytics",
  defaultRoute: "/tools/analytics/overview",
  category: "analytics",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Unified analytics dashboard",
    },
    {
      slug: "ga4",
      label: "GA4",
      icon: Globe,
      description: "Google Analytics 4 integration",
    },
    {
      slug: "funnels",
      label: "Funnels",
      icon: Target,
      description: "Funnel builder, conversion drop-off",
    },
    {
      slug: "revenue",
      label: "Revenue",
      icon: CreditCard,
      description: "Revenue attribution across channels",
    },
    {
      slug: "heatmaps",
      label: "Heatmaps",
      icon: Zap,
      description: "Click and scroll heatmap visualization",
    },
    {
      slug: "reports",
      label: "Reports",
      icon: BarChart3,
      description: "Custom report builder, scheduled exports",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "GA4 config, tracking setup",
    },
  ],
  widgets: [
    {
      id: "an-visitors",
      title: "Visitors",
      component: "AnalyticsVisitorsWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "an-conversions",
      title: "Conversions",
      component: "AnalyticsConversionsWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/analytics/overview",
    "/api/v1/analytics/funnels",
    "/api/v1/analytics/revenue",
  ],
  settingsRoute: "/tools/analytics/settings",
};

// ── AI Assistant Module ─────────────────────────────────────────────────────
const aiAssistantModule: ModuleDefinition = {
  slug: "ai-assistant",
  name: "AI Assistant",
  shortName: "AI",
  description:
    "AI-powered content, email, ads, SEO, reports, and image generation.",
  longDescription:
    "Multi-purpose AI assistant for content generation, email copy, ad creation, SEO optimization, report summaries, and image suggestions across all modules.",
  icon: Bot,
  accent: "amber",
  status: "active",
  requiredPlan: "professional",
  permissions: ["read", "write"],
  route: "/tools/ai-assistant",
  defaultRoute: "/tools/ai-assistant/overview",
  category: "ai",
  version: "1.0.0",
  isBeta: true,
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "AI usage, capabilities, history",
    },
    {
      slug: "content",
      label: "Content",
      icon: Pencil,
      description: "Blog posts, social captions, ad copy",
    },
    {
      slug: "email",
      label: "Email",
      icon: Mail,
      description: "Subject lines, body copy, send-time",
    },
    {
      slug: "ads",
      label: "Ads",
      icon: Megaphone,
      description: "Ad copy, audience suggestions",
    },
    {
      slug: "seo",
      label: "SEO",
      icon: Search,
      description: "Keywords, meta tags, content optimization",
    },
    {
      slug: "reports",
      label: "Reports",
      icon: BarChart3,
      description: "AI-generated insights and summaries",
    },
    {
      slug: "images",
      label: "Images",
      icon: Sparkles,
      description: "AI image generation for campaigns",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "AI model config, API keys",
    },
  ],
  widgets: [
    {
      id: "ai-usage",
      title: "AI Credits",
      component: "AIUsageWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: ["/api/v1/ai/generate", "/api/v1/ai/history", "/api/v1/ai/usage"],
  settingsRoute: "/tools/ai-assistant/settings",
};

// ── Automation Module ───────────────────────────────────────────────────────
const automationModule: ModuleDefinition = {
  slug: "automation",
  name: "Automation",
  shortName: "Automation",
  description:
    "Visual workflow builder with triggers, actions, conditions, and webhooks.",
  longDescription:
    "Cross-module automation platform with visual workflow builder, event-based triggers, conditional logic, delays, webhook integration, and execution history.",
  icon: Workflow,
  accent: "teal",
  status: "active",
  requiredPlan: "business",
  permissions: ["read", "write", "delete"],
  route: "/tools/automation",
  defaultRoute: "/tools/automation/overview",
  category: "ai",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Active workflows, execution stats",
    },
    {
      slug: "workflows",
      label: "Workflows",
      icon: Workflow,
      description: "Visual workflow builder",
    },
    {
      slug: "triggers",
      label: "Triggers",
      icon: Zap,
      description: "Event-based trigger configuration",
    },
    {
      slug: "actions",
      label: "Actions",
      icon: Send,
      description: "Email, WhatsApp, CRM, webhook actions",
    },
    {
      slug: "history",
      label: "History",
      icon: ClipboardList,
      description: "Execution log, success/failure tracking",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Webhook config, API connections",
    },
  ],
  widgets: [
    {
      id: "auto-active",
      title: "Active Workflows",
      component: "AutomationActiveWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "auto-executions",
      title: "Executions",
      component: "AutomationExecutionsWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/automation/workflows",
    "/api/v1/automation/triggers",
    "/api/v1/automation/history",
  ],
  settingsRoute: "/tools/automation/settings",
};

// ── Website Builder Module ──────────────────────────────────────────────────
const websiteBuilderModule: ModuleDefinition = {
  slug: "website-builder",
  name: "Website Builder",
  shortName: "Website",
  description: "Pages, themes, CMS, media library, navigation, and publishing.",
  longDescription:
    "Drag-and-drop website builder with theme gallery, CMS, media library, SEO settings per page, navigation builder, and domain management.",
  icon: Globe,
  accent: "rose",
  status: "active",
  requiredPlan: "business",
  permissions: ["read", "write", "delete"],
  route: "/tools/website-builder",
  defaultRoute: "/tools/website-builder/overview",
  category: "content",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Site stats, pages, recent changes",
    },
    {
      slug: "pages",
      label: "Pages",
      icon: FileText,
      description: "Page management, drag-drop builder",
    },
    {
      slug: "themes",
      label: "Themes",
      icon: Sparkles,
      description: "Theme gallery, customization",
    },
    {
      slug: "seo",
      label: "SEO",
      icon: Search,
      description: "On-page SEO settings",
    },
    {
      slug: "cms",
      label: "CMS",
      icon: Pencil,
      description: "Blog and content management",
    },
    {
      slug: "media",
      label: "Media",
      icon: Share2,
      description: "Media library, image optimization",
    },
    {
      slug: "navigation",
      label: "Navigation",
      icon: LayoutDashboard,
      description: "Menu builder, site structure",
    },
    {
      slug: "analytics",
      label: "Analytics",
      icon: LineChart,
      description: "Page-level analytics",
    },
    {
      slug: "publishing",
      label: "Publishing",
      icon: Globe,
      description: "Domain, SSL, deployment",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Site config, integrations",
    },
  ],
  widgets: [
    {
      id: "wb-pages",
      title: "Published Pages",
      component: "WBSitesWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/website-builder/pages",
    "/api/v1/website-builder/themes",
    "/api/v1/website-builder/media",
  ],
  settingsRoute: "/tools/website-builder/settings",
};

// ── Projects Module ─────────────────────────────────────────────────────────
const projectsModule: ModuleDefinition = {
  slug: "projects",
  name: "Projects",
  shortName: "Projects",
  description:
    "Project management with tasks, milestones, and team assignment.",
  longDescription:
    "Project management tool with task boards, milestones, team assignment, time tracking, and progress reporting.",
  icon: ClipboardList,
  accent: "lime",
  status: "active",
  requiredPlan: "starter",
  permissions: ["read", "write", "delete"],
  route: "/tools/projects",
  defaultRoute: "/tools/projects/overview",
  category: "productivity",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Project summary, milestones, progress",
    },
    {
      slug: "boards",
      label: "Boards",
      icon: ClipboardList,
      description: "Kanban task boards",
    },
    {
      slug: "tasks",
      label: "Tasks",
      icon: CalendarDays,
      description: "Task list, assignment, due dates",
    },
    {
      slug: "milestones",
      label: "Milestones",
      icon: Target,
      description: "Milestone tracking",
    },
    {
      slug: "team",
      label: "Team",
      icon: Users,
      description: "Team assignment, workload",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Project config",
    },
  ],
  widgets: [
    {
      id: "proj-active",
      title: "Active Projects",
      component: "ProjectsActiveWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/projects",
    "/api/v1/projects/tasks",
    "/api/v1/projects/milestones",
  ],
  settingsRoute: "/tools/projects/settings",
};

// ── Calendar Module ─────────────────────────────────────────────────────────
const calendarModule: ModuleDefinition = {
  slug: "calendar",
  name: "Calendar",
  shortName: "Calendar",
  description: "Shared calendar for campaigns, meetings, and deadlines.",
  longDescription:
    "Team calendar with campaign scheduling, meeting management, deadline tracking, and sync with external calendars.",
  icon: Calendar,
  accent: "fuchsia",
  status: "active",
  requiredPlan: "starter",
  permissions: ["read", "write"],
  route: "/tools/calendar",
  defaultRoute: "/tools/calendar/overview",
  category: "productivity",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Calendar",
      icon: Calendar,
      description: "Monthly/weekly/daily view",
    },
    {
      slug: "events",
      label: "Events",
      icon: CalendarDays,
      description: "Event list, create, edit",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Calendar sync, timezone",
    },
  ],
  widgets: [
    {
      id: "cal-upcoming",
      title: "Upcoming",
      component: "CalendarUpcomingWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: ["/api/v1/calendar/events"],
  settingsRoute: "/tools/calendar/settings",
};

// ── Invoices Module ─────────────────────────────────────────────────────────
const invoicesModule: ModuleDefinition = {
  slug: "invoices",
  name: "Invoices",
  shortName: "Invoices",
  description: "Invoice creation, payment tracking, and recurring billing.",
  longDescription:
    "Professional invoicing with payment tracking, recurring billing, expense management, and financial reporting.",
  icon: CreditCard,
  accent: "emerald",
  status: "active",
  requiredPlan: "business",
  permissions: ["read", "write", "delete", "billing"],
  route: "/tools/invoices",
  defaultRoute: "/tools/invoices/overview",
  category: "finance",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Invoice summary, revenue, pending",
    },
    {
      slug: "invoices",
      label: "Invoices",
      icon: FileText,
      description: "Create, edit, send invoices",
    },
    {
      slug: "payments",
      label: "Payments",
      icon: CreditCard,
      description: "Payment tracking, history",
    },
    {
      slug: "recurring",
      label: "Recurring",
      icon: Workflow,
      description: "Recurring billing setup",
    },
    {
      slug: "reports",
      label: "Reports",
      icon: BarChart3,
      description: "Revenue reports, outstanding",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "Invoice templates, tax config",
    },
  ],
  widgets: [
    {
      id: "inv-revenue",
      title: "Revenue",
      component: "InvoicesRevenueWidget",
      width: "sm",
      height: "sm",
    },
    {
      id: "inv-pending",
      title: "Pending",
      component: "InvoicesPendingWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/invoices",
    "/api/v1/invoices/payments",
    "/api/v1/invoices/recurring",
  ],
  settingsRoute: "/tools/invoices/settings",
};

// ── Knowledge Base Module ───────────────────────────────────────────────────
const knowledgeBaseModule: ModuleDefinition = {
  slug: "knowledge-base",
  name: "Knowledge Base",
  shortName: "KB",
  description: "Internal wiki, FAQ, and documentation for team and customers.",
  longDescription:
    "Knowledge management platform with wiki articles, FAQ builder, documentation hosting, and search functionality for both internal teams and external customers.",
  icon: FileText,
  accent: "slate",
  status: "active",
  requiredPlan: "professional",
  permissions: ["read", "write", "delete"],
  route: "/tools/knowledge-base",
  defaultRoute: "/tools/knowledge-base/overview",
  category: "content",
  version: "1.0.0",
  navigation: [
    {
      slug: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      description: "Articles, categories, search stats",
    },
    {
      slug: "articles",
      label: "Articles",
      icon: FileText,
      description: "Article management, rich editor",
    },
    {
      slug: "categories",
      label: "Categories",
      icon: ClipboardList,
      description: "Category organization",
    },
    {
      slug: "faq",
      label: "FAQ",
      icon: MessageSquareText,
      description: "FAQ builder",
    },
    {
      slug: "search",
      label: "Search",
      icon: Search,
      description: "Search analytics, popular queries",
    },
    {
      slug: "settings",
      label: "Settings",
      icon: Settings2,
      description: "KB config, public/private, branding",
    },
  ],
  widgets: [
    {
      id: "kb-articles",
      title: "Articles",
      component: "KBArticlesWidget",
      width: "sm",
      height: "sm",
    },
  ],
  apis: [
    "/api/v1/knowledge-base/articles",
    "/api/v1/knowledge-base/categories",
    "/api/v1/knowledge-base/search",
  ],
  settingsRoute: "/tools/knowledge-base/settings",
};

// ── Register All Modules ────────────────────────────────────────────────────
export function initializeModuleRegistry(): void {
  registerModule(whatsappModule);
  registerModule(emailModule);
  registerModule(crmModule);
  registerModule(seoModule);
  registerModule(googleAdsModule);
  registerModule(metaAdsModule);
  registerModule(socialMediaModule);
  registerModule(analyticsModule);
  registerModule(aiAssistantModule);
  registerModule(automationModule);
  registerModule(websiteBuilderModule);
  registerModule(projectsModule);
  registerModule(calendarModule);
  registerModule(invoicesModule);
  registerModule(knowledgeBaseModule);
}

// Auto-initialize on import
initializeModuleRegistry();

// Export for direct access
export const ALL_MODULE_DEFINITIONS = [
  whatsappModule,
  emailModule,
  crmModule,
  seoModule,
  googleAdsModule,
  metaAdsModule,
  socialMediaModule,
  analyticsModule,
  aiAssistantModule,
  automationModule,
  websiteBuilderModule,
  projectsModule,
  calendarModule,
  invoicesModule,
  knowledgeBaseModule,
];
