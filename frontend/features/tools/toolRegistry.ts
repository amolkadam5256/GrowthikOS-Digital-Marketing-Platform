import {
  BarChart3,
  Bot,
  Contact,
  FileText,
  Inbox,
  KeyRound,
  ListChecks,
  ListTodo,
  MessageSquareReply,
  SquareKanban,
  UsersRound,
  LayoutDashboard,
  LockKeyhole,
  Mail,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  Send,
  Settings2,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type ToolStatus = "active" | "locked" | "setup";

export type ToolSection = {
  slug: string;
  label: string;
  description: string;
  icon: LucideIcon;
};

export type ToolDefinition = {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  status: ToolStatus;
  usage: string;
  health: string;
  accent: string;
  icon: LucideIcon;
  sections: ToolSection[];
};

export const allTools: ToolDefinition[] = [
  {
    slug: "whatsapp",
    name: "WhatsApp Automation",
    shortName: "WhatsApp",
    description: "Inbox, broadcasts, templates, chatbot flows, and delivery analytics.",
    status: "active",
    usage: "42,860 messages",
    health: "96.8% delivery",
    accent: "emerald",
    icon: MessageCircle,
    sections: [
      { slug: "overview", label: "Overview", description: "Message volume, delivery health, response rate, and automation status.", icon: LayoutDashboard },
      { slug: "setup", label: "Start here", description: "Simple steps to get ready.", icon: ListChecks },
      { slug: "inbox", label: "Inbox", description: "Two-way customer conversations with assignment and reply states.", icon: Inbox },
      { slug: "contacts", label: "Contacts", description: "WhatsApp contacts, tags, segments, import, and export controls.", icon: Contact },
      { slug: "groups", label: "Groups", description: "Sort contacts into groups.", icon: UsersRound },
      { slug: "quick-replies", label: "Quick replies", description: "Saved answers for your team.", icon: MessageSquareReply },
      { slug: "campaigns", label: "Broadcasts", description: "Create, schedule, and monitor bulk WhatsApp campaigns.", icon: Send },
      { slug: "templates", label: "Templates", description: "Meta template approval status, categories, variables, and quality notes.", icon: MessageSquareText },
      { slug: "keywords", label: "Keywords", description: "Answers for certain words.", icon: KeyRound },
      { slug: "automations", label: "Chatbot Flows", description: "Rule-based auto replies and conversation journeys.", icon: Workflow },
      { slug: "pipeline", label: "Pipeline", description: "Sales from first talk to won.", icon: SquareKanban },
      { slug: "tasks", label: "Tasks", description: "Your own to-do list.", icon: ListTodo },
      { slug: "reports", label: "Reports", description: "Delivery, read, failed, response, and campaign performance reports.", icon: BarChart3 },
      { slug: "settings", label: "Settings", description: "Business number, webhook status, API connection, and profile details.", icon: Settings2 },
    ],
  },
  {
    slug: "email",
    name: "Email Marketing",
    shortName: "Email",
    description: "Lists, campaigns, drips, templates, deliverability, and analytics.",
    status: "active",
    usage: "118,420 emails",
    health: "38.4% open rate",
    accent: "sky",
    icon: Mail,
    sections: [
      { slug: "overview", label: "Overview", description: "Email volume, open rate, click rate, bounce rate, and revenue touchpoints.", icon: LayoutDashboard },
      { slug: "contacts", label: "Contacts", description: "Subscribers, lists, segments, consent state, and CSV operations.", icon: Users },
      { slug: "campaigns", label: "Campaigns", description: "Create blasts, schedule sends, and inspect engagement history.", icon: Megaphone },
      { slug: "automations", label: "Automations", description: "Welcome series, drip sequences, and behavior-triggered journeys.", icon: Workflow },
      { slug: "templates", label: "Templates", description: "Saved email layouts, reusable blocks, and brand-ready templates.", icon: FileText },
      { slug: "reports", label: "Reports", description: "Deliverability, engagement, link clicks, unsubscribes, and bounce trends.", icon: BarChart3 },
      { slug: "settings", label: "Settings", description: "SPF, DKIM, DMARC, sender identity, unsubscribe branding, and provider keys.", icon: Settings2 },
    ],
  },
  {
    slug: "crm",
    name: "CRM",
    shortName: "CRM",
    description: "Pipeline, contacts, tasks, and customer lifecycle management.",
    status: "locked",
    usage: "Upgrade required",
    health: "Pro plan",
    accent: "violet",
    icon: Users,
    sections: [],
  },
  {
    slug: "ai-assistant",
    name: "AI Assistant",
    shortName: "AI",
    description: "Campaign ideas, replies, summaries, and recommendations across tools.",
    status: "setup",
    usage: "Connect data",
    health: "Setup needed",
    accent: "amber",
    icon: Bot,
    sections: [],
  },
];

export function getTool(slug: string) {
  return allTools.find((tool) => tool.slug === slug);
}

export function getToolSection(tool: ToolDefinition, sectionSlug: string) {
  return tool.sections.find((section) => section.slug === sectionSlug);
}

export function defaultToolSection(tool: ToolDefinition) {
  return tool.sections[0]?.slug ?? "overview";
}

export function lockedToolIcon() {
  return LockKeyhole;
}
