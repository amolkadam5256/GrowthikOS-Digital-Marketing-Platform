"use client";

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import {
  Inbox, SearchX, BellOff, MessageSquareOff, BarChart3,
  Users, FileX, FolderOpen, CheckCircle2, WifiOff,
  ShieldAlert, type LucideProps,
} from "lucide-react";
import { Button } from "@/components/ui/button";

// ── Generic Empty State ─────────────────────────────────────────────────────

export type EmptyStateProps = {
  icon?: LucideIcon | React.ComponentType<LucideProps>;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };
  secondaryAction?: {
    label: string;
    onClick?: () => void;
  };
  className?: string;
};

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-16 text-center",
        className,
      )}
    >
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-surface">
        <Icon className="h-7 w-7 text-muted-foreground" />
      </div>
      <h3 className="text-base font-bold text-foreground">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {(action || secondaryAction) && (
        <div className="mt-5 flex items-center gap-2">
          {action && (
            <Button size="sm" onClick={action.onClick}>
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button size="sm" variant="outline" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// ── Preset Empty States ─────────────────────────────────────────────────────

export function EmptyNoData(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={Inbox} title="No data yet" description="Data will appear here once available." {...props} />;
}

export function EmptyNoSearch(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={SearchX} title="No results found" description="Try adjusting your search or filters." {...props} />;
}

export function EmptyNoNotifications(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={BellOff} title="No notifications" description="You're all caught up!" {...props} />;
}

export function EmptyNoMessages(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={MessageSquareOff} title="No messages" description="Your inbox is empty. Start a conversation!" {...props} />;
}

export function EmptyNoCampaigns(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={BarChart3} title="No campaigns" description="Create your first campaign to get started." {...props} />;
}

export function EmptyNoContacts(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={Users} title="No contacts" description="Add your first contact to build your audience." {...props} />;
}

export function EmptyNoReports(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={FileX} title="No reports" description="Reports will be generated automatically." {...props} />;
}

export function EmptyNoProjects(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={FolderOpen} title="No projects" description="Create a project to organize your work." {...props} />;
}

export function EmptyNoTasks(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={CheckCircle2} title="No tasks" description="All done! Add tasks to stay organized." {...props} />;
}

export function EmptyNoInternet(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={WifiOff} title="No connection" description="Check your internet connection and try again." {...props} />;
}

export function EmptyNoPermissions(props: Partial<EmptyStateProps>) {
  return <EmptyState icon={ShieldAlert} title="Access denied" description="You don't have permission to view this content." {...props} />;
}
