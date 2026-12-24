import { redirect } from "next/navigation";

import { defaultToolSection, getTool } from "@/features/tools/toolRegistry";

export default async function ToolIndexPage({
  params,
}: {
  params: Promise<{ tool: string }>;
}) {
  const { tool: toolSlug } = await params;
  const tool = getTool(toolSlug);

  if (!tool) {
    redirect("/dashboard");
  }

  redirect(`/tools/${tool.slug}/${defaultToolSection(tool)}`);
}
