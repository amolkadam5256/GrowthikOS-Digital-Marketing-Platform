"use client";

import { cn } from "@/lib/utils";
import ReactEChartsCore from "echarts-for-react/lib/core";
import * as echarts from "echarts/core";
import {
  LineChart, BarChart, PieChart, GaugeChart,
  RadarChart, HeatmapChart, TreemapChart, FunnelChart,
} from "echarts/charts";
import {
  GridComponent, TooltipComponent, LegendComponent,
  TitleComponent, DataZoomComponent, ToolboxComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

// Register once
echarts.use([
  LineChart, BarChart, PieChart, GaugeChart, RadarChart, HeatmapChart, TreemapChart, FunnelChart,
  GridComponent, TooltipComponent, LegendComponent, TitleComponent, DataZoomComponent, ToolboxComponent,
  CanvasRenderer,
]);

// ── Base Chart Wrapper ──────────────────────────────────────────────────────

export type ChartProps = {
  option: echarts.EChartsCoreOption;
  height?: number | string;
  className?: string;
  loading?: boolean;
};

export function Chart({ option, height = 300, className, loading }: ChartProps) {
  return (
    <ReactEChartsCore
      echarts={echarts}
      option={option}
      style={{ height, width: "100%" }}
      className={cn(className)}
      showLoading={loading}
      notMerge
      lazyUpdate
      opts={{ renderer: "canvas" }}
    />
  );
}

// ── Chart Card ──────────────────────────────────────────────────────────────

export function ChartCard({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-foreground">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </div>
  );
}

// ── Quick Chart Helpers ─────────────────────────────────────────────────────

const baseTheme = {
  textStyle: { fontFamily: "var(--font-geist-sans), sans-serif" },
  backgroundColor: "transparent",
};

const baseGrid = { top: 30, right: 16, bottom: 30, left: 50, containLabel: false };

export function lineOption(data: {
  categories: string[];
  series: Array<{ name: string; data: number[]; color?: string }>;
  showArea?: boolean;
}): echarts.EChartsCoreOption {
  return {
    ...baseTheme,
    grid: baseGrid,
    tooltip: { trigger: "axis", backgroundColor: "var(--card)", borderColor: "var(--border)", textStyle: { color: "var(--foreground)", fontSize: 12 } },
    xAxis: { type: "category", data: data.categories, axisLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } }, axisLabel: { color: "rgba(255,255,255,0.4)", fontSize: 10 } },
    yAxis: { type: "value", splitLine: { lineStyle: { color: "rgba(255,255,255,0.04)" } }, axisLabel: { color: "rgba(255,255,255,0.3)", fontSize: 10 } },
    series: data.series.map((s) => ({
      name: s.name,
      type: "line" as const,
      data: s.data,
      smooth: true,
      symbol: "circle",
      symbolSize: 6,
      lineStyle: { width: 2, color: s.color || "#d90b1c" },
      itemStyle: { color: s.color || "#d90b1c" },
      areaStyle: data.showArea ? { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: (s.color || "#d90b1c") + "30" },
        { offset: 1, color: (s.color || "#d90b1c") + "05" },
      ]) } : undefined,
    })),
  };
}

export function barOption(data: {
  categories: string[];
  series: Array<{ name: string; data: number[]; color?: string }>;
  stacked?: boolean;
}): echarts.EChartsCoreOption {
  return {
    ...baseTheme,
    grid: baseGrid,
    tooltip: { trigger: "axis", backgroundColor: "var(--card)", borderColor: "var(--border)", textStyle: { color: "var(--foreground)", fontSize: 12 } },
    xAxis: { type: "category", data: data.categories, axisLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } }, axisLabel: { color: "rgba(255,255,255,0.4)", fontSize: 10 } },
    yAxis: { type: "value", splitLine: { lineStyle: { color: "rgba(255,255,255,0.04)" } }, axisLabel: { color: "rgba(255,255,255,0.3)", fontSize: 10 } },
    series: data.series.map((s) => ({
      name: s.name,
      type: "bar" as const,
      data: s.data,
      stack: data.stacked ? "total" : undefined,
      barMaxWidth: 32,
      itemStyle: { color: s.color || "#d90b1c", borderRadius: [4, 4, 0, 0] },
    })),
  };
}

export function pieOption(data: {
  items: Array<{ name: string; value: number; color?: string }>;
  donut?: boolean;
}): echarts.EChartsCoreOption {
  return {
    ...baseTheme,
    tooltip: { trigger: "item", backgroundColor: "var(--card)", borderColor: "var(--border)", textStyle: { color: "var(--foreground)", fontSize: 12 } },
    series: [{
      type: "pie" as const,
      radius: data.donut ? ["50%", "75%"] : "75%",
      center: ["50%", "50%"],
      data: data.items.map((item) => ({
        name: item.name,
        value: item.value,
        itemStyle: { color: item.color },
      })),
      label: { color: "rgba(255,255,255,0.5)", fontSize: 11 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: "rgba(0,0,0,0.3)" } },
    }],
  };
}

// ── Sparkline ───────────────────────────────────────────────────────────────

export function Sparkline({
  data,
  color = "#d90b1c",
  height = 32,
  className,
}: {
  data: number[];
  color?: string;
  height?: number;
  className?: string;
}) {
  const option: echarts.EChartsCoreOption = {
    ...baseTheme,
    grid: { top: 2, right: 2, bottom: 2, left: 2 },
    xAxis: { type: "category", show: false, data: data.map((_, i) => i) },
    yAxis: { type: "value", show: false },
    series: [{
      type: "line" as const,
      data,
      smooth: true,
      symbol: "none",
      lineStyle: { width: 1.5, color },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: color + "25" },
        { offset: 1, color: color + "05" },
      ]) },
    }],
  };
  return <Chart option={option} height={height} className={className} />;
}

// ── Radar Chart Helper ──────────────────────────────────────────────────────

export function radarOption(data: {
  indicators: Array<{ name: string; max: number }>;
  series: Array<{ name: string; values: number[]; color?: string }>;
}): echarts.EChartsCoreOption {
  return {
    ...baseTheme,
    tooltip: { backgroundColor: "var(--card)", borderColor: "var(--border)", textStyle: { color: "var(--foreground)", fontSize: 12 } },
    radar: {
      indicator: data.indicators.map((ind) => ({ name: ind.name, max: ind.max })),
      shape: "polygon",
      splitNumber: 4,
      axisName: { color: "rgba(255,255,255,0.5)", fontSize: 11 },
      splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } },
      splitArea: { show: false },
      axisLine: { lineStyle: { color: "rgba(255,255,255,0.08)" } },
    },
    series: [{
      type: "radar" as const,
      data: data.series.map((s) => ({
        name: s.name,
        value: s.values,
        lineStyle: { color: s.color || "#d90b1c", width: 2 },
        itemStyle: { color: s.color || "#d90b1c" },
        areaStyle: { color: (s.color || "#d90b1c") + "20" },
      })),
    }],
  };
}

// ── Gauge Chart Helper ──────────────────────────────────────────────────────

export function gaugeOption(data: {
  value: number;
  min?: number;
  max?: number;
  title?: string;
  color?: string;
  showDetail?: boolean;
}): echarts.EChartsCoreOption {
  return {
    ...baseTheme,
    series: [{
      type: "gauge" as const,
      min: data.min ?? 0,
      max: data.max ?? 100,
      progress: { show: true, width: 12, itemStyle: { color: data.color || "#d90b1c" } },
      axisLine: { lineStyle: { width: 12, color: [[1, "rgba(255,255,255,0.06)"]] } },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      pointer: { show: false },
      anchor: { show: false },
      title: { show: data.showDetail !== false, offsetCenter: [0, "30%"], fontSize: 12, color: "rgba(255,255,255,0.5)" },
      detail: {
        show: data.showDetail !== false,
        valueAnimation: true,
        offsetCenter: [0, "0%"],
        fontSize: 24,
        fontWeight: "bold",
        color: "rgba(255,255,255,0.9)",
        formatter: "{value}%",
      },
      data: [{ value: data.value, name: data.title || "" }],
    }],
  };
}

// ── Funnel Chart Helper ─────────────────────────────────────────────────────

export function funnelOption(data: {
  items: Array<{ name: string; value: number; color?: string }>;
  sort?: "ascending" | "descending";
}): echarts.EChartsCoreOption {
  return {
    ...baseTheme,
    tooltip: { trigger: "item", backgroundColor: "var(--card)", borderColor: "var(--border)", textStyle: { color: "var(--foreground)", fontSize: 12 } },
    series: [{
      type: "funnel" as const,
      left: "10%",
      top: 20,
      bottom: 20,
      width: "80%",
      sort: data.sort || "descending",
      gap: 2,
      label: { show: true, position: "inside", color: "#fff", fontSize: 11 },
      data: data.items.map((item) => ({
        name: item.name,
        value: item.value,
        itemStyle: { color: item.color },
      })),
    }],
  };
}

// ── Heatmap Chart Helper ────────────────────────────────────────────────────

export function heatmapOption(data: {
  xLabels: string[];
  yLabels: string[];
  values: [number, number, number][];
  min?: number;
  max?: number;
  color?: string;
}): echarts.EChartsCoreOption {
  return {
    ...baseTheme,
    grid: { top: 10, right: 60, bottom: 40, left: 60 },
    tooltip: { backgroundColor: "var(--card)", borderColor: "var(--border)", textStyle: { color: "var(--foreground)", fontSize: 12 } },
    xAxis: { type: "category", data: data.xLabels, splitArea: { show: true }, axisLabel: { color: "rgba(255,255,255,0.4)", fontSize: 10 } },
    yAxis: { type: "category", data: data.yLabels, splitArea: { show: true }, axisLabel: { color: "rgba(255,255,255,0.4)", fontSize: 10 } },
    visualMap: {
      min: data.min ?? 0,
      max: data.max ?? 100,
      calculable: true,
      orient: "vertical",
      right: 0,
      top: "center",
      inRange: { color: [data.color ? data.color + "10" : "#d90b1c10", data.color || "#d90b1c"] },
      textStyle: { color: "rgba(255,255,255,0.4)" },
    },
    series: [{
      type: "heatmap" as const,
      data: data.values,
      label: { show: false },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: "rgba(0,0,0,0.3)" } },
    }],
  };
}

// ── Treemap Chart Helper ────────────────────────────────────────────────────

export function treemapOption(data: {
  items: Array<{ name: string; value: number; color?: string; children?: unknown[] }>;
  title?: string;
}): echarts.EChartsCoreOption {
  return {
    ...baseTheme,
    tooltip: { backgroundColor: "var(--card)", borderColor: "var(--border)", textStyle: { color: "var(--foreground)", fontSize: 12 } },
    series: [{
      type: "treemap" as const,
      data: data.items.map((item) => ({
        name: item.name,
        value: item.value,
        itemStyle: item.color ? { color: item.color } : undefined,
        children: item.children,
      })),
      label: { show: true, formatter: "{b}", color: "#fff", fontSize: 11 },
      breadcrumb: { show: false },
      levels: [{
        itemStyle: { borderColor: "rgba(255,255,255,0.1)", borderWidth: 2, gapWidth: 2 },
      }],
    }],
  };
}
