"use client";

import { motion } from "framer-motion";
import { useAuthStore } from "@/store";
import { Rocket, Clock, ListChecks, Sparkles } from "lucide-react";

interface WelcomeStepProps {
  onNext: () => void;
}

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  const { user } = useAuthStore();
  const orgName = user?.name ? `${user.name}'s Organization` : "Your Organization";

  return (
    <div className="space-y-8 text-center">
      {/* Hero Icon */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10"
      >
        <Sparkles className="h-10 w-10 text-primary-400" />
      </motion.div>

      {/* Greeting */}
      <div className="space-y-3">
        <h1 className="heading-app text-foreground">
          Welcome to GrowthikOS{user?.name ? `, ${user.name}` : ""}!
        </h1>
        <p className="text-sm text-foreground/60 max-w-md mx-auto">
          Let&apos;s get {orgName}{" "}set up and ready to go. We&apos;ll walk you through
          a few quick steps to configure your workspace.
        </p>
      </div>

      {/* Info Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-muted p-4 text-center">
          <Clock className="mx-auto h-5 w-5 text-primary-400 mb-2" />
          <p className="text-xs font-medium text-foreground/80">~5 minutes</p>
          <p className="text-2xs text-foreground/40">Estimated setup time</p>
        </div>
        <div className="rounded-xl border border-border bg-muted p-4 text-center">
          <ListChecks className="mx-auto h-5 w-5 text-primary-400 mb-2" />
          <p className="text-xs font-medium text-foreground/80">8 steps</p>
          <p className="text-2xs text-foreground/40">Quick setup wizard</p>
        </div>
        <div className="rounded-xl border border-border bg-muted p-4 text-center">
          <Rocket className="mx-auto h-5 w-5 text-primary-400 mb-2" />
          <p className="text-xs font-medium text-foreground/80">Skip anytime</p>
          <p className="text-2xs text-foreground/40">Resume later</p>
        </div>
      </div>

      {/* Getting Started Guide */}
      <div className="rounded-xl border border-border bg-muted p-5 text-start space-y-3">
        <h3 className="text-sm font-semibold text-foreground">What we&apos;ll set up:</h3>
        <ul className="space-y-2 text-xs text-foreground/60">
          <li className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-primary-400 text-2xs font-bold">1</span>
            Organization details & branding
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-primary-400 text-2xs font-bold">2</span>
            Workspace configuration
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-primary-400 text-2xs font-bold">3</span>
            Team invitations & module selection
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-primary-400 text-2xs font-bold">4</span>
            Initial preferences & dashboard personalization
          </li>
        </ul>
      </div>

      {/* CTA */}
      <button
        onClick={onNext}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3 text-sm font-bold text-white transition hover:bg-primary-600"
      >
        Let&apos;s Get Started <Rocket className="h-4 w-4" />
      </button>
    </div>
  );
}
