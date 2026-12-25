"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Signed-in pages scroll inside their own panel, so they keep normal scrolling. */
const APP_PREFIXES = ["/dashboard", "/home", "/tools", "/billing", "/settings", "/onboarding"];

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inApp = APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    if (inApp || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // naiveDimensions: read the length of the page at every step. <html> is always one screen high, so Lenis
    // cannot notice that another page is longer, and scrolling would stop where the previous page ended.
    const lenis = new Lenis({ duration: 1, naiveDimensions: true, anchors: true, stopInertiaOnNavigate: true });
    // One clock for scrolling and for the scroll animations, so they never drift apart.
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [inApp]);

  return <>{children}</>;
}
