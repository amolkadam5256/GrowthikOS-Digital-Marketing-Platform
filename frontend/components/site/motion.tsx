"use client";

/**
 * All movement on the public website. Each library has one job:
 *   AOS                   sections and cards that appear once          <Reveal>
 *   GSAP + ScrollTrigger  anything tied to the scroll position         useScene(), <Drift>
 *   Framer Motion         answers to a click, hover or changed state   inside each component
 * An element is only ever moved by one of them. All three stop for people who prefer less motion.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { usePathname } from "next/navigation";
import AOS from "aos";
import "aos/dist/aos.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate, motion, useInView, useMotionValue, useScroll, useSpring } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
const lessMotion = () => !window.matchMedia(MOTION_OK).matches || document.documentElement.classList.contains("reduce-motion");

/** A ring that follows the pointer and opens over links. The normal pointer stays, so nothing gets harder to hit. */
function CursorRing() {
  const x = useSpring(useMotionValue(-100), { stiffness: 500, damping: 40 });
  const y = useSpring(useMotionValue(-100), { stiffness: 500, damping: 40 });
  const [over, setOver] = useState(false);
  useEffect(() => {
    if (lessMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setOver(!!(event.target as Element).closest?.("a, button"));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [x, y]);
  return <motion.div aria-hidden="true" style={{ x, y }} animate={{ scale: over ? 1.7 : 1, opacity: over ? 0.9 : 0.45 }} className="pointer-events-none fixed left-0 top-0 z-[90] -ml-3.5 -mt-3.5 hidden h-7 w-7 rounded-full border-2 border-[#f22e52] lg:block" />;
}

/** Starts the motion system once and shows how far down the page the visitor is. */
export function MotionProvider() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40 });

  useEffect(() => {
    document.body.classList.add("on-site"); // menus and dialogs open outside the page and need its colors
    AOS.init({ once: true, duration: 700, offset: 60, easing: "ease-out-cubic", disable: lessMotion });
    // Translated text and late images change the height, and with it every trigger position.
    let height = document.body.scrollHeight;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (Math.abs(document.body.scrollHeight - height) < 4) return;
        ScrollTrigger.refresh();
        AOS.refresh();
        height = document.body.scrollHeight;
      }, 200);
    });
    observer.observe(document.body);

    const onMove = (event: PointerEvent) => {
      const zone = (event.target as Element).closest?.<HTMLElement>(".site-dark, .site-red");
      const light = zone?.querySelector<HTMLElement>(".site-spotlight");
      if (!light) return;
      const box = light.getBoundingClientRect();
      light.style.setProperty("--mx", `${event.clientX - box.left}px`);
      light.style.setProperty("--my", `${event.clientY - box.top}px`);
    };
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !lessMotion();
    if (desktop) window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      document.body.classList.remove("on-site");
      observer.disconnect();
      clearTimeout(timer);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => AOS.refreshHard(), 60);
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <>
      <noscript><style>{"[data-aos]{opacity:1!important;transform:none!important}"}</style></noscript>
      <CursorRing />
      <motion.div aria-hidden="true" style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-[#d90b1c] rtl:origin-right" />
    </>
  );
}

type Fx = "fade-up" | "fade-left" | "fade-right" | "zoom-in" | "flip-left";

/** Appears once when scrolled to. The class name must not change later, or React would undo AOS. */
export function Reveal({ children, fx = "fade-up", delay = 0, className }: { children: ReactNode; fx?: Fx; delay?: number; className?: string }) {
  return <div data-aos={fx} data-aos-delay={delay} className={className}>{children}</div>;
}

/** Runs a GSAP scene inside `scope`, and removes it cleanly. Skipped for people who prefer less motion. */
export function useScene(scope: RefObject<HTMLElement | null>, build: (root: HTMLElement) => void, media = "(min-width: 0px)") {
  const latest = useRef(build);
  useEffect(() => { latest.current = build; });
  // Layout effect: GSAP moves a pinned section inside a wrapper, and it must be back before React removes the page.
  useLayoutEffect(() => {
    if (!scope.current || lessMotion()) return;
    // GSAP keeps its own copy of the scroll position and would put a new page back where the previous one was.
    // Hand it the real position; clearScrollMemory() leaves that copy as it is.
    ScrollTrigger.getScrollFunc(window)(window.scrollY);
    const match = gsap.matchMedia(scope.current);
    match.add(`${MOTION_OK} and ${media}`, () => latest.current(scope.current!));
    return () => match.revert();
  }, [scope, media]);
}

/** Moves slowly against the scroll. */
export function Drift({ children, by = 60, axis = "y", className }: { children: ReactNode; by?: number; axis?: "x" | "y"; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, (root) => {
    const from = document.documentElement.dir === "rtl" && axis === "x" ? -by : by;
    gsap.fromTo(root, { [axis]: from }, { [axis]: -from, ease: "none", scrollTrigger: { trigger: root.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });
  return <div ref={ref} className={className}>{children}</div>;
}

/** Pulls a button slightly towards the pointer. */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  return (
    <motion.span
      style={{ x, y }}
      className={`inline-block ${className ?? ""}`}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || lessMotion()) return;
        const box = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - box.left - box.width / 2) * 0.22);
        y.set((event.clientY - box.top - box.height / 2) * 0.3);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.span>
  );
}

/** Counts to a number when it comes into view, and from the old to the new one when it changes. */
export function Count({ to, prefix = "", suffix = "", decimals = 0 }: { to: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  const seen = useInView(ref, { once: true });
  const show = (value: number) => prefix + value.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;

  useEffect(() => {
    const node = ref.current;
    if (!node || !seen) return;
    if (lessMotion()) { node.textContent = show(to); return; }
    const run = animate(last.current, to, { duration: 1, ease: "easeOut", onUpdate: (value) => { last.current = value; node.textContent = show(value); } });
    return () => run.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the format never changes for one number
  }, [to, seen]);

  return <span ref={ref} translate="no" className="tabular-nums">{show(to)}</span>;
}
