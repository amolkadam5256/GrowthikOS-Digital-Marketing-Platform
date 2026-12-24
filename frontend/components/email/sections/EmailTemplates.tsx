"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  FileText,
  Plus,
  Search,
  Copy,
  Edit,
  Trash2,
  Eye,
  Mail,
  Layout,
  Columns,
  Type,
  Image as ImageIcon,
  MousePointerClick,
  Star,
  Clock,
  CheckCircle2,
} from "lucide-react";

type Template = {
  id: string;
  name: string;
  category: "newsletter" | "promotional" | "transactional" | "welcome" | "winback";
  status: "published" | "draft";
  thumbnail: string;
  lastUsed: string;
  uses: number;
  openRate: string;
};

const templates: Template[] = [
  { id: "1", name: "Newsletter Digest", category: "newsletter", status: "published", thumbnail: "newsletter", lastUsed: "2 days ago", uses: 42, openRate: "38.4%" },
  { id: "2", name: "Product Launch", category: "promotional", status: "published", thumbnail: "product", lastUsed: "1 week ago", uses: 8, openRate: "45.2%" },
  { id: "3", name: "Welcome Email", category: "welcome", status: "published", thumbnail: "welcome", lastUsed: "Yesterday", uses: 320, openRate: "68.1%" },
  { id: "4", name: "Flash Sale", category: "promotional", status: "published", thumbnail: "sale", lastUsed: "3 days ago", uses: 12, openRate: "51.3%" },
  { id: "5", name: "Abandoned Cart", category: "winback", status: "published", thumbnail: "cart", lastUsed: "5 days ago", uses: 86, openRate: "28.5%" },
  { id: "6", name: "Order Confirmation", category: "transactional", status: "published", thumbnail: "order", lastUsed: "Today", uses: 1240, openRate: "72.4%" },
  { id: "7", name: "Birthday Greeting", category: "promotional", status: "draft", thumbnail: "birthday", lastUsed: "Never", uses: 0, openRate: "-" },
  { id: "8", name: "Re-engagement", category: "winback", status: "draft", thumbnail: "reengage", lastUsed: "Never", uses: 0, openRate: "-" },
];

const categories = [
  { label: "All", value: "all" },
  { label: "Newsletter", value: "newsletter" },
  { label: "Promotional", value: "promotional" },
  { label: "Transactional", value: "transactional" },
  { label: "Welcome", value: "welcome" },
  { label: "Winback", value: "winback" },
];

const blockTypes = [
  { label: "Text Block", icon: Type, description: "Rich text paragraph" },
  { label: "Image", icon: ImageIcon, description: "Single image or banner" },
  { label: "Button", icon: MousePointerClick, description: "Call-to-action button" },
  { label: "Columns", icon: Columns, description: "Multi-column layout" },
  { label: "Divider", icon: Layout, description: "Visual separator" },
  { label: "Social", icon: Mail, description: "Social media links" },
];

export default function EmailTemplates() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selected, setSelected] = useState<Template | null>(null);

  const filtered = templates.filter(
    (t) =>
      (activeCategory === "all" || t.category === activeCategory) &&
      t.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-app text-foreground">Email Templates</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Template gallery, drag-drop editor, reusable blocks, and brand
            templates
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary/15 px-4 py-2 text-sm font-bold text-primary-400 transition hover:bg-primary/25">
          <Plus className="h-4 w-4" />
          New Template
        </button>
      </div>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <FileText className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">8</p>
          <p className="text-xs text-muted-foreground mt-1">Total templates</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <CheckCircle2 className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">6</p>
          <p className="text-xs text-muted-foreground mt-1">Published</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15">
              <Clock className="h-4 w-4 text-primary-400" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">2</p>
          <p className="text-xs text-muted-foreground mt-1">In draft</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-warning/15">
              <Star className="h-4 w-4 text-muted-foreground" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">42%</p>
          <p className="text-xs text-muted-foreground mt-1">Avg open rate</p>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_280px]">
        {/* Template Gallery */}
        <div className="space-y-4">
          {/* Search & Category filter */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search templates..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface pl-10 pr-4 py-2 text-sm text-foreground placeholder-white/30 outline-none focus:border-primary/50"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setActiveCategory(cat.value)}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition",
                    activeCategory === cat.value
                      ? "bg-primary/15 text-primary-400"
                      : "text-muted-foreground hover:bg-surface hover:text-foreground/80",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tpl) => (
              <div
                key={tpl.id}
                onClick={() => setSelected(tpl)}
                className="cursor-pointer rounded-xl border border-border bg-surface p-4 transition hover:border-primary/30 hover:bg-primary/[0.02]"
              >
                {/* Preview */}
                <div className="aspect-[4/3] rounded-lg border border-border bg-gradient-to-br from-secondary to-background mb-3 flex items-center justify-center overflow-hidden">
                  <Mail className="h-8 w-8 text-foreground/10" />
                </div>

                {/* Info */}
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="text-sm font-bold text-foreground truncate">
                    {tpl.name}
                  </h3>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-2xs font-bold uppercase shrink-0",
                      tpl.status === "published"
                        ? "bg-primary/15 text-primary-400"
                        : "bg-surface-strong text-muted-foreground",
                    )}
                  >
                    {tpl.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  {tpl.category} · Used {tpl.uses} times
                </p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{tpl.openRate} open rate</span>
                  <span className="text-foreground/20">{tpl.lastUsed}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Block Library Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-border bg-surface p-4">
            <h3 className="font-bold text-foreground text-sm mb-3">Block Library</h3>
            <p className="text-xs text-muted-foreground mb-3">
              Drag blocks into the editor to compose your email
            </p>
            <div className="space-y-2">
              {blockTypes.map((block) => (
                <div
                  key={block.label}
                  draggable
                  className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 cursor-grab transition hover:border-primary/30 hover:bg-primary/[0.02] active:cursor-grabbing"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/15">
                    <block.icon className="h-3.5 w-3.5 text-primary-400" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-foreground">{block.label}</p>
                    <p className="text-2xs text-muted-foreground">{block.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected template actions */}
          {selected && (
            <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-4">
              <h3 className="font-bold text-foreground text-sm mb-3">
                {selected.name}
              </h3>
              <div className="space-y-2">
                <button className="flex w-full items-center gap-2 rounded-lg bg-primary/15 px-3 py-2 text-xs font-bold text-primary-400 transition hover:bg-primary/25">
                  <Edit className="h-3.5 w-3.5" />
                  Edit Template
                </button>
                <button className="flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground transition hover:bg-surface">
                  <Eye className="h-3.5 w-3.5" />
                  Preview
                </button>
                <button className="flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-bold text-muted-foreground transition hover:bg-surface">
                  <Copy className="h-3.5 w-3.5" />
                  Duplicate
                </button>
                <button className="flex w-full items-center gap-2 rounded-lg border border-primary/15 px-3 py-2 text-xs font-bold text-primary-400/70 transition hover:bg-primary/10">
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          )}

          {/* Brand templates */}
          <div className="rounded-xl border border-border bg-surface p-4">
            <h3 className="font-bold text-foreground text-sm mb-2">Brand Templates</h3>
            <p className="text-xs text-muted-foreground mb-3">
              Pre-styled with your brand colors, logo, and fonts
            </p>
            <div className="space-y-1.5">
              {["Default Brand", "Festive Edition", "Minimal Dark"].map((name) => (
                <div
                  key={name}
                  className="flex items-center gap-2 rounded-lg border border-border bg-surface p-2"
                >
                  <span className="h-6 w-6 rounded-lg bg-gradient-to-br from-primary-500 to-primary-800" />
                  <span className="text-xs font-bold text-muted-foreground">{name}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
