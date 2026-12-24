"use client";

// ── Enterprise Module Framework – Module Overview ───────────────────────────
// Generic overview page for any module. Shows module description, stats,
// getting started steps, and links to key sections.

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ModuleManifest, AnalyticsMetric } from "@/lib/framework/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";

// ── Props ───────────────────────────────────────────────────────────────────
export type ModuleOverviewProps = {
  manifest: ModuleManifest;
  metrics?: AnalyticsMetric[];
  isLoading?: boolean;
};

// ── Component ───────────────────────────────────────────────────────────────
export function ModuleOverview({ manifest, metrics = [], isLoading = false }: ModuleOverviewProps) {
  const primaryNav = manifest.navigation.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className={cn(
              "grid h-14 w-14 shrink-0 place-items-center rounded-xl",
              manifest.theme.iconBg,
              manifest.theme.iconText
            )}>
              <manifest.icon className="h-7 w-7" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="heading-card text-foreground">{manifest.name}</h2>
                {manifest.isBeta && <Badge variant="outline" className="text-2xs">Beta</Badge>}
                {manifest.isExperimental && <Badge variant="outline" className="text-2xs">Experimental</Badge>}
              </div>
              <p className="mt-1 max-w-lg text-sm text-muted-foreground">{manifest.longDescription}</p>
            </div>
          </div>
          <Link href={manifest.defaultRoute}>
            <Button size="sm">
              Get Started
              <ArrowRight className="ms-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Card>

      {/* Metrics */}
      {metrics.length > 0 && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-5">
                <p className="text-sm text-muted-foreground">{m.label}</p>
                <p className="mt-2 text-2xl font-bold">{String(m.value)}</p>
                {m.changeLabel && (
                  <p className="mt-1 text-xs text-muted-foreground">{m.changeLabel}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </section>
      )}

      {/* Navigation Cards */}
      <section>
        <h3 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Sections
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {primaryNav.map((nav) => (
            <Link
              key={nav.slug}
              href={`${manifest.route}/${nav.slug}`}
              className="group rounded-lg border p-4 transition hover:border-primary/50 hover:bg-accent/50"
            >
              <div className="flex items-start justify-between">
                <nav.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary-400 transition" />
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
              </div>
              <h4 className="mt-3 font-semibold">{nav.label}</h4>
              <p className="mt-1 text-sm text-muted-foreground">{nav.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* API & Integration Info */}
      {manifest.api.endpoints.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">API Endpoints</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {manifest.api.endpoints.slice(0, 8).map((ep) => (
                <div key={ep.path} className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2 text-sm">
                  <Badge variant="outline" className="text-2xs font-mono uppercase">
                    {ep.method}
                  </Badge>
                  <code className="flex-1 text-xs font-mono text-muted-foreground">{ep.path}</code>
                  {ep.description && (
                    <span className="text-xs text-muted-foreground">{ep.description}</span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Module Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Module Information</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 sm:grid-cols-2">
            <InfoRow label="Version" value={manifest.version} />
            <InfoRow label="Category" value={manifest.category} />
            <InfoRow label="Required Plan" value={manifest.requiredPlan} />
            <InfoRow label="Status" value={manifest.status} />
            <InfoRow label="Health" value={manifest.health} />
            <InfoRow label="Owner" value={manifest.owner} />
            {manifest.documentationUrl && (
              <InfoRow label="Documentation" value={manifest.documentationUrl} isLink />
            )}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}

function InfoRow({ label, value, isLink = false }: { label: string; value: string; isLink?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      {isLink ? (
        <dd>
          <a href={value} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm font-medium text-primary-400 hover:underline">
            View <ExternalLink className="h-3 w-3" />
          </a>
        </dd>
      ) : (
        <dd className="text-sm font-medium capitalize">{value}</dd>
      )}
    </div>
  );
}
