"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Workflow,
  Plus,
  Users,
  Mail,
  Clock,
  Target,
  Zap,
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  GitBranch,
  ShoppingBag,
  Gift,
  Calendar,
  TrendingUp,
  Settings2,
} from "lucide-react";

type Automation = {
  id: string;
  name: string;
  description: string;
  status: "active" | "paused" | "draft";
  trigger: string;
  steps: AutomationStep[];
  enrolled: number;
  completed: number;
  today: number;
  revenue: string;
};

type AutomationStep = {
  id: string;
  type: "trigger" | "email" | "delay" | "condition" | "action";
  label: string;
  detail: string;
  icon: typeof Zap;
};

const automations: Automation[] = [
  {
    id: "1",
    name: "Welcome Series",
    description: "5-step onboarding sequence for new subscribers",
    status: "active",
    trigger: "Subscriber joins 'Newsletter' list",
    steps: [
      { id: "s1", type: "trigger", label: "List Join", detail: "Newsletter list", icon: Users },
      { id: "s2", type: "email", label: "Welcome Email", detail: "Sent immediately", icon: Mail },
      { id: "s3", type: "delay", label: "Wait 2 Days", detail: "48 hour delay", icon: Clock },
      { id: "s4", type: "email", label: "Getting Started Guide", detail: "Tips & best practices", icon: Mail },
      { id: "s5", type: "delay", label: "Wait 3 Days", detail: "72 hour delay", icon: Clock },
      { id: "s6", type: "email", label: "First Offer", detail: "10% discount code", icon: Mail },
    ],
    enrolled: 1240,
    completed: 890,
    today: 32,
    revenue: "₹84,200",
  },
  {
    id: "2",
    name: "Abandoned Cart Recovery",
    description: "3-step recovery flow for abandoned shopping carts",
    status: "active",
    trigger: "Cart abandoned (no checkout for 1 hour)",
    steps: [
      { id: "s1", type: "trigger", label: "Cart Abandoned", detail: "1 hour after abandonment", icon: ShoppingBag },
      { id: "s2", type: "delay", label: "Wait 1 Hour", detail: "After abandonment", icon: Clock },
      { id: "s3", type: "email", label: "Cart Reminder", detail: "Items left in cart", icon: Mail },
      { id: "s4", type: "delay", label: "Wait 24 Hours", detail: "If no purchase", icon: Clock },
      { id: "s5", type: "condition", label: "Purchased?", detail: "Check order status", icon: GitBranch },
      { id: "s6", type: "email", label: "10% Off Offer", detail: "Final incentive", icon: Mail },
    ],
    enrolled: 386,
    completed: 142,
    today: 18,
    revenue: "₹1,24,500",
  },
  {
    id: "3",
    name: "Birthday Discount",
    description: "Automated birthday greeting with special discount",
    status: "active",
    trigger: "Birthday field matches today's date",
    steps: [
      { id: "s1", type: "trigger", label: "Birthday", detail: "Date field match", icon: Calendar },
      { id: "s2", type: "email", label: "Birthday Email", detail: "With 20% off code", icon: Gift },
    ],
    enrolled: 89,
    completed: 89,
    today: 4,
    revenue: "₹18,300",
  },
  {
    id: "4",
    name: "Post-Purchase Nurture",
    description: "4-step follow-up series after first purchase",
    status: "paused",
    trigger: "Order completed (first time)",
    steps: [
      { id: "s1", type: "trigger", label: "Order Completed", detail: "First purchase", icon: CheckCircle2 },
      { id: "s2", type: "email", label: "Order Confirmation", detail: "Receipt + tracking", icon: Mail },
      { id: "s3", type: "delay", label: "Wait 7 Days", detail: "Post-delivery", icon: Clock },
      { id: "s4", type: "email", label: "Care Guide", detail: "Product tips", icon: Mail },
      { id: "s5", type: "delay", label: "Wait 14 Days", detail: "Feedback window", icon: Clock },
      { id: "s6", type: "email", label: "Review Request", detail: "Ask for rating", icon: Mail },
    ],
    enrolled: 0,
    completed: 0,
    today: 0,
    revenue: "₹0",
  },
  {
    id: "5",
    name: "Re-engagement Winback",
    description: "3-step winback for subscribers inactive 90+ days",
    status: "draft",
    trigger: "No email open in 90 days",
    steps: [
      { id: "s1", type: "trigger", label: "Inactivity", detail: "90 days no open", icon: Clock },
      { id: "s2", type: "email", label: "We Miss You", detail: "Re-engagement email", icon: Mail },
      { id: "s3", type: "condition", label: "Opened?", detail: "Check engagement", icon: GitBranch },
      { id: "s4", type: "email", label: "Final Offer", detail: "30% off last chance", icon: Mail },
    ],
    enrolled: 0,
    completed: 0,
    today: 0,
    revenue: "₹0",
  },
];

const triggerTypes = [
  { label: "List Join", icon: Users, description: "When a subscriber joins a list" },
  { label: "Tag Added", icon: Target, description: "When a specific tag is added" },
  { label: "Cart Abandoned", icon: ShoppingBag, description: "When a cart is abandoned" },
  { label: "Purchase Made", icon: CheckCircle2, description: "When an order is completed" },
  { label: "Date Reached", icon: Calendar, description: "On a specific date or birthday" },
  { label: "No Activity", icon: Clock, description: "After period of inactivity" },
  { label: "Email Opened", icon: Mail, description: "When a specific email is opened" },
  { label: "Link Clicked", icon: Zap, description: "When a tracked link is clicked" },
];

const stepIcons: Record<string, typeof Zap> = {
  trigger: Zap,
  email: Mail,
  delay: Clock,
  condition: GitBranch,
  action: Settings2,
};

export default function EmailAutomations() {
  const [selected, setSelected] = useState<Automation | null>(null);
  const [showTriggers, setShowTriggers] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="heading-app text-foreground">Email Automations</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Drip sequences, behavior-triggered journeys, and lifecycle
            automations
          </p>
        </div>
        <button
          onClick={() => setShowTriggers(!showTriggers)}
          className="flex items-center gap-2 rounded-lg bg-primary/15 px-4 py-2 text-sm font-bold text-primary-400 transition hover:bg-primary/25"
        >
          <Plus className="h-4 w-4" />
          New Automation
        </button>
      </div>

      {/* Stats Summary */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <Workflow className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">5</p>
          <p className="text-xs text-muted-foreground mt-1">Total automations</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <Play className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">3</p>
          <p className="text-xs text-muted-foreground mt-1">Active flows</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <Users className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">1,715</p>
          <p className="text-xs text-muted-foreground mt-1">Currently enrolled</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <TrendingUp className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">₹2.27L</p>
          <p className="text-xs text-muted-foreground mt-1">Revenue attributed</p>
        </div>
      </section>

      {/* Trigger Selection Panel */}
      {showTriggers && (
        <section className="rounded-xl border border-primary/20 bg-primary/[0.04] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-4 w-4 text-primary-400" />
            <h2 className="heading-card text-foreground">Choose a Trigger</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {triggerTypes.map((t) => (
              <button
                key={t.label}
                onClick={() => setShowTriggers(false)}
                className="text-start rounded-lg border border-border bg-surface p-4 transition hover:border-primary/30 hover:bg-primary/[0.04]"
              >
                <t.icon className="h-5 w-5 text-primary-400 mb-2" />
                <p className="text-sm font-bold text-foreground">{t.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{t.description}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Automation List / Detail */}
      {!selected ? (
        <div className="space-y-3">
          {automations.map((a) => (
            <div
              key={a.id}
              onClick={() => setSelected(a)}
              className="cursor-pointer rounded-xl border border-border bg-surface p-5 transition hover:border-primary/30"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-foreground">{a.name}</h3>
                    {a.status === "active" && (
                      <span className="flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-2xs font-bold uppercase text-primary-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary-400 animate-pulse" />
                        Active
                      </span>
                    )}
                    {a.status === "paused" && (
                      <span className="flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-2xs font-bold uppercase text-muted-foreground">
                        <Pause className="h-3 w-3" />
                        Paused
                      </span>
                    )}
                    {a.status === "draft" && (
                      <span className="rounded-full bg-surface-strong px-2 py-0.5 text-2xs font-bold uppercase text-muted-foreground">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{a.description}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                    <Zap className="h-3 w-3 text-primary-400" />
                    <span className="font-bold text-primary-400">Trigger:</span>
                    {a.trigger}
                  </div>
                  {/* Mini flow preview */}
                  <div className="flex items-center gap-1 flex-wrap">
                    {a.steps.slice(0, 6).map((step, idx) => (
                      <div key={step.id} className="flex items-center gap-1">
                        <span
                          className={cn(
                            "flex items-center gap-1 rounded-lg border px-2 py-1 text-2xs font-bold",
                            step.type === "trigger" &&
                              "border-primary/30 bg-primary/10 text-primary-400",
                            step.type === "email" &&
                              "border-primary/30 bg-primary/10 text-primary-400",
                            step.type === "delay" &&
                              "border-border bg-surface text-muted-foreground",
                            step.type === "condition" &&
                              "border-warning/30 bg-muted text-muted-foreground",
                          )}
                        >
                          <step.icon className="h-2.5 w-2.5" />
                          {step.label}
                        </span>
                        {idx < a.steps.slice(0, 6).length - 1 && (
                          <ArrowRight className="h-3 w-3 text-foreground/20" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-end shrink-0">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-lg font-bold text-foreground">
                        {a.enrolled.toLocaleString()}
                      </p>
                      <p className="text-2xs text-muted-foreground uppercase">
                        Enrolled
                      </p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-foreground">
                        {a.today}
                      </p>
                      <p className="text-2xs text-muted-foreground uppercase">
                        Today
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-primary-400 mt-2">
                    {a.revenue}
                  </p>
                  <p className="text-2xs text-muted-foreground uppercase">
                    Revenue
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Back button */}
          <button
            onClick={() => setSelected(null)}
            className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground/80"
          >
            <ArrowRight className="h-4 w-4 rotate-180" />
            Back to Automations
          </button>

          {/* Automation Detail */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="heading-card text-foreground">
                  {selected.name}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {selected.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {selected.status === "active" ? (
                  <button className="flex items-center gap-2 rounded-lg border border-warning/30 bg-muted px-3 py-2 text-sm font-bold text-muted-foreground">
                    <Pause className="h-4 w-4" />
                    Pause
                  </button>
                ) : (
                  <button className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm font-bold text-primary-400">
                    <Play className="h-4 w-4" />
                    Activate
                  </button>
                )}
              </div>
            </div>

            {/* Flow Steps */}
            <div className="space-y-2">
              {selected.steps.map((step, idx) => (
                <div key={step.id}>
                  <div
                    className={cn(
                      "flex items-center gap-4 rounded-lg border p-4",
                      step.type === "trigger" &&
                        "border-primary/30 bg-primary/[0.04]",
                      step.type === "email" &&
                        "border-primary/30 bg-primary/[0.04]",
                      step.type === "delay" &&
                        "border-border bg-surface",
                      step.type === "condition" &&
                        "border-warning/30 bg-warning/[0.04]",
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-10 w-10 place-items-center rounded-lg",
                        step.type === "trigger" && "bg-primary/15",
                        step.type === "email" && "bg-primary/15",
                        step.type === "delay" && "bg-surface-strong",
                        step.type === "condition" && "bg-warning/15",
                      )}
                    >
                      <step.icon
                        className={cn(
                          "h-5 w-5",
                          step.type === "trigger" && "text-primary-400",
                          step.type === "email" && "text-primary-400",
                          step.type === "delay" && "text-muted-foreground",
                          step.type === "condition" && "text-muted-foreground",
                        )}
                      />
                    </span>
                    <div className="flex-1">
                      <p className="font-bold text-foreground text-sm">
                        {idx + 1}. {step.label}
                      </p>
                      <p className="text-xs text-muted-foreground">{step.detail}</p>
                    </div>
                    <span className="rounded-lg bg-surface px-2 py-1 text-2xs font-bold uppercase text-muted-foreground">
                      {step.type}
                    </span>
                  </div>
                  {idx < selected.steps.length - 1 && (
                    <div className="flex justify-center py-1">
                      <div className="h-4 w-px bg-surface-strong" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Performance Summary */}
            <div className="mt-6 grid grid-cols-4 gap-4 border-t border-border pt-6">
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {selected.enrolled.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground uppercase">Total enrolled</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {selected.completed.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground uppercase">Completed</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{selected.today}</p>
                <p className="text-xs text-muted-foreground uppercase">Today</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary-400">
                  {selected.revenue}
                </p>
                <p className="text-xs text-muted-foreground uppercase">Revenue</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
