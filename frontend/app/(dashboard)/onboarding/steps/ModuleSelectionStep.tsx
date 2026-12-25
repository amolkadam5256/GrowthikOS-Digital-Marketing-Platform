"use client";

import { useState } from "react";
import {
  MessageCircle, Mail, Users, Search, Megaphone, PieChart, Bot, Zap,
  Globe, FolderKanban, Calendar, BookOpen, Loader2,
} from "lucide-react";
import * as onboardingApi from "@/services/onboardingService";
import { cn } from "@/lib/utils";

interface ModuleSelectionStepProps {
  onNext: () => void;
  onAdvance: () => void;
}

const MODULES = [
  { slug: "whatsapp", name: "WhatsApp", icon: MessageCircle, color: "text-primary-400", desc: "Messaging & broadcasts" },
  { slug: "email", name: "Email", icon: Mail, color: "text-primary-400", desc: "Email campaigns & automation" },
  { slug: "crm", name: "CRM", icon: Users, color: "text-primary-400", desc: "Contacts & pipeline" },
  { slug: "seo", name: "SEO", icon: Search, color: "text-primary-400", desc: "Site audits & optimization" },
  { slug: "google-ads", name: "Google Ads", icon: Megaphone, color: "text-primary-400", desc: "Search & display campaigns" },
  { slug: "meta-ads", name: "Meta Ads", icon: Megaphone, color: "text-primary-400", desc: "Facebook & Instagram ads" },
  { slug: "analytics", name: "Analytics", icon: PieChart, color: "text-primary-400", desc: "Reports & dashboards" },
  { slug: "ai-assistant", name: "AI Assistant", icon: Bot, color: "text-primary-400", desc: "AI-powered content & insights" },
  { slug: "automation", name: "Automation", icon: Zap, color: "text-muted-foreground", desc: "Workflow automation" },
  { slug: "website-builder", name: "Website Builder", icon: Globe, color: "text-primary-400", desc: "Landing pages & sites" },
  { slug: "projects", name: "Projects", icon: FolderKanban, color: "text-primary-400", desc: "Task & project management" },
  { slug: "calendar", name: "Calendar", icon: Calendar, color: "text-primary-400", desc: "Scheduling & events" },
  { slug: "knowledge-base", name: "Knowledge Base", icon: BookOpen, color: "text-primary-400", desc: "Documentation & help center" },
];

export function ModuleSelectionStep({ onNext, onAdvance }: ModuleSelectionStepProps) {
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set(["whatsapp", "email"]));

  const toggle = (slug: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onboardingApi.submitModuleSelection(Array.from(selected));
      onAdvance();
    } catch { /* ignore */ }
    setLoading(false);
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="heading-card text-foreground">Choose Your Modules</h2>
        <p className="text-xs text-foreground/50">Select the tools you want to activate</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 max-h-[25rem] overflow-y-auto pe-1">
        {MODULES.map((mod) => {
          const isSelected = selected.has(mod.slug);
          return (
            <button
              key={mod.slug}
              onClick={() => toggle(mod.slug)}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 text-start transition-all",
                isSelected
                  ? "border-primary bg-primary/10"
                  : "border-border bg-muted hover:border-primary/30",
              )}
            >
              <mod.icon className={cn("h-5 w-5 shrink-0", mod.color)} />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">{mod.name}</p>
                <p className="text-2xs text-foreground/40 truncate">{mod.desc}</p>
              </div>
              {isSelected && (
                <span className="ms-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-2xs">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-foreground/40">{selected.size} modules selected</span>
        <button
          onClick={handleSubmit}
          disabled={loading || selected.size === 0}
          className={cn(
            "rounded-lg px-6 py-2.5 text-sm font-bold text-foreground transition",
            loading || selected.size === 0
              ? "bg-primary/50 cursor-not-allowed"
              : "bg-primary hover:bg-primary-600",
          )}
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Continue"}
        </button>
      </div>
    </div>
  );
}
