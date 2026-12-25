"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  User,
  Settings,
  CreditCard,
  LogOut,
  ChevronRight,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuthStore } from "@/store";
import { avatarUrl, logoutUser } from "@/services/authService";

export function ProfileMenu() {
  const { user } = useAuthStore();

  const handleLogout = useCallback(() => {
    void logoutUser();
  }, []);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="flex items-center gap-2 rounded-lg border border-border bg-muted px-2 py-1.5 transition hover:bg-accent"
          aria-label="User menu"
        >
          <Avatar className="h-7 w-7">
            <AvatarImage src={avatarUrl(user)} alt={user?.name || "User"} />
            <AvatarFallback className="grid place-items-center rounded-lg bg-primary text-xs font-bold text-white">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden sm:block text-xs font-bold text-muted-foreground max-w-[6.25rem] truncate">
            {user?.name || user?.email || "User"}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-56"
        align="end"
        sideOffset={8}
      >
        {/* User info */}
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-semibold" translate={user?.name ? "no" : undefined}>{user?.name || "User"}</p>
            <p className="text-xs text-muted-foreground">{user?.email ?? user?.phone}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/settings/profile" className="cursor-pointer">
              <User className="me-2 h-4 w-4" />
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings" className="cursor-pointer">
              <Settings className="me-2 h-4 w-4" />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/billing" className="cursor-pointer">
              <CreditCard className="me-2 h-4 w-4" />
              Billing
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive-text">
          <LogOut className="me-2 h-4 w-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
