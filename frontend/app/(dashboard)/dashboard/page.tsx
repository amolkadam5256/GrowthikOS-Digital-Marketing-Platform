import Link from "next/link";
import {
  ArrowRight,
  BadgeIndianRupee,
  CheckCircle2,
  LockKeyhole,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { allTools, appStats, dashboardInsights } from "@/features/tools/toolRegistry";

export const metadata = {
  title: "Dashboard",
  description: "GrowthikOS operating-system dashboard and tool selector.",
};

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="rounded-lg border border-border bg-muted p-6 shadow-2xl sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-300">
            Overview
          </p>
          <h1 className="heading-app text-foreground mt-3 max-w-4xl">
            Choose a tool, inspect usage, and keep every growth workflow moving.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            See your usage, insights and every tool in one place.
          </p>
        </div>

        <aside className="rounded-lg border border-border bg-background/70 p-5 shadow-xl">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-400/15 text-primary-300">
              <BadgeIndianRupee className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="heading-card text-foreground">Plan usage</h2>
              <p className="text-sm text-muted-foreground">Sample usage this month</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <Quota label="WhatsApp messages" value="68%" />
            <Quota label="Email sends" value="42%" />
            <Quota label="Automation runs" value="31%" />
          </div>
        </aside>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {appStats.map((stat) => (
          <article key={stat.label} className="rounded-lg border border-border bg-muted p-5 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-muted-foreground">{stat.label}</p>
                <p className="mt-1.5 text-xl font-semibold text-foreground">{stat.value}</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary-300">
                <stat.icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{stat.detail}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="rounded-lg border border-border bg-muted p-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="heading-card text-foreground">All tools</h2>
              <p className="mt-1 text-sm text-muted-foreground">Open active tools or upgrade locked modules.</p>
            </div>
            <Link href="/billing" className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent">
              Upgrade plan
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {allTools.map((tool) => {
              const locked = tool.status === "locked";
              const href = locked ? "/billing" : `/tools/${tool.slug}`;
              return (
                <article key={tool.slug} className={`rounded-lg border p-5 shadow-lg ${
                  locked ? "border-border bg-background/70 opacity-75" : "border-border bg-card/70"
                }`}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-lg bg-card/8 text-primary-300">
                      <tool.icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold uppercase ${
                      locked ? "bg-muted text-muted-foreground" : "bg-primary-400/10 text-primary-300"
                    }`}>
                      {locked ? <LockKeyhole className="h-3 w-3" aria-hidden="true" /> : <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                      {tool.status}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-foreground">{tool.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{tool.description}</p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-border bg-black/20 p-3">
                      <p className="text-xs font-bold text-muted-foreground">Usage</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">{tool.usage}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-black/20 p-3">
                      <p className="text-xs font-bold text-muted-foreground">Status</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">{tool.health}</p>
                    </div>
                  </div>
                  <Link
                    href={href}
                    className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                      locked ? "border border-border bg-card text-foreground hover:bg-accent" : "bg-primary text-white"
                    }`}
                  >
                    {locked ? "Upgrade to unlock" : "Open tool"}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>

        <aside className="rounded-lg border border-border bg-muted p-5 shadow-xl">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary-300">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="heading-card text-foreground">AI insights</h2>
              <p className="text-sm text-muted-foreground">Cross-tool recommendations.</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {dashboardInsights.map((insight) => (
              <div key={insight.title} className="rounded-lg border border-border bg-background/70 p-4">
                <div className="flex items-center gap-2">
                  <insight.icon className="h-4 w-4 text-primary-300" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-foreground">{insight.title}</h3>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{insight.body}</p>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </main>
  );
}

function Quota({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-muted-foreground">{label}</span>
        <span className="font-semibold text-foreground">{value}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-sm bg-muted">
        <div className="h-full rounded-lg bg-primary-400" style={{ width: value }} />
      </div>
    </div>
  );
}
