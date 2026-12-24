import { ModuleContentLayout } from "@/components/dashboard/ModuleContentLayout";

export default function WhatsAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ModuleContentLayout moduleSlug="whatsapp">{children}</ModuleContentLayout>;
}
