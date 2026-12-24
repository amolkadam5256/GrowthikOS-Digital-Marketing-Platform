"use client";

import { useState } from "react";
import {
  Building2,
  Check,
  ChevronDown,
  Plus,
  Settings,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useOrgStore, type Organization } from "@/store";
import Link from "next/link";
import { cn } from "@/lib/utils";

const planColors: Record<string, string> = {
  free: "bg-muted-foreground/10 text-muted-foreground",
  starter: "bg-primary/10 text-primary-400",
  growth: "bg-primary/10 text-primary-400",
  enterprise: "bg-muted text-muted-foreground",
};

export function OrganizationSwitcher() {
  const { currentOrg, organizations, setCurrentOrg } = useOrgStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition hover:bg-accent" aria-label="Switch organization">
          <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
            <Building2 className="h-3.5 w-3.5" />
          </div>
          <div className="hidden min-w-0 text-left sm:block">
            <p className="truncate text-xs font-semibold text-foreground">
              {currentOrg?.name || "Select Workspace"}
            </p>
            {currentOrg && (
              <p className="text-2xs text-muted-foreground capitalize">{currentOrg.plan}</p>
            )}
          </div>
          <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="start" sideOffset={8}>
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Workspaces
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {organizations.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No workspaces yet
          </div>
        ) : (
          organizations.map((org) => (
            <DropdownMenuItem
              key={org.id}
              onClick={() => setCurrentOrg(org)}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent">
                <span className="text-xs font-bold">
                  {org.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{org.name}</p>
                <span
                  className={cn(
                    "inline-block mt-0.5 rounded-lg px-1.5 py-0.5 text-2xs font-semibold capitalize",
                    planColors[org.plan] || planColors.free,
                  )}
                >
                  {org.plan}
                </span>
              </div>
              {currentOrg?.id === org.id && (
                <Check className="h-4 w-4 text-primary-400" />
              )}
            </DropdownMenuItem>
          ))
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href="/onboarding">
            <Plus className="mr-2 h-4 w-4" />
            Create workspace
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href="/dashboard/organization">
            <Settings className="mr-2 h-4 w-4" />
            Manage workspaces
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
