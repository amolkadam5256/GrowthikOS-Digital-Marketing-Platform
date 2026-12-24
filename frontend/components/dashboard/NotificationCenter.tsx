"use client";

import { useMemo } from "react";
import { Bell, Check, CheckCheck, Trash2, ExternalLink } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useNotificationStore, type Notification } from "@/store";

const typeStyles: Record<Notification["type"], string> = {
  info: "bg-primary/10 text-primary-400",
  success: "bg-primary/10 text-primary-400",
  warning: "bg-muted text-muted-foreground",
  error: "bg-destructive/10 text-destructive-text",
};

const typeDot: Record<Notification["type"], string> = {
  info: "bg-primary",
  success: "bg-primary",
  warning: "bg-muted-foreground",
  error: "bg-destructive",
};

function NotificationItem({ n }: { n: Notification }) {
  const { markAsRead, removeNotification } = useNotificationStore();

  return (
    <div
      className={cn(
        "group relative flex gap-3 px-4 py-3 text-sm transition hover:bg-accent/50 cursor-pointer",
        !n.read && "bg-accent/30",
      )}
      onClick={() => !n.read && markAsRead(n.id)}
    >
      {/* Type dot */}
      <div className="mt-1.5 shrink-0">
        <div className={cn("h-2 w-2 rounded-full", typeDot[n.type])} />
      </div>

      <div className="min-w-0 flex-1">
        <p className={cn("font-medium", !n.read && "font-semibold")}>
          {n.title}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
          {n.message}
        </p>
        <p className="mt-1 text-2xs text-muted-foreground/60">
          {new Date(n.createdAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 flex-col gap-1 opacity-0 transition group-hover:opacity-100">
        {!n.read && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              markAsRead(n.id);
            }}
            className="rounded-lg p-1 hover:bg-accent"
            title="Mark as read"
          >
            <Check className="h-3 w-3" />
          </button>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            removeNotification(n.id);
          }}
          className="rounded-lg p-1 hover:bg-destructive/10 hover:text-destructive-text"
          title="Dismiss"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

export function NotificationCenter() {
  const { notifications, unreadCount, markAllAsRead, clearAll } =
    useNotificationStore();

  const grouped = useMemo(() => {
    const unread = notifications.filter((n) => !n.read);
    const read = notifications.filter((n) => n.read);
    return { unread, read };
  }, [notifications]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="relative grid h-9 w-9 place-items-center rounded-lg border border-border bg-muted text-muted-foreground transition hover:bg-accent hover:text-foreground"
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-2xs font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 p-0" align="end" sideOffset={8}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <DropdownMenuLabel className="text-sm font-semibold">
              Notifications
            </DropdownMenuLabel>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="text-2xs px-1.5 py-0">
                {unreadCount}
              </Badge>
            )}
          </div>
          <div className="flex gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={markAllAsRead}
              >
                <CheckCheck className="mr-1 h-3 w-3" />
                Mark all
              </Button>
            )}
            {notifications.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground"
                onClick={clearAll}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
        <DropdownMenuSeparator />

        {/* List */}
        <ScrollArea className="max-h-[400px]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Bell className="h-8 w-8 text-muted-foreground/30" />
              <p className="mt-2 text-sm text-muted-foreground">
                No notifications
              </p>
              <p className="text-xs text-muted-foreground/60">
                You&apos;re all caught up
              </p>
            </div>
          ) : (
            <>
              {grouped.unread.length > 0 && (
                <div>
                  <p className="px-4 py-1.5 text-2xs font-bold uppercase tracking-wider text-muted-foreground/60">
                    New ({grouped.unread.length})
                  </p>
                  {grouped.unread.map((n) => (
                    <NotificationItem key={n.id} n={n} />
                  ))}
                </div>
              )}
              {grouped.read.length > 0 && (
                <div>
                  <p className="px-4 py-1.5 text-2xs font-bold uppercase tracking-wider text-muted-foreground/60">
                    Earlier
                  </p>
                  {grouped.read.map((n) => (
                    <NotificationItem key={n.id} n={n} />
                  ))}
                </div>
              )}
            </>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
