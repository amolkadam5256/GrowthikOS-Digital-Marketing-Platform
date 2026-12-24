import { ModuleContentLayout } from "@/components/dashboard/ModuleContentLayout";

export default function EmailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ModuleContentLayout moduleSlug="email">{children}</ModuleContentLayout>;
}
