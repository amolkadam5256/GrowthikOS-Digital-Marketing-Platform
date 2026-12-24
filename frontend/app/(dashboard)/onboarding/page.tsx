"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useOnboardingStore, WIZARD_STEPS, type WizardStep } from "@/store/onboardingStore";
import { useAuthStore } from "@/store";
import * as onboardingApi from "@/services/onboardingService";
import { WelcomeStep } from "./steps/WelcomeStep";
import { OrgSetupStep } from "./steps/OrgSetupStep";
import { WorkspaceStep } from "./steps/WorkspaceStep";
import { TeamInviteStep } from "./steps/TeamInviteStep";
import { ModuleSelectionStep } from "./steps/ModuleSelectionStep";
import { ConfigStep } from "./steps/ConfigStep";
import { SampleDataStep } from "./steps/SampleDataStep";
import { TourStep } from "./steps/TourStep";
import { cn } from "@/lib/utils";
import { Check, ChevronLeft, ChevronRight, X, Loader2 } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    currentStep,
    isCompleted,
    skipped,
    setCurrentStep,
    setCompleted,
    setSkipped,
    setProgress,
    setChecklist,
    setLoading,
    isLoading,
    closeWizard,
  } = useOnboardingStore();

  const [direction, setDirection] = useState(1);

  // Load initial state
  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const overview = await onboardingApi.getOverview();
        setProgress(overview.progress);
        setChecklist(overview.checklist);
        if (overview.progress.is_completed || overview.progress.skipped) {
          router.replace("/home");
        }
      } catch {
        // Backend may not be available; continue with local state
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const goNext = useCallback(() => {
    if (currentStep < WIZARD_STEPS.length - 1) {
      setDirection(1);
      setCurrentStep(currentStep + 1);
    }
  }, [currentStep, setCurrentStep]);

  const goBack = useCallback(() => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep, setCurrentStep]);

  const handleSkip = useCallback(async () => {
    try {
      await onboardingApi.updateProgress({ skipped: true });
    } catch { /* ignore */ }
    setSkipped(true);
    closeWizard();
    router.push("/home");
  }, [router, setSkipped, closeWizard]);

  const handleComplete = useCallback(async () => {
    try {
      await onboardingApi.completeOnboarding();
    } catch { /* ignore */ }
    setCompleted(true);
    closeWizard();
    router.push("/home");
  }, [router, setCompleted, closeWizard]);

  const handleAdvanceStep = useCallback(async (stepNum: number) => {
    try {
      const progress = await onboardingApi.advanceStep(stepNum, true);
      setProgress(progress);
    } catch { /* ignore */ }
  }, [setProgress]);

  if (isCompleted || skipped) return null;

  const stepKey = WIZARD_STEPS[currentStep]?.key;
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === WIZARD_STEPS.length - 1;

  const stepVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir < 0 ? 300 : -300, opacity: 0 }),
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white font-bold text-sm">
            G
          </div>
          <span className="text-sm font-semibold text-foreground">GrowthikOS Setup</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-foreground/50">
            Step {currentStep + 1} of {WIZARD_STEPS.length}
          </span>
          <button
            onClick={handleSkip}
            className="text-xs text-foreground/50 hover:text-foreground transition-colors"
          >
            Skip setup
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-muted">
        <motion.div
          className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${((currentStep + 1) / WIZARD_STEPS.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Step Indicators */}
      <div className="hidden md:flex flex-wrap items-center justify-center gap-1 px-6 py-4">
        {WIZARD_STEPS.map((step, idx) => (
          <button
            key={step.key}
            onClick={() => {
              if (idx <= currentStep) {
                setDirection(idx > currentStep ? 1 : -1);
                setCurrentStep(idx);
              }
            }}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all",
              idx === currentStep
                ? "bg-primary text-white"
                : idx < currentStep
                  ? "bg-primary/20 text-primary-400"
                  : "bg-muted text-foreground/40",
            )}
          >
            {idx < currentStep ? (
              <Check className="h-3 w-3" />
            ) : (
              <span className="flex h-4 w-4 items-center justify-center rounded-full border border-current text-2xs">
                {idx + 1}
              </span>
            )}
            <span className="hidden lg:inline">{step.label}</span>
          </button>
        ))}
      </div>

      {/* Step Content */}
      <div className="flex flex-1 items-center justify-center overflow-x-hidden p-4 sm:p-8">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={stepKey}
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: "easeInOut" }}
            >
              {stepKey === "welcome" && <WelcomeStep onNext={goNext} />}
              {stepKey === "org_setup" && <OrgSetupStep onNext={goNext} onAdvance={() => handleAdvanceStep(currentStep + 1)} />}
              {stepKey === "workspace" && <WorkspaceStep onNext={goNext} onAdvance={() => handleAdvanceStep(currentStep + 1)} />}
              {stepKey === "team_invite" && <TeamInviteStep onNext={goNext} onAdvance={() => handleAdvanceStep(currentStep + 1)} />}
              {stepKey === "module_selection" && <ModuleSelectionStep onNext={goNext} onAdvance={() => handleAdvanceStep(currentStep + 1)} />}
              {stepKey === "config" && <ConfigStep onNext={goNext} onAdvance={() => handleAdvanceStep(currentStep + 1)} />}
              {stepKey === "sample_data" && <SampleDataStep onNext={goNext} onAdvance={() => handleAdvanceStep(currentStep + 1)} />}
              {stepKey === "tour" && <TourStep onComplete={handleComplete} onSkip={handleSkip} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Navigation */}
      <footer className="flex items-center justify-between border-t border-border px-6 py-4">
        <button
          onClick={goBack}
          disabled={isFirstStep}
          className={cn(
            "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
            isFirstStep
              ? "text-foreground/20 cursor-not-allowed"
              : "text-foreground/60 hover:text-foreground hover:bg-muted",
          )}
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </button>

        {!isLastStep && (
          <button
            onClick={goNext}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-600"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </footer>
    </div>
  );
}
