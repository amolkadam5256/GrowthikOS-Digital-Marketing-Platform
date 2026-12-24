"use client";

import { useState } from "react";
import {
  Building2,
  Check,
  ChevronDown,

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

export function OrganizationSwitcher() {
  const { currentOrg, organizations, setCurrentOrg } = useOrgStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition hover:bg-accent" aria-label="Switch organization">
          <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
            <Building2 className="h-3.5 w-3.5" />
          </div>
          <div className="hidden min-w-0 text-start sm:block">
            <p className="truncate text-xs font-semibold text-foreground" translate={currentOrg ? "no" : undefined}>
              {currentOrg?.name || "Select organization"}
            </p>
          </div>
          <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="start" sideOffset={8}>
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Organizations
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {organizations.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No organizations yet
          </div>
        ) : (
          organizations.map((org) => (
            <DropdownMenuItem
              key={org.id}
              onClick={() => {
                if (org.id === currentOrg?.id) return;
                setCurrentOrg(org);
                // A full page load, so no screen keeps data of the other organization.
                window.location.assign("/dashboard");
              }}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent">
                <span className="text-xs font-bold">
                  {org.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium" translate="no">{org.name}</p>
              </div>
              {currentOrg?.id === org.id && (
                <Check className="h-4 w-4 text-primary-400" />
              )}
            </DropdownMenuItem>
          ))
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href="/dashboard/organization">
            <Settings className="me-2 h-4 w-4" />
            Manage workspaces
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
