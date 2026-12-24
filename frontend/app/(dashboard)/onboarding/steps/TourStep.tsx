"use client";

import { useState } from "react";
import { Map, Play, CheckCircle2, ArrowRight, Layout, Bell, Search, Settings, Keyboard } from "lucide-react";
import { cn } from "@/lib/utils";

interface TourStepProps {
  onComplete: () => void;
  onSkip: () => void;
}

const TOUR_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: Layout, desc: "Your central command center for all metrics and activity" },
  { key: "sidebar", label: "Sidebar Navigation", icon: Layout, desc: "Quick access to all your modules and settings" },
  { key: "notifications", label: "Notifications", icon: Bell, desc: "Stay updated with real-time alerts and updates" },
  { key: "search", label: "Search & Command Palette", icon: Search, desc: "Press Ctrl+K to quickly find anything" },
  { key: "settings", label: "Settings", icon: Settings, desc: "Customize your workspace and preferences" },
  { key: "shortcuts", label: "Keyboard Shortcuts", icon: Keyboard, desc: "Speed up your workflow with shortcuts" },
];

export function TourStep({ onComplete, onSkip }: TourStepProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [started, setStarted] = useState(false);

  const handleStart = () => setStarted(true);
  const handleNext = () => {
    if (activeIdx < TOUR_ITEMS.length - 1) {
      setActiveIdx(activeIdx + 1);
    }
  };
  const handleFinish = () => onComplete();

  if (!started) {
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <Map className="h-6 w-6 text-primary-400" />
        </div>
        <div className="space-y-2">
          <h2 className="heading-card text-foreground">Product Tour</h2>
          <p className="text-xs text-foreground/50 max-w-sm mx-auto">
            Take a quick interactive tour to learn about the key features of your dashboard.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <button
            onClick={handleStart}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-600"
          >
            <Play className="h-4 w-4" /> Start Tour
          </button>
          <button
            onClick={onSkip}
            className="text-xs text-foreground/40 hover:text-foreground/60 transition-colors"
          >
            Skip tour
          </button>
        </div>
      </div>
    );
  }

  const current = TOUR_ITEMS[activeIdx];
  const isLast = activeIdx === TOUR_ITEMS.length - 1;

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
          <Map className="h-6 w-6 text-primary-400" />
        </div>
        <h2 className="heading-card text-foreground">Product Tour</h2>
        <p className="text-xs text-foreground/50">Step {activeIdx + 1} of {TOUR_ITEMS.length}</p>
      </div>

      {/* Tour Item */}
      <div className="rounded-xl border border-border bg-muted p-6 text-center space-y-4">
        <current.icon className="mx-auto h-10 w-10 text-primary-400" />
        <h3 className="text-lg font-semibold text-foreground">{current.label}</h3>
        <p className="text-sm text-foreground/60">{current.desc}</p>
      </div>

      {/* Progress */}
      <div className="flex gap-1">
        {TOUR_ITEMS.map((_, idx) => (
          <div
            key={idx}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              idx <= activeIdx ? "bg-primary" : "bg-muted",
            )}
          />
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onSkip}
          className="rounded-lg border border-border px-4 py-2 text-xs text-foreground/50 hover:text-foreground transition-colors"
        >
          Skip
        </button>
        {isLast ? (
          <button
            onClick={handleFinish}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-600"
          >
            <CheckCircle2 className="h-4 w-4" /> Finish Tour
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-600"
          >
            Next <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
