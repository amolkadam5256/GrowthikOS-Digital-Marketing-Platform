"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tag,
  Plus,
  Search,
  Copy,
  Check,
  Calendar,
  Users,
  Percent,
  DollarSign,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Edit,
} from "lucide-react";

// ─── Demo Data ────────────────────────────────────────────────────────────────

const demoCoupons = [
  {
    id: 1, code: "WELCOME50", description: "50% off for new customers",
    discount_type: "percentage", discount_value: 50, max_redemptions: 1000,
    redemption_count: 342, per_user_limit: 1, is_active: true,
    valid_from: "2025-01-01T00:00:00Z", valid_until: "2025-12-31T23:59:59Z",
    coupon_type: "promo", applicable_plans: ["starter", "professional"],
  },
  {
    id: 2, code: "ANNUAL20", description: "20% off yearly plans",
    discount_type: "percentage", discount_value: 20, max_redemptions: 500,
    redemption_count: 128, per_user_limit: 1, is_active: true,
    valid_from: "2025-01-01T00:00:00Z", valid_until: "2025-12-31T23:59:59Z",
    coupon_type: "seasonal", applicable_plans: null,
  },
  {
    id: 3, code: "FLAT1000", description: "Flat ₹1000 off on Business plan",
    discount_type: "fixed", discount_value: 1000, max_redemptions: 200,
    redemption_count: 67, per_user_limit: 1, is_active: true,
    valid_from: "2025-06-01T00:00:00Z", valid_until: "2025-09-30T23:59:59Z",
    coupon_type: "promo", applicable_plans: ["business"],
  },
  {
    id: 4, code: "REFER200", description: "₹200 credit for referral",
    discount_type: "fixed", discount_value: 200, max_redemptions: null,
    redemption_count: 89, per_user_limit: 5, is_active: true,
    valid_from: null, valid_until: null,
    coupon_type: "referral", applicable_plans: null,
  },
  {
    id: 5, code: "PARTNER30", description: "30% off for partner organizations",
    discount_type: "percentage", discount_value: 30, max_redemptions: 50,
    redemption_count: 12, per_user_limit: 1, is_active: true,
    valid_from: "2025-01-01T00:00:00Z", valid_until: "2026-12-31T23:59:59Z",
    coupon_type: "partner", applicable_plans: ["professional", "business"],
  },
  {
    id: 6, code: "EXPIRED10", description: "10% off - expired",
    discount_type: "percentage", discount_value: 10, max_redemptions: 100,
    redemption_count: 100, per_user_limit: 1, is_active: false,
    valid_from: "2024-01-01T00:00:00Z", valid_until: "2024-12-31T23:59:59Z",
    coupon_type: "promo", applicable_plans: null,
  },
];

function formatDate(dateStr: string | null) {
  if (!dateStr) return "No limit";
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function getCouponTypeBadge(type: string) {
  switch (type) {
    case "promo": return <Badge variant="outline" className="text-xs bg-primary/10 text-primary-400 border-primary/20">Promo</Badge>;
    case "referral": return <Badge variant="outline" className="text-xs bg-primary/10 text-primary-400 border-primary/20">Referral</Badge>;
    case "seasonal": return <Badge variant="outline" className="text-xs bg-muted text-muted-foreground border-warning/20">Seasonal</Badge>;
    case "partner": return <Badge variant="outline" className="text-xs bg-primary/10 text-primary-400 border-primary/20">Partner</Badge>;
    case "credit": return <Badge variant="outline" className="text-xs bg-primary/10 text-primary-400 border-primary/20">Credit</Badge>;
    default: return <Badge variant="outline" className="text-xs">{type}</Badge>;
  }
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState(demoCoupons);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filtered = coupons.filter((c) => {
    const matchesSearch = c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || c.coupon_type === filterType;
    return matchesSearch && matchesType;
  });

  const toggleCoupon = (id: number) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, is_active: !c.is_active } : c)),
    );
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const totalRedemptions = coupons.reduce((sum, c) => sum + c.redemption_count, 0);
  const activeCoupons = coupons.filter((c) => c.is_active).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="heading-app text-foreground">Coupon Management</h1>
        <Button size="sm" className="bg-primary hover:bg-primary-600 text-white" onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-1" /> Create Coupon
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Coupons</p>
          <p className="text-lg font-semibold text-foreground mt-1">{coupons.length}</p>
        </div>
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-xs text-muted-foreground">Active</p>
          <p className="text-lg font-semibold text-primary-400 mt-1">{activeCoupons}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Redemptions</p>
          <p className="text-lg font-semibold text-foreground mt-1">{totalRedemptions.toLocaleString()}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search coupons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>
        <div className="flex gap-1 rounded-lg border border-border p-1">
          {["all", "promo", "referral", "seasonal", "partner"].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={cn(
                "rounded-lg px-3 py-1 text-xs font-medium transition capitalize",
                filterType === type ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Coupon List */}
      <div className="space-y-3">
        {filtered.map((coupon) => {
          const pctUsed = coupon.max_redemptions
            ? Math.round((coupon.redemption_count / coupon.max_redemptions) * 100)
            : 0;
          const isExpired = coupon.valid_until && new Date(coupon.valid_until) < new Date();

          return (
            <div
              key={coupon.id}
              className={cn(
                "rounded-xl border bg-card p-4 transition",
                !coupon.is_active && "opacity-60",
                coupon.is_active ? "border-border" : "border-border/50",
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={cn("rounded-lg p-2", coupon.is_active ? "bg-primary/10" : "bg-muted")}>
                    <Tag className={cn("h-5 w-5", coupon.is_active ? "text-primary-400" : "text-muted-foreground")} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <code className="text-sm font-bold text-foreground">{coupon.code}</code>
                      <button
                        onClick={() => copyCode(coupon.code)}
                        className="text-muted-foreground hover:text-foreground transition"
                      >
                        {copiedCode === coupon.code ? (
                          <Check className="h-3.5 w-3.5 text-primary-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{coupon.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {getCouponTypeBadge(coupon.coupon_type)}
                  <button onClick={() => toggleCoupon(coupon.id)} className="text-muted-foreground hover:text-foreground transition">
                    {coupon.is_active ? (
                      <ToggleRight className="h-6 w-6 text-primary-400" />
                    ) : (
                      <ToggleLeft className="h-6 w-6" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4 mt-4 pt-4 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Discount</p>
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1 mt-0.5">
                    {coupon.discount_type === "percentage" ? (
                      <><Percent className="h-3 w-3 text-primary-400" /> {coupon.discount_value}%</>
                    ) : (
                      <><DollarSign className="h-3 w-3 text-primary-400" /> ₹{coupon.discount_value}</>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Redemptions</p>
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1 mt-0.5">
                    <Users className="h-3 w-3 text-primary-400" />
                    {coupon.redemption_count}{coupon.max_redemptions ? ` / ${coupon.max_redemptions}` : ""}
                  </p>
                  {coupon.max_redemptions && (
                    <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(pctUsed, 100)}%` }} />
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Valid From</p>
                  <p className="text-sm text-foreground mt-0.5 flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    {formatDate(coupon.valid_from)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Valid Until</p>
                  <p className={cn("text-sm mt-0.5 flex items-center gap-1", isExpired ? "text-destructive-text" : "text-foreground")}>
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    {formatDate(coupon.valid_until)}
                    {isExpired && <span className="text-xs">(Expired)</span>}
                  </p>
                </div>
              </div>

              {coupon.applicable_plans && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-1">Applicable Plans:</p>
                  <div className="flex gap-1.5">
                    {coupon.applicable_plans.map((plan) => (
                      <Badge key={plan} variant="outline" className="text-xs capitalize border-border text-muted-foreground">
                        {plan}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <Tag className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-sm font-semibold text-foreground">No coupons found</p>
          <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or filter</p>
        </div>
      )}
    </div>
  );
}
