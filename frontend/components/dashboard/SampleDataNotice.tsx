"use client";

import { usePathname } from "next/navigation";
import { Info } from "lucide-react";

/**
 * Screens that still show built-in sample data. When a screen is connected to
 * the API, remove it from this list and the notice disappears.
 */
const sampleScreens = [
  "/tools",
  "/billing",
  "/dashboard/admin",
  "/dashboard/billing",
  "/dashboard/coupons",
  "/dashboard/module",
  "/dashboard/overview",
];
/** Tool screens that already read from the API. */
const liveScreens = ["/tools/whatsapp/overview", "/tools/whatsapp/contacts"];
const sampleScreensExact = ["/dashboard", "/home", "/settings"];

export function SampleDataNotice() {
  const pathname = usePathname();
  const isSample =
    !liveScreens.includes(pathname) &&
    (sampleScreensExact.includes(pathname) ||
      sampleScreens.some((path) => pathname === path || pathname.startsWith(`${path}/`)));

  if (!isSample) return null;

  return (
    <p
      role="note"
      className="mb-4 flex items-start gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-muted-foreground"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary-400" aria-hidden="true" />
      Preview screen with sample data. Changes made here are not saved yet.
    </p>
  );
}
