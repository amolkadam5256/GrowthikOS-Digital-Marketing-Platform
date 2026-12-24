import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Magnetic, Reveal } from "./motion";

type Tone = "white" | "mist" | "navy" | "blue";
export const toneClass: Record<Tone, string> = { white: "site", mist: "site-mist", navy: "site-navy", blue: "site-blue" };

/** One section of a page. The tone sets all colors inside it. */
export function Band({ tone = "white", id, glow, className, children }: { tone?: Tone; id?: string; glow?: boolean; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn(toneClass[tone], "scroll-mt-20 py-20 sm:py-28 lg:py-32", glow && "site-glow", className)}>
      {glow && <div aria-hidden="true" className="site-spotlight pointer-events-none absolute inset-0 -z-10 hidden lg:block" />}
      <div className="container-enterprise">{children}</div>
    </section>
  );
}

/** Heading on one side, the explanation and an optional link on the other. */
export function Head({ title, copy, action, note }: { title: string; copy?: string; action?: ReactNode; note?: ReactNode }) {
  return (
    <Reveal className="mb-12 grid grid-cols-1 gap-6 sm:mb-16 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
      <h2 className="heading-section">{title}</h2>
      {(copy || action || note) && (
        <div className="max-w-md lg:justify-self-end">
          {copy && <p className="text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">{copy}</p>}
          {note && <div className="mt-4">{note}</div>}
          {action && <div className="mt-6">{action}</div>}
        </div>
      )}
    </Reveal>
  );
}

const cta = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export function PrimaryCta({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Magnetic>
      <Link href={href} className={cn(cta, "group bg-primary text-white hover:bg-primary-600")}>
        {children}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
      </Link>
    </Magnetic>
  );
}

export function GhostCta({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className={cn(cta, "border border-input text-foreground hover:border-foreground")}>{children}</Link>;
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2 font-semibold text-primary-400 underline-offset-4 hover:underline">
      {children}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
    </Link>
  );
}

/** Marks anything that does not work yet. Remove it only in the change that makes the thing work. */
export function Soon({ className, children = "Soon" }: { className?: string; children?: string }) {
  return <span className={cn("inline-flex shrink-0 items-center rounded-full border border-dashed border-input px-2.5 py-0.5 text-xs font-medium text-muted-foreground", className)}>{children}</span>;
}

export function Sample({ className }: { className?: string }) {
  return <span className={cn("shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground", className)}>Sample data</span>;
}

/** The play mark of the logo, used as a bullet and a pointer. */
export function PlayMark({ className }: { className?: string }) {
  return <svg viewBox="0 0 12 14" aria-hidden="true" className={cn("h-3 w-auto shrink-0 rtl:-scale-x-100", className)}><path d="M1.6.6 11.4 6a1.1 1.1 0 0 1 0 2L1.6 13.4A1.1 1.1 0 0 1 0 12.4V1.6A1.1 1.1 0 0 1 1.6.6Z" fill="currentColor" /></svg>;
}
