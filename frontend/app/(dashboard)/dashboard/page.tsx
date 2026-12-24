import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LiveStats } from "@/components/dashboard/LiveStats";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { allTools } from "@/features/tools/toolRegistry";

export const metadata = {
  title: "Dashboard",
  description: "Your marketing totals and every tool in one place.",
};

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your totals and every tool in one place.</p>
      </div>

      <LiveStats />

      <section>
        <h2 className="heading-card text-foreground">Tools</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {allTools.map((tool) => {
            const active = tool.status === "active";
            return (
              <article key={tool.slug} className="flex flex-col rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary-400">
                    <tool.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {!active && <Badge variant="outline">Coming soon</Badge>}
                </div>
                <h3 className="mt-3 text-base font-semibold text-foreground">{tool.name}</h3>
                <p className="mb-4 mt-1 text-sm text-muted-foreground">{tool.description}</p>
                {active && (
                  <Button asChild size="sm" className="mt-auto self-start">
                    <Link href={`/tools/${tool.slug}`}>
                      {`Open ${tool.shortName}`} <ArrowRight className="ms-1 h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
