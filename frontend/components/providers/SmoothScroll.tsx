"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/** Signed-in pages scroll inside their own panel, so they keep normal scrolling. */
const APP_PREFIXES = ["/dashboard", "/home", "/tools", "/billing", "/settings", "/onboarding"];

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inApp = APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    if (inApp || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ duration: 1 });
    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [inApp]);

  return <>{children}</>;
}
