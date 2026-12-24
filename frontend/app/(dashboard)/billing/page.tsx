"use client";

import { useState } from "react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { EmptyState, StatCard } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useApi } from "@/hooks/useApi";
import { formatINR } from "@/lib/pricing";
import { getUserOrganizations } from "@/services/authService";
import { billingDashboard, billingPlans, invoices, subscriptions, type BillingPlan } from "@/services/billingService";

const load = async () => {
  const [overview, plans, invoiceList, orgs] = await Promise.all([
    billingDashboard.get(),
    billingPlans.list(),
    invoices.list(),
    getUserOrganizations(),
  ]);
  return { overview, plans, invoiceList, org: orgs[0] };
};

const usageLabels: Record<string, string> = {
  api_calls: "API calls",
  ai_tokens: "AI credits",
  email_sends: "Emails",
  whatsapp_messages: "WhatsApp messages",
};

const date = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";

export default function BillingPage() {
  const { data, error, loading, reload } = useApi(load);
  const [yearly, setYearly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      reload();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const subscription = data?.overview.subscription ?? null;
  const live = subscription !== null && subscription.status !== "canceled";
  const currentPlan = live ? data?.overview.current_plan : null;

  const handleCancel = () => {
    if (subscription && window.confirm("Cancel your plan?")) run(() => subscriptions.cancel(subscription.id));
  };

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <h1 className="heading-app text-foreground">Billing</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your plan, usage and invoices.</p>
      </div>
      <ErrorNote>{actionError ?? error}</ErrorNote>
      {loading && <p role="status" className="text-sm text-muted-foreground">Loading billing...</p>}

      {data && (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Current plan"
              value={currentPlan?.name ?? "No plan"}
              detail={live ? `${subscription.status}, until ${date(subscription.current_period_end)}` : "Pick a plan below"}
            />
            <StatCard label="Paid so far" value={formatINR(data.overview.total_spent)} />
            <StatCard label="Amount due" value={formatINR(data.overview.outstanding_amount)} />
          </section>

          {live && data.overview.usage.length > 0 && (
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="heading-card text-foreground">Usage this month</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                {data.overview.usage.filter((item) => item.limit > 0).map((item) => {
                  const label = usageLabels[item.metric] ?? item.metric;
                  return (
                    <div key={item.metric}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-foreground">{label}</span>
                        <span className="text-muted-foreground">
                          {item.used.toLocaleString()} of {item.limit.toLocaleString()}
                        </span>
                      </div>
                      <Progress value={Math.min(100, item.percentage)} aria-label={label} />
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="heading-card text-foreground">Plans</h2>
              <div className="flex gap-2">
                <Button size="sm" variant={yearly ? "outline" : "default"} aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</Button>
                <Button size="sm" variant={yearly ? "default" : "outline"} aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly</Button>
              </div>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Online payment is not connected yet, so paid plans cannot be bought here.
            </p>
            {data.plans.length === 0 ? (
              <EmptyState className="py-10" title="No plans have been added yet" />
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {data.plans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    yearly={yearly}
                    current={currentPlan?.id === plan.id}
                    onChoose={
                      !live && data.org && plan.price_monthly === 0 && plan.price_yearly === 0
                        ? () => run(() => subscriptions.create({ org_id: data.org.id, plan_id: plan.id }))
                        : undefined
                    }
                    busy={busy}
                  />
                ))}
              </div>
            )}
            {live && (
              <Button className="mt-4" size="sm" variant="outline" disabled={busy} onClick={handleCancel}>Cancel plan</Button>
            )}
          </section>

          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <h2 className="heading-card border-b border-border p-4 text-foreground">Invoices</h2>
            {data.invoiceList.length === 0 ? (
              <EmptyState className="py-10" title="No invoices yet" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-foreground">
                  <thead className="text-xs text-muted-foreground">
                    <tr className="border-b border-border">
                      {["Invoice", "Date", "Total", "Due", "Status"].map((label) => (
                        <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.invoiceList.map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="px-4 py-3">{invoice.invoice_number}</td>
                        <td className="px-4 py-3">{date(invoice.issue_date)}</td>
                        <td className="px-4 py-3">{formatINR(invoice.total_amount)}</td>
                        <td className="px-4 py-3">{formatINR(invoice.amount_due)}</td>
                        <td className="px-4 py-3"><Badge variant="outline">{invoice.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function PlanCard({ plan, yearly, current, onChoose, busy }: {
  plan: BillingPlan;
  yearly: boolean;
  current: boolean;
  onChoose?: () => void;
  busy: boolean;
}) {
  return (
    <article className="flex flex-col rounded-xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground">{plan.name}</h3>
      <p className="mt-2 text-xl font-semibold text-foreground">
        {formatINR(yearly ? plan.price_yearly : plan.price_monthly)}
        <span className="text-sm font-normal text-muted-foreground">/{yearly ? "year" : "month"}</span>
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
      <ul className="mb-5 mt-4 space-y-1 text-sm text-muted-foreground">
        <li>{plan.whatsapp_limit.toLocaleString()} WhatsApp messages/month</li>
        <li>{plan.email_limit.toLocaleString()} emails/month</li>
        {plan.ai_credits_limit > 0 && <li>{plan.ai_credits_limit.toLocaleString()} AI credits</li>}
      </ul>
      <Button size="sm" variant="outline" className="mt-auto w-full" disabled={!onChoose || busy} onClick={onChoose}>
        {current ? "Current plan" : onChoose ? "Choose plan" : "Not available"}
      </Button>
    </article>
  );
}
