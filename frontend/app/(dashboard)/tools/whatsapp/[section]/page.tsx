import { notFound } from "next/navigation";
import WhatsAppOverview from "@/components/whatsapp/sections/WhatsAppOverview";
import WhatsAppInbox from "@/components/whatsapp/sections/WhatsAppInbox";
import WhatsAppContacts from "@/components/whatsapp/sections/WhatsAppContacts";
import WhatsAppBroadcasts from "@/components/whatsapp/sections/WhatsAppBroadcasts";
import WhatsAppTemplates from "@/components/whatsapp/sections/WhatsAppTemplates";
import WhatsAppChatbotFlows from "@/components/whatsapp/sections/WhatsAppChatbotFlows";
import WhatsAppReports from "@/components/whatsapp/sections/WhatsAppReports";
import WhatsAppSettings from "@/components/whatsapp/sections/WhatsAppSettings";
import WhatsAppSetup from "@/components/whatsapp/sections/WhatsAppSetup";
import WhatsAppGroups from "@/components/whatsapp/sections/WhatsAppGroups";
import WhatsAppQuickReplies from "@/components/whatsapp/sections/WhatsAppQuickReplies";
import WhatsAppKeywords from "@/components/whatsapp/sections/WhatsAppKeywords";
import WhatsAppPipeline from "@/components/whatsapp/sections/WhatsAppPipeline";
import WhatsAppTasks from "@/components/whatsapp/sections/WhatsAppTasks";

const sectionComponents: Record<string, React.ComponentType> = {
  overview: WhatsAppOverview,
  setup: WhatsAppSetup,
  groups: WhatsAppGroups,
  "quick-replies": WhatsAppQuickReplies,
  keywords: WhatsAppKeywords,
  pipeline: WhatsAppPipeline,
  tasks: WhatsAppTasks,
  inbox: WhatsAppInbox,
  contacts: WhatsAppContacts,
  campaigns: WhatsAppBroadcasts,
  templates: WhatsAppTemplates,
  automations: WhatsAppChatbotFlows,
  reports: WhatsAppReports,
  settings: WhatsAppSettings,
};

export default async function WhatsAppSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const Component = sectionComponents[section];

  if (!Component) {
    notFound();
  }

  return <Component />;
}
