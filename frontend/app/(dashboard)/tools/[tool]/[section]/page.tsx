import { ToolWorkspace } from "@/features/tools/ToolWorkspace";

export default async function ToolSectionPage({
  params,
}: {
  params: Promise<{ tool: string; section: string }>;
}) {
  const { tool, section } = await params;

  return <ToolWorkspace toolSlug={tool} sectionSlug={section} />;
}
