import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Opening section of the new pages: a large title, and room for a drawing or a demo. */
export function PageHero({ title, copy, label, actions, children, className }: { title: string; copy: string; label?: ReactNode; actions?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <section className="under-header site-dark site-glow overflow-hidden">
      <div aria-hidden="true" className="site-spotlight pointer-events-none absolute inset-0 -z-10 hidden lg:block" />
      <div className={cn("container-enterprise grid items-center gap-14 py-16 sm:py-20 lg:py-28", children && "lg:grid-cols-[1fr_1.1fr] lg:gap-20", className)}>
        <div>
          {label && <div className="mb-6 flex flex-wrap items-center gap-3 text-lg font-semibold">{label}</div>}
          <h1 className={cn("heading-page", !children && "max-w-5xl")}>{title}</h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl sm:leading-9">{copy}</p>
          {actions && <div className="mt-9 flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
