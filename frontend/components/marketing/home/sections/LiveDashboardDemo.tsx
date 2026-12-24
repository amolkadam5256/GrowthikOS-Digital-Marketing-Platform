import { Section } from "../ui";

const weeks = [40, 48, 45, 62, 55, 74, 70, 88];
const sources = [
  { name: "Organic search", share: 46 },
  { name: "Paid ads", share: 31 },
  { name: "Social", share: 15 },
  { name: "Direct", share: 8 },
];
const views = ["Funnel", "Traffic", "Revenue", "ROAS", "Conversion", "Retention", "Cohorts", "Heatmaps"];

export function LiveDashboardDemo() {
  return (
    <Section
      tone="card"
      title="See every channel on one screen"
      copy="Ads, search, email and sales in the same dashboard, so you can compare them without a spreadsheet."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <figure className="rounded-xl border border-border bg-background p-6 lg:col-span-2">
          <figcaption className="flex items-center justify-between">
            <span className="heading-card">Leads per week</span>
            <span className="text-xs text-muted-foreground">Sample data</span>
          </figcaption>
          <div className="mt-8 flex h-56 items-end gap-2 sm:gap-4">
            {weeks.map((height, i) => (
              <div key={i} className="flex h-full flex-1 flex-col justify-end gap-2">
                <div className="rounded-t bg-primary" style={{ height: `${height}%` }} />
                <span className="text-center text-xs text-muted-foreground">W{i + 1}</span>
              </div>
            ))}
          </div>
        </figure>
        <figure className="rounded-xl border border-border bg-background p-6">
          <figcaption className="flex items-center justify-between">
            <span className="heading-card">Where leads come from</span>
            <span className="text-xs text-muted-foreground">Sample data</span>
          </figcaption>
          <ul className="mt-8 space-y-6">
            {sources.map((source) => (
              <li key={source.name}>
                <div className="flex justify-between text-sm">
                  <span>{source.name}</span>
                  <span className="tabular-nums text-muted-foreground">{source.share}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-surface-strong">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${source.share}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </figure>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Views you can add: {views.join(", ")}.
      </p>
    </Section>
  );
}
