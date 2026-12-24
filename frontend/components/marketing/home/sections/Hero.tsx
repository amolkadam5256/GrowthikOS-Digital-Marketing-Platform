import { CheckCircle2, LayoutDashboard, LineChart, Mail, Search, Sparkles, Users } from "lucide-react";
import { GhostCta, PrimaryCta } from "../ui";

export type HeroCopy = { title: string; description: string; cta: string };

const defaultCopy: HeroCopy = {
  title: "The AI-powered business operating system",
  description:
    "Build websites, manage SEO, run ads, automate workflows and send white-label reports, all from one platform guided by AI agents.",
  cta: "Start free trial",
};

const kpis = [
  { label: "Leads", value: "1,284", change: "+12%" },
  { label: "Ad spend", value: "₹84,200", change: "-6%" },
  { label: "Organic visits", value: "18,930", change: "+9%" },
];

const nav = [
  { icon: LayoutDashboard, label: "Overview" },
  { icon: Search, label: "SEO" },
  { icon: LineChart, label: "Ads" },
  { icon: Mail, label: "Email" },
  { icon: Users, label: "CRM" },
];

export function Hero({ copy = defaultCopy }: { copy?: HeroCopy }) {
  return (
    <section className="relative overflow-hidden bg-background pt-16 text-foreground lg:pt-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary-500/15 via-background to-background" />
      <div className="container-enterprise relative">
        <div className="animate-slide-up text-center">
          <h1 className="heading-hero mx-auto max-w-4xl text-foreground">{copy.title}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            {copy.description}
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <PrimaryCta href="/signup">{copy.cta}</PrimaryCta>
            <GhostCta href="/contact">Book a demo</GhostCta>
          </div>
          <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {["No credit card required", "14-day free trial", "Cancel anytime"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary-400" aria-hidden="true" /> {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-slide-up relative mt-14 pb-16 sm:pb-24">
          <DashboardPreview />
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Dashboard preview with sample data
          </p>
        </div>
      </div>
    </section>
  );
}

function DashboardPreview() {
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl md:grid-cols-[168px_1fr]">
      <div className="hidden border-r border-border p-4 md:block">
        <p className="px-2 text-xs text-muted-foreground">Workspace</p>
        <ul className="mt-3 space-y-1 text-sm">
          {nav.map((item, i) => (
            <li
              key={item.label}
              className={
                i === 0
                  ? "flex items-center gap-2.5 rounded-lg bg-primary/15 px-2 py-2 font-medium text-foreground"
                  : "flex items-center gap-2.5 rounded-lg px-2 py-2 text-muted-foreground"
              }
            >
              <item.icon className="h-4 w-4" aria-hidden="true" /> {item.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {kpis.map((kpi) => (
              <div key={kpi.label} className="rounded-xl border border-border bg-background p-3 sm:p-4">
                <p className="truncate text-xs text-muted-foreground">{kpi.label}</p>
                <p className="mt-1 text-sm font-semibold tabular-nums sm:text-xl">{kpi.value}</p>
                <p className="mt-0.5 text-xs text-success">{kpi.change}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-center justify-between text-sm">
              <p className="font-medium">Leads this quarter</p>
              <p className="text-xs text-muted-foreground">Last 12 weeks</p>
            </div>
            <svg viewBox="0 0 480 150" className="mt-4 w-full" role="img" aria-label="Sample chart: leads rising over 12 weeks">
              <defs>
                <linearGradient id="hero-area" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="var(--primary)" stopOpacity="0.4" />
                  <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[30, 70, 110].map((y) => (
                <line key={y} x1="0" x2="480" y1={y} y2={y} stroke="var(--border)" />
              ))}
              <path d="M0 122 L44 114 L87 118 L131 98 L175 102 L218 84 L262 88 L305 66 L349 58 L393 62 L436 38 L480 26 V150 H0 Z" fill="url(#hero-area)" />
              <path d="M0 122 L44 114 L87 118 L131 98 L175 102 L218 84 L262 88 L305 66 L349 58 L393 62 L436 38 L480 26" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-background">
          <video
            className="h-40 w-full object-cover lg:h-44"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
          >
            <source src="/robot-mascot.mp4" type="video/mp4" />
          </video>
          <div className="p-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <Sparkles className="h-4 w-4 text-primary-400" aria-hidden="true" /> Growthik AI
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Search ads bring your cheapest leads this week. Move 10% of the Meta budget across?
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
