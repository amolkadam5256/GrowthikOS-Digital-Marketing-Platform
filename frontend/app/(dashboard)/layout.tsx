import type { Metadata } from "next";
import DashboardAuthGuard from "@/components/dashboard/DashboardAuthGuard";
import { GrowthikAppShell } from "@/components/dashboard/GrowthikAppShell";

export const metadata: Metadata = {
  title: "Workspace",
  description: "Authenticated GrowthikOS dashboard for customers and admins.",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardAuthGuard>
      <GrowthikAppShell>{children}</GrowthikAppShell>
    </DashboardAuthGuard>
  );
}
