"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";

export type Series = { name: string; color: string; values: number[]; dash?: string; format?: (value: number) => string };

const W = 600;
const H = 220;

/** Small line chart with a value box under the pointer. New values move the line instead of replacing it. */
export function LineChart({ series, labels, label, className }: { series: Series[]; labels: string[]; label: string; className?: string }) {
  const id = useId();
  const [at, setAt] = useState<number | null>(null);
  const last = labels.length - 1;
  const max = Math.max(1, ...series.flatMap((s) => s.values)) * 1.08;
  const x = (i: number) => (i / last) * W;
  const y = (v: number) => H - (v / max) * (H - 12);
  const path = (values: number[]) => values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");

  return (
    <div dir="ltr" className={className}>
      <div
        className="relative h-full touch-pan-y"
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          setAt(Math.max(0, Math.min(last, Math.round(((event.clientX - box.left) / box.width) * last))));
        }}
        onPointerLeave={() => setAt(null)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full overflow-visible" role="img" aria-label={label}>
          <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={series[0].color} stopOpacity="0.28" /><stop offset="1" stopColor={series[0].color} stopOpacity="0" /></linearGradient></defs>
          {[0.25, 0.5, 0.75, 1].map((p) => <line key={p} x1="0" x2={W} y1={H * p} y2={H * p} stroke="var(--border)" vectorEffect="non-scaling-stroke" />)}
          <motion.path animate={{ d: `${path(series[0].values)} L${W} ${H} L0 ${H} Z` }} initial={false} transition={{ duration: 0.5 }} fill={`url(#${id})`} />
          {series.map((s) => <motion.path key={s.name} animate={{ d: path(s.values) }} initial={false} transition={{ duration: 0.5 }} fill="none" stroke={s.color} strokeDasharray={s.dash} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
        </svg>
        {at !== null && (
          <>
            <span className="pointer-events-none absolute inset-y-0 w-px bg-foreground/30" style={{ left: `${(at / last) * 100}%` }} />
            {series.map((s) => <span key={s.name} className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card" style={{ left: `${(at / last) * 100}%`, top: `${(y(s.values[at]) / H) * 100}%`, background: s.color }} />)}
            <div className="pointer-events-none absolute top-0 z-10 rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg" style={at > last / 2 ? { right: `${100 - (at / last) * 100 + 3}%` } : { left: `${(at / last) * 100 + 3}%` }}>
              <p className="text-muted-foreground">{labels[at]}</p>
              {series.map((s) => <p key={s.name} className="mt-1 flex items-center gap-2 whitespace-nowrap font-semibold"><i className="h-2 w-2 rounded-full" style={{ background: s.color }} /><span>{s.name}</span><span className="tabular-nums">{s.format ? s.format(s.values[at]) : s.values[at].toLocaleString("en-IN")}</span></p>)}
            </div>
          </>
        )}
      </div>
      {/* Every label stands under its own point. */}
      <div className="relative mt-3 h-4 text-xs text-muted-foreground" translate="no">{labels.map((l, i) => i % Math.ceil(labels.length / 6) ? null : <span key={l} className="absolute whitespace-nowrap" style={{ left: `${(i / last) * 100}%`, transform: `translateX(-${i === 0 ? 0 : i === last ? 100 : 50}%)` }}>{l}</span>)}</div>
    </div>
  );
}
