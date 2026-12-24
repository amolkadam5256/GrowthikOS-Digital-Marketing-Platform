import { cn } from "@/lib/utils";

/** Growthik wordmark for dark backgrounds. Size it with a height class. */
export function Logo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing to optimise
    <img
      src="/brand/growthik-media-wordmark-light.svg"
      alt="Growthik Media"
      width={940}
      height={220}
      className={cn("h-7 w-auto shrink-0", className)}
    />
  );
}

/** Small square play mark, used when the sidebar is collapsed. */
export function LogoMark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing to optimise
    <img
      src="/brand/growthik-media-brand-mark-light.svg"
      alt="Growthik Media"
      width={32}
      height={32}
      className={cn("h-8 w-8 shrink-0", className)}
    />
  );
}
