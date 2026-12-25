"use client";

import { cn } from "@/lib/utils";
import {
  Plus,
  Play,
  Pause,
  Pencil,
  Trash2,
  GitBranch,
  MessageSquare,
  ArrowRight,
  Bot,
  Users,
  Zap,
  CheckCircle2,
  Clock,
} from "lucide-react";

type FlowNode = {
  id: string;
  type: "trigger" | "condition" | "message" | "action" | "end";
  label: string;
  description: string;
};

type Flow = {
  id: string;
  name: string;
  description: string;
  status: "active" | "paused" | "draft";
  triggers: number;
  completionRate: string;
  nodes: number;
  lastTriggered: string;
  steps: FlowNode[];
};

const flows: Flow[] = [
  {
    id: "1",
    name: "New Lead Qualification",
    description: "Captures need, budget, city, and urgency from new leads",
    status: "active",
    triggers: 1243,
    completionRate: "78%",
    nodes: 9,
    lastTriggered: "5 min ago",
    steps: [
      { id: "n1", type: "trigger", label: "New Message", description: "When a new contact sends first message" },
      { id: "n2", type: "message", label: "Welcome Greeting", description: "Send welcome message with business info" },
      { id: "n3", type: "condition", label: "Check Business Hours", description: "If within business hours" },
      { id: "n4", type: "message", label: "Ask Need", description: "What service are you looking for?" },
      { id: "n5", type: "condition", label: "Route by Need", description: "Branch based on service type" },
      { id: "n6", type: "message", label: "Ask Budget", description: "What is your approximate budget?" },
      { id: "n7", type: "message", label: "Ask City", description: "Which city are you based in?" },
      { id: "n8", type: "action", label: "Tag & Segment", description: "Apply tags and add to segment" },
      { id: "n9", type: "end", label: "Assign Agent", description: "Route to available sales agent" },
    ],
  },
  {
    id: "2",
    name: "Post-Purchase Follow-up",
    description: "Sends care guide, review request, and upsell after purchase",
    status: "active",
    triggers: 891,
    completionRate: "85%",
    nodes: 6,
    lastTriggered: "1 hr ago",
    steps: [
      { id: "n1", type: "trigger", label: "Order Delivered", description: "When order status changes to delivered" },
      { id: "n2", type: "action", label: "Wait 24 Hours", description: "Delay for customer to use product" },
      { id: "n3", type: "message", label: "Care Guide", description: "Send product care instructions" },
      { id: "n4", type: "action", label: "Wait 7 Days", description: "Wait for product experience" },
      { id: "n5", type: "message", label: "Review Request", description: "Ask for product review and rating" },
      { id: "n6", type: "message", label: "Upsell Offer", description: "Send complementary product recommendation" },
    ],
  },
  {
    id: "3",
    name: "Support Auto-Reply",
    description: "Instant responses to common support queries",
    status: "active",
    triggers: 3420,
    completionRate: "92%",
    nodes: 5,
    lastTriggered: "2 min ago",
    steps: [
      { id: "n1", type: "trigger", label: "Keyword Detected", description: "When message contains help/support keywords" },
      { id: "n2", type: "condition", label: "Categorize Query", description: "Detect query type from keywords" },
      { id: "n3", type: "message", label: "Auto Response", description: "Send relevant FAQ response" },
      { id: "n4", type: "condition", label: "Resolved?", description: "Ask if the response helped" },
      { id: "n5", type: "end", label: "Escalate if Needed", description: "Route to human agent if unresolved" },
    ],
  },
  {
    id: "4",
    name: "No-Response Reminder",
    description: "Follow up with leads who didn't respond",
    status: "paused",
    triggers: 456,
    completionRate: "45%",
    nodes: 4,
    lastTriggered: "2 days ago",
    steps: [
      { id: "n1", type: "trigger", label: "No Reply 24h", description: "When contact hasn't replied in 24 hours" },
      { id: "n2", type: "message", label: "Gentle Reminder", description: "Send friendly follow-up message" },
      { id: "n3", type: "action", label: "Wait 48 Hours", description: "Give time for response" },
      { id: "n4", type: "end", label: "Mark Inactive", description: "Tag as inactive if no response" },
    ],
  },
];

const nodeColors: Record<string, { bg: string; text: string; border: string }> = {
  trigger: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/30" },
  condition: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/30" },
  message: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/30" },
  action: { bg: "bg-warning/15", text: "text-muted-foreground", border: "border-warning/30" },
  end: { bg: "bg-primary/15", text: "text-primary-400", border: "border-primary/30" },
};

export default function WhatsAppChatbotFlows() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-app text-foreground">Chatbot Flows</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Rule-based auto replies and conversation journeys
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-400 transition">
          <Plus className="h-4 w-4" />
          Build New Flow
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Active Flows</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">
            {flows.filter((f) => f.status === "active").length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Total Triggers</p>
          <p className="text-2xl font-bold text-foreground mt-1">
            {flows.reduce((a, f) => a + f.triggers, 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Avg Completion</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">75%</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Automated Today</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">247</p>
        </div>
      </div>

      {/* Flow Cards */}
      <div className="space-y-4">
        {flows.map((flow) => (
          <div
            key={flow.id}
            className="rounded-xl border border-border bg-surface overflow-hidden"
          >
            {/* Flow Header */}
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "grid h-10 w-10 place-items-center rounded-lg",
                      flow.status === "active" && "bg-primary/15 text-primary-400",
                      flow.status === "paused" && "bg-warning/15 text-muted-foreground",
                      flow.status === "draft" && "bg-surface-strong text-muted-foreground",
                    )}
                  >
                    <Bot className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-bold text-foreground">{flow.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {flow.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-2xs font-bold uppercase",
                      flow.status === "active" && "bg-primary/15 text-primary-400",
                      flow.status === "paused" && "bg-warning/15 text-muted-foreground",
                      flow.status === "draft" && "bg-surface-strong text-muted-foreground",
                    )}
                  >
                    {flow.status}
                  </span>
                  <button
                    className={cn(
                      "h-8 w-8 grid place-items-center rounded-lg transition",
                      flow.status === "active"
                        ? "text-primary-400 hover:bg-primary/10"
                        : "text-muted-foreground hover:bg-surface-strong",
                    )}
                  >
                    {flow.status === "active" ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Flow Metrics */}
              <div className="flex items-center gap-6 text-xs text-muted-foreground mb-4">
                <span className="flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  {flow.triggers.toLocaleString()} triggers
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  {flow.completionRate} completion
                </span>
                <span className="flex items-center gap-1">
                  <GitBranch className="h-3 w-3" />
                  {flow.nodes} nodes
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {flow.lastTriggered}
                </span>
              </div>

              {/* Visual Flow Steps */}
              <div className="flex items-center gap-1 overflow-x-auto pb-2">
                {flow.steps.map((step, idx) => {
                  const colors = nodeColors[step.type];
                  return (
                    <div key={step.id} className="flex items-center shrink-0">
                      <div
                        className={cn(
                          "rounded-lg border px-3 py-2 min-w-[7.5rem]",
                          colors.bg,
                          colors.border,
                        )}
                      >
                        <p className={cn("text-2xs font-bold uppercase", colors.text)}>
                          {step.type}
                        </p>
                        <p className="text-xs font-bold text-foreground mt-0.5">
                          {step.label}
                        </p>
                      </div>
                      {idx < flow.steps.length - 1 && (
                        <ArrowRight className="h-4 w-4 text-foreground/20 mx-1 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Flow Actions */}
            <div className="flex items-center gap-2 border-t border-border px-5 py-3 bg-surface">
              <button className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-surface transition">
                <Pencil className="h-3 w-3" />
                Edit Flow
              </button>
              <button className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-surface transition">
                <Users className="h-3 w-3" />
                Test Flow
              </button>
              <button className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-primary-400 hover:text-primary-300 hover:bg-primary/10 transition ms-auto">
                <Trash2 className="h-3 w-3" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
