"use client";

import * as React from "react";
import { useState, useCallback } from "react";
import { ChevronRight, ChevronDown, Folder, FolderOpen, File } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

// ── Tree Navigation ─────────────────────────────────────────────────────────
export interface TreeNode {
  id: string;
  label: string;
  href?: string;
  icon?: React.ReactNode;
  children?: TreeNode[];
  badge?: string | number;
  disabled?: boolean;
  external?: boolean;
}

interface TreeNavProps {
  nodes: TreeNode[];
  defaultExpanded?: string[];
  className?: string;
  depth?: number;
}

export function TreeNav({ nodes, defaultExpanded = [], className, depth = 0 }: TreeNavProps) {
  return (
    <nav className={cn("space-y-0.5", className)} role="tree">
      {nodes.map((node) => (
        <TreeNavItem
          key={node.id}
          node={node}
          defaultExpanded={defaultExpanded}
          depth={depth}
        />
      ))}
    </nav>
  );
}

function TreeNavItem({
  node,
  defaultExpanded,
  depth,
}: {
  node: TreeNode;
  defaultExpanded: string[];
  depth: number;
}) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(
    defaultExpanded.includes(node.id),
  );
  const hasChildren = node.children && node.children.length > 0;
  const isActive = node.href ? pathname === node.href : false;

  const handleClick = () => {
    if (hasChildren) {
      setExpanded((e) => !e);
    }
  };

  const content = (
    <div
      role="treeitem"
      aria-expanded={hasChildren ? expanded : undefined}
      aria-selected={isActive}
      className={cn(
        "group flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition cursor-pointer",
        "hover:bg-accent/50",
        isActive && "bg-accent text-accent-foreground font-medium",
        node.disabled && "pointer-events-none opacity-50",
      )}
      style={{ paddingLeft: `${depth * 16 + 8}px` }}
      onClick={handleClick}
    >
      {/* Expand/collapse icon */}
      {hasChildren ? (
        <span className="shrink-0 text-muted-foreground transition-transform group-hover:text-foreground">
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
        </span>
      ) : (
        <span className="w-3.5 shrink-0" />
      )}

      {/* Icon */}
      {node.icon ? (
        <span className="shrink-0 text-muted-foreground group-hover:text-foreground">
          {node.icon}
        </span>
      ) : hasChildren ? (
        <span className="shrink-0 text-muted-foreground">
          {expanded ? (
            <FolderOpen className="h-4 w-4" />
          ) : (
            <Folder className="h-4 w-4" />
          )}
        </span>
      ) : (
        <span className="shrink-0 text-muted-foreground">
          <File className="h-4 w-4" />
        </span>
      )}

      {/* Label */}
      <span className="min-w-0 flex-1 truncate">{node.label}</span>

      {/* Badge */}
      {node.badge !== undefined && (
        <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-2xs font-semibold text-muted-foreground">
          {node.badge}
        </span>
      )}
    </div>
  );

  return (
    <div>
      {node.href && !hasChildren ? (
        <Link href={node.href} className="no-underline">
          {content}
        </Link>
      ) : (
        content
      )}

      {/* Children */}
      {hasChildren && expanded && (
        <div role="group">
          {node.children!.map((child) => (
            <TreeNavItem
              key={child.id}
              node={child}
              defaultExpanded={defaultExpanded}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Permission-aware Navigation Hook ────────────────────────────────────────
export type NavPermission = {
  requiredRoles?: string[];
  requiredPermissions?: string[];
  hidden?: boolean;
};

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon?: React.ReactNode;
  badge?: string | number;
  children?: NavItem[];
  permissions?: NavPermission;
  external?: boolean;
}

interface UseFilteredNavigationOptions {
  items: NavItem[];
  userRoles?: string[];
  userPermissions?: string[];
}

function hasPermission(
  perm: NavPermission | undefined,
  userRoles: string[],
  userPermissions: string[],
): boolean {
  if (!perm) return true;
  if (perm.requiredRoles?.length) {
    if (!perm.requiredRoles.some((r) => userRoles.includes(r))) return false;
  }
  if (perm.requiredPermissions?.length) {
    if (!perm.requiredPermissions.every((p) => userPermissions.includes(p))) return false;
  }
  return true;
}

export function useFilteredNavigation({
  items,
  userRoles = [],
  userPermissions = [],
}: UseFilteredNavigationOptions): NavItem[] {
  return React.useMemo(() => {
    function filter(items: NavItem[]): NavItem[] {
      return items
        .filter((item) => {
          if (!hasPermission(item.permissions, userRoles, userPermissions)) return false;
          return true;
        })
        .map((item) => ({
          ...item,
          children: item.children ? filter(item.children) : undefined,
        }));
    }
    return filter(items);
  }, [items, userRoles, userPermissions]);
}

// ── Keyboard Navigation Hook ────────────────────────────────────────────────
interface UseKeyboardNavOptions {
  enabled?: boolean;
  onNavigate?: (direction: "up" | "down" | "left" | "right") => void;
  onSelect?: () => void;
  onEscape?: () => void;
}

export function useKeyboardNav({
  enabled = true,
  onNavigate,
  onSelect,
  onEscape,
}: UseKeyboardNavOptions) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;
      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          onNavigate?.("up");
          break;
        case "ArrowDown":
          e.preventDefault();
          onNavigate?.("down");
          break;
        case "ArrowLeft":
          e.preventDefault();
          onNavigate?.("left");
          break;
        case "ArrowRight":
          e.preventDefault();
          onNavigate?.("right");
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          onSelect?.();
          break;
        case "Escape":
          e.preventDefault();
          onEscape?.();
          break;
      }
    },
    [enabled, onNavigate, onSelect, onEscape],
  );

  React.useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
