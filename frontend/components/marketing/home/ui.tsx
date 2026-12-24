import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 text-sm font-semibold text-primary-400">{children}</p>
  );
}

/** Same spacing, width and heading for every homepage section. */
export function Section({
  id,
  eyebrow,
  title,
  copy,
  tone = "background",
  align = "center",
  children,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  copy?: string;
  tone?: "background" | "card";
  align?: "center" | "left";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-20 py-16 sm:py-24",
        tone === "card" ? "border-y border-border bg-card" : "bg-background",
      )}
    >
      <div className="container-enterprise">
        <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h2 className="heading-section text-foreground">{title}</h2>
          {copy && (
            <p className="mt-4 text-base leading-7 text-muted-foreground">{copy}</p>
          )}
        </div>
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  );
}

export function PrimaryCta({ children, href }: { children: ReactNode; href: string }) {
  return (
    <Button asChild size="lg">
      <Link href={href}>
        {children}
        <ArrowRight aria-hidden="true" />
      </Link>
    </Button>
  );
}

export function GhostCta({ children, href }: { children: ReactNode; href: string }) {
  return (
    <Button asChild size="lg" variant="outline">
      <Link href={href}>{children}</Link>
    </Button>
  );
}
