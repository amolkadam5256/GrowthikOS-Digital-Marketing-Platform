import { FileText } from "lucide-react";
import { Eyebrow, GhostCta } from "../ui";

const reports = ["SEO reports", "Ads reports", "Marketing overview", "Executive summary", "White-label client reports"];

export function ReportingSection() {
  return (
    <section className="border-y border-border bg-card py-16 sm:py-24">
      <div className="container-enterprise grid items-center gap-12 lg:grid-cols-2">
        <div>
          <Eyebrow>Reporting</Eyebrow>
          <h2 className="heading-section text-foreground">Reports your clients will actually read</h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            Add your own logo, choose the numbers that matter, and share the same clean layout every month.
          </p>
          <ul className="mt-8 divide-y divide-border border-y border-border">
            {reports.map((report) => (
              <li key={report} className="flex items-center gap-3 py-3 text-sm font-medium">
                <FileText className="h-4 w-4 text-primary-400" aria-hidden="true" /> {report}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <GhostCta href="/products/analytics">See reporting</GhostCta>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-background p-6 sm:p-8" role="img" aria-label="Sample monthly client report">
          <div className="flex items-start justify-between border-b border-border pb-5">
            <div>
              <p className="heading-card">Monthly marketing report</p>
              <p className="mt-1 text-sm text-muted-foreground">Sample client</p>
            </div>
            <span className="rounded-lg border border-dashed border-input px-3 py-2 text-xs text-muted-foreground">Your logo</span>
          </div>
          <dl className="grid grid-cols-3 gap-4 py-6">
            {[["Leads", "312"], ["Cost per lead", "₹268"], ["Top 10 keywords", "41"]].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex h-32 items-end gap-2">
            {[35, 42, 40, 55, 52, 63, 60, 72, 70, 81, 78, 92].map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-primary" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
