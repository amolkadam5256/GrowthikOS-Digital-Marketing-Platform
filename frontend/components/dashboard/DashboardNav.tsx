"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { logoutUser } from "@/services/authService";

const navItems = [
  { label: "Customer Hub", href: "/dashboard/overview" },
  { label: "Analytics", href: "/dashboard" },
  { label: "Super Admin", href: "/dashboard/admin" },
  { label: "Modules", href: "/dashboard/module" },
];

export function DashboardNav() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logoutUser();
    router.replace("/login");
  };

  return (
    <nav className="rounded-2xl border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-primary-400">GrowthikOS</p>
          <p className="mt-1 text-sm text-muted-foreground">SaaS command center</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-background text-foreground hover:bg-primary hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-primary/60 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary-300 transition hover:bg-primary/20"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
