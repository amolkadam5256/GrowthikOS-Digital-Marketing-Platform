import { Calendar, Check, FileText, Heart, Image as ImageIcon, Mail, MousePointer2, Search, Sparkles, Zap, Bot, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * One drawing per product, made from the product's own interface: a chat for WhatsApp, a board for CRM.
 * They hold no words, so they need no translation, and take their colors from the section they stand in.
 */
const Bar = ({ w = "100%", className }: { w?: string; className?: string }) => <span className={cn("block h-1.5 rounded-full bg-foreground/15", className)} style={{ width: w }} />;
const Tile = ({ className, children }: { className?: string; children?: React.ReactNode }) => <div className={cn("rounded-lg border border-border bg-card p-2.5", className)}>{children}</div>;
const Icon = ({ as: As, className }: { as: LucideIcon; className?: string }) => <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary text-white", className)}><As className="h-3.5 w-3.5" /></span>;

function Line({ d, color, area }: { d: string; color: string; area?: boolean }) {
  return (
    <>
      {area && <path d={`${d} V100 H0 Z`} fill={color} opacity="0.12" />}
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </>
  );
}

const Chat = () => (
  <div className="flex h-full flex-col justify-end gap-2">
    <span className="w-3/5 rounded-xl rounded-ss-sm border border-border bg-card p-2.5"><Bar /><Bar w="60%" className="mt-1.5" /></span>
    <span className="w-1/2 self-end rounded-xl rounded-ee-sm bg-primary p-2.5"><Bar className="bg-white/70" /><Bar w="70%" className="mt-1.5 bg-white/50" /></span>
    <span className="flex w-2/5 items-center gap-1 rounded-xl rounded-ss-sm border border-border bg-card p-2.5">{[0, 1, 2].map((i) => <i key={i} className="typing-dot h-1.5 w-1.5 rounded-full bg-foreground/50" style={{ animationDelay: `${i * 160}ms` }} />)}</span>
    <div className="flex gap-1.5 text-success"><Check className="h-3.5 w-3.5" /><Check className="-ms-3 h-3.5 w-3.5" /></div>
  </div>
);
const Letter = () => (
  <div className="relative h-full">
    <Tile className="absolute inset-x-[14%] top-[6%] h-3/4 rotate-[4deg] opacity-60" />
    <Tile className="absolute inset-x-[10%] bottom-[4%] top-[10%] -rotate-2 p-0">
      <div className="flex h-2/5 items-center justify-center rounded-t-lg bg-[linear-gradient(110deg,var(--primary),var(--rose))] text-white"><Mail className="h-7 w-7" /></div>
      <div className="space-y-2 p-3"><Bar w="75%" className="h-2 bg-foreground/60" /><Bar /><Bar w="85%" /><span className="mt-1 block h-5 w-16 rounded-full bg-primary" /></div>
    </Tile>
  </div>
);
const Board = () => (
  <div className="grid h-full grid-cols-3 gap-2">
    {[3, 2, 1].map((n, c) => (
      <div key={c} className="space-y-2 rounded-lg bg-foreground/5 p-1.5">
        <Bar w="55%" className={["bg-(--neutral)", "bg-primary", "bg-success"][c]} />
        {Array.from({ length: n }, (_, i) => <Tile key={i} className={cn("space-y-1.5 p-2", c === 1 && i === 0 && "rotate-3 border-primary shadow-lg")}><Bar /><div className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded-full bg-primary/30" /><Bar w="50%" /></div></Tile>)}
      </div>
    ))}
  </div>
);
const Rank = () => (
  <div className="flex h-full flex-col justify-center gap-2">
    <Tile className="flex items-center gap-2 rounded-full"><Search className="h-3.5 w-3.5 text-primary-400" /><Bar w="55%" /></Tile>
    {[[1, "78%"], [2, "62%"], [3, "70%"]].map(([n, w]) => (
      <Tile key={n} className={cn("flex items-center gap-2.5", n === 1 && "border-primary")}>
        <b className={cn("text-xs tabular-nums", n === 1 ? "text-primary-400" : "text-muted-foreground")}>{n}</b><Bar w={String(w)} className={n === 1 ? "bg-primary" : ""} />
        {n === 1 && <span className="ms-auto text-xs font-bold text-success">▲</span>}
      </Tile>
    ))}
  </div>
);
const Bars = () => (
  <div className="flex h-full items-end gap-1.5" dir="ltr">
    {[34, 46, 40, 58, 52, 70, 64, 86].map((h, i) => <span key={i} className={cn("flex-1 rounded-t-md", i === 7 ? "bg-(--contrast)" : "bg-primary")} style={{ height: `${h}%`, opacity: i === 7 ? 1 : 0.35 + i * 0.09 }} />)}
  </div>
);
const Advert = () => (
  <div className="flex h-full items-center justify-center gap-3">
    <Tile className="w-1/2 rotate-[-3deg] space-y-2">
      <div className="flex items-center gap-1.5"><i className="h-5 w-5 rounded-full bg-primary" /><Bar w="50%" /></div>
      <div className="grid aspect-[4/3] place-items-center rounded-md bg-[linear-gradient(140deg,var(--rose),var(--primary))] text-white"><ImageIcon className="h-6 w-6" /></div>
      <div className="flex items-center justify-between"><Heart className="h-3.5 w-3.5 fill-(--mark) text-(--mark)" /><span className="h-4 w-12 rounded bg-primary" /></div>
    </Tile>
    <div className="w-1/4 space-y-2">{[90, 65, 40].map((w) => <Tile key={w} className="space-y-1.5"><Bar w="60%" /><Bar w={`${w}%`} className="bg-primary" /></Tile>)}</div>
  </div>
);
const Month = ({ marks }: { marks: Record<number, string> }) => (
  <div className="grid h-full grid-cols-7 gap-1.5">
    {Array.from({ length: 28 }, (_, i) => <span key={i} className={cn("rounded-md border border-border bg-card", marks[i])} />)}
  </div>
);
const Lines = () => (
  <div className="flex h-full flex-col gap-2">
    <div className="grid grid-cols-3 gap-2">{["var(--primary)", "var(--contrast)", "var(--neutral)"].map((c) => <Tile key={c} className="space-y-1.5"><Bar w="50%" /><span className="block h-2.5 w-3/4 rounded-sm" style={{ background: c }} /></Tile>)}</div>
    <Tile className="min-h-0 flex-1 overflow-hidden p-0"><svg viewBox="0 0 200 100" preserveAspectRatio="none" className="h-full w-full"><Line d="M0 78 L28 64 L56 70 L84 46 L112 52 L140 28 L168 34 L200 12" color="var(--primary)" area /><Line d="M0 88 L28 84 L56 74 L84 78 L112 66 L140 68 L168 54 L200 50" color="var(--contrast)" /></svg></Tile>
  </div>
);
const Prompt = () => (
  <div className="flex h-full flex-col justify-center gap-2.5">
    <Tile className="flex items-start gap-2.5 border-primary/50"><Icon as={Sparkles} className="bg-[linear-gradient(135deg,var(--primary),var(--rose))]" /><div className="flex-1 space-y-2 pt-1"><Bar w="92%" /><Bar w="80%" /><Bar w="45%" className="bg-primary" /></div></Tile>
    <div className="flex gap-2">{[ImageIcon, FileText, Search].map((I, i) => <Tile key={i} className="flex flex-1 items-center justify-center py-3"><I className="h-4 w-4 text-primary-400" /></Tile>)}</div>
  </div>
);
const Flow = () => (
  <div className="relative h-full" dir="ltr">
    <svg viewBox="0 0 200 120" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" stroke="var(--primary)" strokeWidth="2" strokeDasharray="4 4"><path d="M30 60 C70 60 60 24 100 24 S150 60 172 60 M30 60 C70 60 60 98 100 98 S150 60 172 60" vectorEffect="non-scaling-stroke" /></svg>
    {([[Zap, "6%", "50%"], [Bot, "44%", "20%"], [Users, "44%", "80%"], [Mail, "80%", "50%"]] as const).map(([I, left, top], i) => <span key={i} className={cn("absolute grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl border shadow-sm", i === 0 ? "border-primary bg-primary text-white" : "border-border bg-card text-primary-400")} style={{ left, top }}><I className="h-4 w-4" /></span>)}
  </div>
);
const Page = () => (
  <div className="relative h-full">
    <Tile className="flex h-full flex-col gap-2 p-0">
      <div className="flex gap-1 border-b border-border p-2">{[0, 1, 2].map((i) => <i key={i} className="h-1.5 w-1.5 rounded-full bg-foreground/25" />)}</div>
      <div className="grid flex-1 grid-cols-2 gap-2 px-3"><div className="space-y-2 self-center"><Bar className="h-2.5 bg-foreground/70" /><Bar w="70%" className="h-2.5 bg-foreground/70" /><span className="block h-4 w-12 rounded-full bg-primary" /></div><div className="rounded-md border-2 border-dashed border-primary bg-primary/10" /></div>
      <div className="grid grid-cols-3 gap-2 p-3 pt-0">{[0, 1, 2].map((i) => <span key={i} className="h-7 rounded-md bg-foreground/8" />)}</div>
    </Tile>
    <MousePointer2 className="absolute bottom-[34%] end-[12%] h-5 w-5 fill-foreground text-background" />
  </div>
);
const Tasks = () => (
  <div className="flex h-full flex-col justify-center gap-2">
    {[[true, "70%", "100%"], [true, "55%", "100%"], [false, "80%", "60%"], [false, "45%", "20%"]].map(([done, w, p], i) => (
      <Tile key={i} className="flex items-center gap-2.5"><span className={cn("grid h-4 w-4 shrink-0 place-items-center rounded border", done ? "border-primary bg-primary text-white" : "border-input")}>{done && <Check className="h-3 w-3" />}</span><Bar w={String(w)} /><span className="ms-auto h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-foreground/10"><i className="block h-full rounded-full bg-success" style={{ width: String(p) }} /></span></Tile>
    ))}
  </div>
);
const Bill = () => (
  <div className="relative mx-auto h-full w-3/5">
    <Tile className="flex h-full flex-col gap-2.5 rounded-b-none p-4">
      <div className="flex justify-between"><Icon as={FileText} /><Bar w="30%" className="mt-2" /></div>
      {[60, 75, 50].map((w) => <div key={w} className="flex justify-between"><Bar w={`${w}%`} /><Bar w="14%" /></div>)}
      <div className="mt-auto flex items-center justify-between border-t border-border pt-2.5"><Bar w="25%" /><b className="text-lg text-foreground">₹</b></div>
    </Tile>
    <span className="absolute -end-5 bottom-8 grid h-12 w-12 rotate-12 place-items-center rounded-full bg-success text-white"><Check className="h-6 w-6" /></span>
  </div>
);
const Library = () => (
  <div className="grid h-full grid-cols-[1fr_1.6fr] gap-2">
    <div className="space-y-2 rounded-lg bg-foreground/5 p-2">{[80, 60, 70, 50, 65].map((w, i) => <Bar key={i} w={`${w}%`} className={i === 1 ? "bg-primary" : ""} />)}</div>
    <Tile className="space-y-2 p-3"><Bar w="65%" className="h-2.5 bg-foreground/70" />{[100, 92, 96, 40].map((w) => <Bar key={w} w={`${w}%`} />)}<span className="flex gap-2 rounded-md bg-primary/10 p-2"><Calendar className="h-3 w-3 text-primary-400" /><Bar w="60%" className="mt-0.5" /></span></Tile>
  </div>
);

const drawings: Record<string, () => React.ReactNode> = {
  "whatsapp-automation": Chat, "email-marketing": Letter, crm: Board, seo: Rank, "google-ads": Bars, "meta-ads": Advert,
  "social-media": () => <Month marks={{ 2: "bg-primary", 4: "bg-(--neutral)", 9: "bg-(--contrast)", 12: "bg-primary", 16: "bg-(--neutral)", 19: "bg-primary", 24: "bg-(--contrast)" }} />,
  analytics: Lines, "ai-assistant": Prompt, automation: Flow, "website-builder": Page, projects: Tasks,
  calendar: () => <Month marks={{ 8: "col-span-3 border-primary bg-primary", 9: "hidden", 10: "hidden", 15: "col-span-2 bg-(--neutral)", 16: "hidden", 21: "border-2 border-primary" }} />,
  invoices: Bill, "knowledge-base": Library,
};

export function ProductDrawing({ slug, className }: { slug: string; className?: string }) {
  const Drawing = drawings[slug];
  return <div aria-hidden="true" className={cn("h-44", className)}>{Drawing && <Drawing />}</div>;
}

/** An abstract scene for each industry, built from a few shapes and the industry's icon. */
export function IndustryDrawing({ icon: I, seed, className }: { icon: LucideIcon; seed: number; className?: string }) {
  const turn = (seed * 47) % 360;
  return (
    <div aria-hidden="true" className={cn("relative grid place-items-center overflow-hidden rounded-3xl bg-primary", className)}>
      <span className="absolute h-[85%] w-[85%] rounded-[38%_62%_55%_45%/48%_42%_58%_52%] bg-(--rose)" style={{ transform: `rotate(${turn}deg) translateX(14%)` }} />
      <span className="absolute h-1/2 w-1/2 rounded-full bg-(--contrast)" style={{ transform: `rotate(${turn + 90}deg) translateX(85%)` }} />
      <span className="absolute h-3/5 w-3/5 rounded-full border border-white/40" />
      <span className="absolute h-4/5 w-4/5 rounded-full border border-white/20" />
      <I className="relative h-[34%] w-[34%] text-white" strokeWidth={1.1} />
    </div>
  );
}
