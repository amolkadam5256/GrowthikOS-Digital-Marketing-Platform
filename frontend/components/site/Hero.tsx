"use client";

import { useRef } from "react";
import gsap from "gsap";
import { Check } from "lucide-react";
import { GhostCta, PrimaryCta } from "./kit";
import { HeroDashboard } from "./HeroDashboard";
import { useScene } from "./motion";

export type HeroCopy = { title: string; description: string; cta: string };

const defaultCopy: HeroCopy = {
  title: "The AI-powered business operating system",
  description: "Build websites, manage SEO, run ads, automate workflows and send white-label reports, all from one platform guided by AI agents.",
  cta: "Start free trial",
};

export function Hero({ copy = defaultCopy }: { copy?: HeroCopy }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, (node) => {
    // The whole heading rises as one piece: splitting it into letters would break its translation.
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(node.querySelector("h1"), { yPercent: 105, duration: 1.1 })
      .from(node.querySelectorAll("[data-in]"), { y: 28, opacity: 0, duration: 0.7, stagger: 0.09 }, 0.35);
    const line = node.querySelector<SVGPathElement>("[data-growth]");
    if (line) {
      const length = line.getTotalLength();
      gsap.fromTo(line, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut", delay: 0.2 });
      gsap.from(node.querySelector("[data-tip]"), { scale: 0, transformOrigin: "center", duration: 0.5, delay: 2.3, ease: "back.out(2)" });
    }
  });

  return (
    <section ref={root} className="under-header site-dark site-glow overflow-hidden">
      <div aria-hidden="true" className="site-spotlight pointer-events-none absolute inset-0 -z-10 hidden lg:block" />
      <svg viewBox="0 0 1440 620" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden h-[46rem] w-full opacity-60 md:block rtl:-scale-x-100">
        <path data-growth d="M-20 566 C180 560 260 470 420 486 S660 560 800 430 S1010 330 1120 250 S1250 120 1316 96" stroke="url(#growth)" strokeWidth="3" strokeLinecap="round" />
        <path data-tip d="M1312 72 l34 20 a4 4 0 0 1 0 7 l-34 20 a4 4 0 0 1-6-3.5 v-40 a4 4 0 0 1 6-3.5Z" fill="#f22e52" />
        <defs><linearGradient id="growth" x1="0" x2="1"><stop offset="0.42" stopColor="#d90b1c" stopOpacity="0" /><stop offset="0.62" stopColor="#d90b1c" /><stop offset="1" stopColor="#f22e52" /></linearGradient></defs>
      </svg>

      <div className="container-enterprise pb-28 pt-16 sm:pt-20 lg:pb-40 lg:pt-24">
        <div className="overflow-hidden pb-[0.12em]"><h1 className="heading-hero max-w-[13ch] rtl:max-w-[18ch]">{copy.title}</h1></div>
        <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <p data-in className="max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl sm:leading-9">{copy.description}</p>
          <div>
            <div data-in className="flex flex-col gap-3 sm:flex-row [&_a]:w-full [&>span]:w-full sm:[&_a]:w-auto sm:[&>span]:w-auto">
              <PrimaryCta href="/start-free-trial">{copy.cta}</PrimaryCta>
              <GhostCta href="/book-demo">Book a demo</GhostCta>
            </div>
            <ul data-in className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {["No credit card required", "14-day free trial", "Cancel anytime"].map((item) => <li key={item} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-primary-400" aria-hidden="true" />{item}</li>)}
            </ul>
          </div>
        </div>
        <div data-in className="mt-14 lg:mt-20"><HeroDashboard /></div>
      </div>
    </section>
  );
}
