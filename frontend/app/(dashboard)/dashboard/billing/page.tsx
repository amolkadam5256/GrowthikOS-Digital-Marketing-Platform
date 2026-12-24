"use client";

import { ErrorNote } from "@/components/shared/ErrorNote";
import { EmptyState, StatCard } from "@/components/shared/PageHeader";
import { useApi } from "@/hooks/useApi";
import { formatINR } from "@/lib/pricing";
import { billingAdmin } from "@/services/billingService";

const load = async () => {
  const [stats, revenue, transactions] = await Promise.all([
    billingAdmin.getStats(),
    billingAdmin.getRevenue(),
    billingAdmin.getTransactions(),
  ]);
  return { stats, revenue, transactions };
};

export default function BillingAdminPage() {
  const { data, error, loading } = useApi(load);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading-app text-foreground">Billing admin</h1>
        <p className="mt-1 text-sm text-muted-foreground">Revenue and subscriptions across all customers. Platform admins only.</p>
      </div>
      <ErrorNote>{error}</ErrorNote>
      {loading && <p role="status" className="text-sm text-muted-foreground">Loading...</p>}
      {data && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Monthly recurring revenue" value={formatINR(data.revenue.mrr)} />
            <StatCard label="Total revenue" value={formatINR(data.stats.total_revenue)} />
            <StatCard label="Awaiting payment" value={formatINR(data.stats.pending_revenue)} detail={`${data.stats.overdue_invoices} overdue invoices`} />
            <StatCard label="Active subscriptions" value={data.stats.active_subscriptions.toLocaleString()} detail={`${data.stats.trialing_subscriptions} on trial`} />
          </section>
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <h2 className="heading-card border-b border-border p-4 text-foreground">Transactions</h2>
            {data.transactions.length === 0 ? (
              <EmptyState className="py-10" title="No transactions yet" />
            ) : (
              <ul className="divide-y divide-border">
                {data.transactions.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                    <span className="text-foreground">{item.description ?? item.type}</span>
                    <span className="text-muted-foreground">
                      {new Date(item.created_at).toLocaleDateString()}, {item.status}
                    </span>
                    <span className="font-semibold text-foreground">{formatINR(item.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
