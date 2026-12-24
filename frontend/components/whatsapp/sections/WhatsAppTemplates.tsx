"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Eye,
  Copy,
  Pencil,
  Trash2,
  MessageSquareText,
  Tag,
} from "lucide-react";

type Template = {
  id: string;
  name: string;
  category: "utility" | "marketing" | "authentication";
  language: string;
  status: "approved" | "pending" | "rejected" | "needs_edit";
  quality: "high" | "medium" | "low";
  body: string;
  variables: string[];
  lastEdited: string;
  usage: number;
};

const templates: Template[] = [
  {
    id: "1",
    name: "order_update_v2",
    category: "utility",
    language: "English",
    status: "approved",
    quality: "high",
    body: "Your order #{{1}} has been {{2}}. Track here: {{3}}",
    variables: ["order_id", "status", "tracking_url"],
    lastEdited: "2 days ago",
    usage: 8420,
  },
  {
    id: "2",
    name: "festival_offer_v1",
    category: "marketing",
    language: "English",
    status: "rejected",
    quality: "low",
    body: "🎉 {{1}}! Get {{2}} off on all products. Use code: {{3}}. Valid till {{4}}.",
    variables: ["customer_name", "discount", "promo_code", "expiry_date"],
    lastEdited: "Today",
    usage: 0,
  },
  {
    id: "3",
    name: "welcome_message",
    category: "marketing",
    language: "English",
    status: "approved",
    quality: "high",
    body: "Welcome to {{1}}, {{2}}! 🙏 We're here to help you with {{3}}. Reply HELP for assistance.",
    variables: ["business_name", "customer_name", "service_type"],
    lastEdited: "1 week ago",
    usage: 15230,
  },
  {
    id: "4",
    name: "payment_reminder",
    category: "utility",
    language: "English",
    status: "pending",
    quality: "medium",
    body: "Hi {{1}}, your payment of {{2}} for {{3}} is due on {{4}}. Pay now: {{5}}",
    variables: ["name", "amount", "service", "due_date", "payment_link"],
    lastEdited: "3 days ago",
    usage: 0,
  },
  {
    id: "5",
    name: "feedback_request",
    category: "marketing",
    language: "English",
    status: "needs_edit",
    quality: "medium",
    body: "Hi {{1}}, how was your experience with {{2}}? Rate us 1-5 ⭐. Your feedback helps us improve!",
    variables: ["customer_name", "product_name"],
    lastEdited: "Yesterday",
    usage: 1200,
  },
  {
    id: "6",
    name: "otp_verification",
    category: "authentication",
    language: "English",
    status: "approved",
    quality: "high",
    body: "Your verification code is: {{1}}. Valid for {{2}} minutes. Do not share this code.",
    variables: ["otp_code", "expiry_minutes"],
    lastEdited: "2 weeks ago",
    usage: 24560,
  },
  {
    id: "7",
    name: "appointment_reminder",
    category: "utility",
    language: "Hindi",
    status: "approved",
    quality: "high",
    body: "नमस्ते {{1}}, आपकी अपॉइंटमेंट {{2}} को {{3}} बजे है। Location: {{4}}",
    variables: ["name", "date", "time", "location"],
    lastEdited: "5 days ago",
    usage: 3200,
  },
];

export default function WhatsAppTemplates() {
  const [filter, setFilter] = useState("all");
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const filtered =
    filter === "all"
      ? templates
      : templates.filter((t) => t.status === filter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-app text-foreground">Message Templates</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Meta-approved templates for broadcasts and automations
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-400 transition">
          <Plus className="h-4 w-4" />
          Create Template
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Total Templates</p>
          <p className="text-2xl font-bold text-foreground mt-1">{templates.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Approved</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">
            {templates.filter((t) => t.status === "approved").length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Pending Review</p>
          <p className="text-2xl font-bold text-primary-400 mt-1">
            {templates.filter((t) => t.status === "pending").length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Needs Attention</p>
          <p className="text-2xl font-bold text-muted-foreground mt-1">
            {templates.filter((t) => t.status === "rejected" || t.status === "needs_edit").length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {["all", "approved", "pending", "rejected", "needs_edit"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-bold transition capitalize",
              filter === f
                ? "bg-primary/15 text-primary-400"
                : "text-muted-foreground hover:text-foreground/80 hover:bg-surface",
            )}
          >
            {f === "needs_edit" ? "Needs Edit" : f}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        {/* Template List */}
        <div className="space-y-3">
          {filtered.map((template) => (
            <button
              key={template.id}
              onClick={() => setSelectedTemplate(template)}
              className={cn(
                "w-full text-left rounded-xl border bg-surface p-5 transition hover:border-border",
                selectedTemplate?.id === template.id
                  ? "border-primary/30 bg-primary/5"
                  : "border-border",
              )}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <code className="text-sm font-bold text-foreground">
                    {template.name}
                  </code>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-2xs font-bold uppercase",
                      template.category === "utility" && "bg-primary/15 text-primary-400",
                      template.category === "marketing" && "bg-primary/15 text-primary-400",
                      template.category === "authentication" && "bg-primary/15 text-primary-400",
                    )}
                  >
                    {template.category}
                  </span>
                </div>
                <span
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-bold",
                    template.status === "approved" && "bg-primary/15 text-primary-400",
                    template.status === "pending" && "bg-primary/15 text-primary-400",
                    template.status === "rejected" && "bg-primary/15 text-primary-400",
                    template.status === "needs_edit" && "bg-warning/15 text-muted-foreground",
                  )}
                >
                  {template.status === "approved" && <CheckCircle2 className="h-3 w-3" />}
                  {template.status === "pending" && <Clock className="h-3 w-3" />}
                  {template.status === "rejected" && <XCircle className="h-3 w-3" />}
                  {template.status === "needs_edit" && <AlertTriangle className="h-3 w-3" />}
                  {template.status.replace("_", " ")}
                </span>
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                {template.body}
              </p>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{template.language}</span>
                <span>{template.variables.length} variables</span>
                <span>Used {template.usage.toLocaleString()} times</span>
                <span>Edited {template.lastEdited}</span>
                <span className="flex items-center gap-1">
                  Quality:
                  <span
                    className={cn(
                      "font-bold",
                      template.quality === "high" && "text-primary-400",
                      template.quality === "medium" && "text-muted-foreground",
                      template.quality === "low" && "text-primary-400",
                    )}
                  >
                    {template.quality}
                  </span>
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Template Preview */}
        {selectedTemplate ? (
          <div className="rounded-xl border border-border bg-surface p-6 sticky top-20">
            <h3 className="font-bold text-foreground mb-4">Template Preview</h3>

            {/* Phone mockup */}
            <div className="rounded-xl border border-border bg-primary-900/20 p-4 mb-4">
              <div className="rounded-lg bg-primary/20 p-3 max-w-[280px]">
                <p className="text-sm text-foreground leading-relaxed">
                  {selectedTemplate.body.replace(
                    /\{\{(\d+)\}\}/g,
                    (_, n) => `[${selectedTemplate.variables[parseInt(n) - 1]}]`,
                  )}
                </p>
                <p className="text-2xs text-muted-foreground mt-1 text-right">
                  Just now
                </p>
              </div>
            </div>

            {/* Variables */}
            <div className="mb-4">
              <p className="text-xs font-bold text-muted-foreground mb-2">Variables</p>
              <div className="space-y-1">
                {selectedTemplate.variables.map((v, i) => (
                  <div
                    key={v}
                    className="flex items-center gap-2 rounded-lg bg-surface px-3 py-1.5"
                  >
                    <code className="text-2xs text-primary-400">
                      {"{{"}{i + 1}{"}}"}
                    </code>
                    <span className="text-xs text-muted-foreground">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground hover:bg-surface transition">
                <Copy className="h-3.5 w-3.5" />
                Duplicate
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground hover:bg-surface transition">
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button className="flex items-center justify-center gap-2 rounded-lg border border-primary/20 px-3 py-2 text-xs font-bold text-primary-400 hover:bg-primary/10 transition">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-surface p-6 grid place-items-center text-center sticky top-20" style={{ minHeight: "300px" }}>
            <div>
              <MessageSquareText className="h-10 w-10 text-foreground/10 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                Select a template to preview
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
