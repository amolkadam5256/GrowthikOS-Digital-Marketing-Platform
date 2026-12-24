import { integrations, statusLabel, type Integration } from "@/lib/integrations";
import { cn } from "@/lib/utils";
import { Soon } from "./kit";
import { Reveal } from "./motion";

export function BrandIcon({ item, className }: { item: Integration; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-border bg-white", className)} style={{ color: item.color }}>
      {item.path ? <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor"><path d={item.path} /></svg> : <b className="text-xl" translate="no">{item.mark}</b>}
    </span>
  );
}

export function IntegrationGrid({ detailed }: { detailed?: boolean }) {
  return (
    <ul className={cn("grid gap-x-6 border-t border-border", detailed ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6")}>
      {integrations.map((item, i) => (
        <li key={item.name} className="border-b border-border py-6">
          <Reveal fx="zoom-in" delay={(i % 6) * 50} className={cn("flex gap-4", detailed ? "items-start" : "flex-col items-start")}>
            <BrandIcon item={item} />
            <div className="min-w-0">
              <p className="font-semibold" translate="no">{item.name}</p>
              {detailed && <p className="mb-2.5 mt-1 text-sm leading-6 text-muted-foreground">{item.use}</p>}
              {detailed ? <Soon>{statusLabel[item.status]}</Soon> : <p className="mt-0.5 text-sm text-muted-foreground">{statusLabel[item.status]}</p>}
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
