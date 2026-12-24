"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, CreditCard, Mail, MessageCircle, Settings, UserPlus, Users } from "lucide-react";
import { ProfileReminder } from "@/components/dashboard/ProfileReminder";
import { LiveStats } from "@/components/dashboard/LiveStats";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/useApi";
import { dashboardService } from "@/services/dashboardService";
import { useAuthStore } from "@/store";

const OnboardingChecklist = dynamic(
  () => import("@/components/dashboard/OnboardingChecklist").then((m) => m.OnboardingChecklist),
  { ssr: false },
);

const quickActions = [
  { label: "New broadcast", icon: MessageCircle, href: "/tools/whatsapp/campaigns" },
  { label: "New campaign", icon: Mail, href: "/tools/email/campaigns" },
  { label: "Add contact", icon: Users, href: "/tools/email/contacts" },
  { label: "Invite team", icon: UserPlus, href: "/dashboard/team" },
  { label: "Billing", icon: CreditCard, href: "/billing" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

export default function HomePage() {
  const name = useAuthStore((state) => state.user?.name)?.split(" ")[0];

  return (
    <div className="space-y-6">
      <ProfileReminder />
      <OnboardingChecklist />

      <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="heading-app text-foreground">Welcome back{name ? `, ${name}` : ""}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Here is where your marketing stands today.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard">
            Open dashboard <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </section>

      <LiveStats />

      <section>
        <h2 className="heading-card mb-4 text-foreground">Quick actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 text-center transition hover:border-primary/30 hover:bg-accent"
            >
              <action.icon className="h-6 w-6 text-primary-400" aria-hidden="true" />
              <span className="text-xs font-medium text-foreground">{action.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentActivity />
        <Tasks />
      </div>
    </div>
  );
}

function RecentActivity() {
  const { data, error, loading } = useApi(dashboardService.listActivities);
  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-6">
      <h2 className="heading-card text-foreground">Recent activity</h2>
      <ErrorNote>{error}</ErrorNote>
      {data?.length ? (
        <ul className="divide-y divide-border">
          {data.map((item) => (
            <li key={item.id} className="py-3 text-sm text-foreground">
              {item.description}
              {item.created_at && (
                <span className="block text-xs text-muted-foreground">{new Date(item.created_at).toLocaleString()}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        !error && <p className="text-sm text-muted-foreground">{loading ? "Loading..." : "No activity yet."}</p>
      )}
    </section>
  );
}

function Tasks() {
  const { data, error, loading, reload } = useApi(dashboardService.listTasks);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const run = async (action: () => Promise<unknown>) => {
    setSaving(true);
    setSaveError(null);
    try {
      await action();
      reload();
      return true;
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Could not save the task.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run(() => dashboardService.createTask(title.trim(), due))) {
      setTitle("");
      setDue("");
    }
  };

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-6">
      <h2 className="heading-card text-foreground">Tasks</h2>
      <ErrorNote>{saveError ?? error}</ErrorNote>
      <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
        <Input
          aria-label="New task"
          placeholder="Add a task"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-w-40 flex-1"
        />
        <Input aria-label="Due date" type="date" value={due} onChange={(e) => setDue(e.target.value)} className="w-40" />
        <Button type="submit" disabled={saving}>Add</Button>
      </form>
      {data?.length ? (
        <ul className="divide-y divide-border">
          {data.map((task) => (
            <li key={task.id} className="flex items-center gap-3 py-3 text-sm">
              <span className="flex-1 text-foreground">{task.title}</span>
              {task.due_date && <span className="text-xs text-muted-foreground">Due {task.due_date}</span>}
              <Button
                size="sm"
                variant="outline"
                disabled={saving}
                aria-label={`Mark "${task.title}" as done`}
                onClick={() => run(() => dashboardService.completeTask(task.id))}
              >
                Done
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        !error && <p className="text-sm text-muted-foreground">{loading ? "Loading..." : "Nothing to do. Add your first task."}</p>
      )}
    </section>
  );
}
