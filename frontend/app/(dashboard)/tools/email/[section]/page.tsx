import { notFound } from "next/navigation";
import EmailOverview from "@/components/email/sections/EmailOverview";
import EmailContacts from "@/components/email/sections/EmailContacts";
import EmailCampaigns from "@/components/email/sections/EmailCampaigns";
import EmailAutomations from "@/components/email/sections/EmailAutomations";
import EmailTemplates from "@/components/email/sections/EmailTemplates";
import EmailReports from "@/components/email/sections/EmailReports";
import EmailSettings from "@/components/email/sections/EmailSettings";

const sectionComponents: Record<string, React.ComponentType> = {
  overview: EmailOverview,
  contacts: EmailContacts,
  campaigns: EmailCampaigns,
  automations: EmailAutomations,
  templates: EmailTemplates,
  reports: EmailReports,
  settings: EmailSettings,
};

export default async function EmailSectionPage({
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
