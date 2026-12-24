"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Inbox,
  Contact,
  Send,
  MessageSquareText,
  Workflow,
  BarChart3,
  Settings2,
  MessageCircle,
  ChevronLeft,
} from "lucide-react";

const sections = [
  { slug: "overview", label: "Overview", icon: LayoutDashboard },
  { slug: "inbox", label: "Inbox", icon: Inbox },
  { slug: "contacts", label: "Contacts", icon: Contact },
  { slug: "campaigns", label: "Broadcasts", icon: Send },
  { slug: "templates", label: "Templates", icon: MessageSquareText },
  { slug: "automations", label: "Chatbot Flows", icon: Workflow },
  { slug: "reports", label: "Reports", icon: BarChart3 },
  { slug: "settings", label: "Settings", icon: Settings2 },
];

export function WhatsAppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0">
      <div className="sticky top-20 space-y-1">
        {/* Back link */}
        <Link
          href="/home"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground/80 mb-4"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>

        {/* Module header */}
        <div className="rounded-xl border border-primary/20 bg-primary/10 p-4 mb-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/20">
              <MessageCircle className="h-5 w-5 text-primary-400" />
            </span>
            <div>
              <h2 className="heading-card text-foreground">WhatsApp</h2>
              <p className="text-xs text-primary-400">Automation Suite</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-0.5">
          {sections.map((section) => {
            const isActive = pathname.includes(`/whatsapp/${section.slug}`);
            return (
              <Link
                key={section.slug}
                href={`/tools/whatsapp/${section.slug}`}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-primary/15 text-primary-400"
                    : "text-muted-foreground hover:text-foreground/80 hover:bg-surface",
                )}
              >
                <section.icon className="h-4 w-4" />
                {section.label}
              </Link>
            );
          })}
        </nav>

        {/* Health indicator */}
        <div className="mt-6 rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-bold text-muted-foreground mb-2">
            Connection Health
          </p>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary-400 animate-pulse" />
            <span className="text-xs font-bold text-primary-400">
              96.8% delivery
            </span>
          </div>
          <p className="text-2xs text-muted-foreground mt-1">Cloud API connected</p>
        </div>
      </div>
    </aside>
  );
}
