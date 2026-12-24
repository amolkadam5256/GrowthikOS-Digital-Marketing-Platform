"use client";

import { cn } from "@/lib/utils";

// ── Page Layout ─────────────────────────────────────────────────────────────
/** Standard page with max-width container and optional padding */
export function PageLayout({
  children,
  className,
  maxWidth = "xl",
  padding = true,
}: {
  children: React.ReactNode;
  className?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
  padding?: boolean;
}) {
  const widths = {
    sm: "max-w-screen-sm",
    md: "max-w-screen-md",
    lg: "max-w-screen-lg",
    xl: "max-w-screen-xl",
    "2xl": "max-w-[1400px]",
    full: "max-w-full",
  };
  return (
    <div
      className={cn(
        "mx-auto w-full",
        widths[maxWidth],
        padding && "px-4 py-6 sm:px-6 lg:px-8",
        className,
      )}
    >
      {children}
    </div>
  );
}

// ── Settings Layout ─────────────────────────────────────────────────────────
/** Two-column settings layout: sidebar nav + content */
export function SettingsLayout({
  children,
  nav,
  title,
  description,
}: {
  children: React.ReactNode;
  nav: React.ReactNode;
  title?: string;
  description?: string;
}) {
  return (
    <PageLayout maxWidth="2xl">
      {title && (
        <div className="mb-6">
          <h1 className="heading-app text-foreground">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar nav */}
        <aside className="w-full shrink-0 lg:w-56">
          <nav className="flex flex-col gap-1">{nav}</nav>
        </aside>
        {/* Content */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </PageLayout>
  );
}

// ── Split Layout ────────────────────────────────────────────────────────────
/** Two-panel split layout (e.g., auth pages, onboarding) */
export function SplitLayout({
  left,
  right,
  rightClassName,
  hideRightOnMobile = true,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  rightClassName?: string;
  hideRightOnMobile?: boolean;
}) {
  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-16">
        <div className="mx-auto w-full max-w-md">{left}</div>
      </div>
      <div
        className={cn(
          "flex w-1/2 flex-col justify-center border-s border-border bg-card p-16 text-foreground",
          hideRightOnMobile && "hidden lg:flex",
          rightClassName,
        )}
      >
        <div className="max-w-lg">{right}</div>
      </div>
    </div>
  );
}

// ── Wizard Layout ───────────────────────────────────────────────────────────
/** Step-by-step wizard with progress indicator */
export function WizardLayout({
  children,
  steps,
  currentStep,
  className,
}: {
  children: React.ReactNode;
  steps: Array<{ label: string; description?: string }>;
  currentStep: number;
  className?: string;
}) {
  return (
    <PageLayout maxWidth="lg">
      {/* Step indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, idx) => {
            const isComplete = idx < currentStep;
            const isCurrent = idx === currentStep;
            return (
              <div key={idx} className="flex flex-1 items-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition-colors",
                      isComplete
                        ? "bg-primary text-white"
                        : isCurrent
                          ? "border-2 border-primary text-primary-400"
                          : "border border-border text-muted-foreground",
                    )}
                  >
                    {isComplete ? "✓" : idx + 1}
                  </div>
                  <span
                    className={cn(
                      "hidden text-2xs font-bold sm:block",
                      isCurrent ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={cn(
                      "mx-2 h-0.5 flex-1 rounded-full transition-colors",
                      idx < currentStep ? "bg-primary" : "bg-surface-strong",
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step content */}
      <div className={cn("rounded-2xl border border-border bg-card p-6 shadow-lg", className)}>
        {children}
      </div>
    </PageLayout>
  );
}

// ── Blank Layout ────────────────────────────────────────────────────────────
/** Full-bleed blank canvas — no padding, no constraints */
export function BlankLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

// ── Centered Layout ─────────────────────────────────────────────────────────
/** Vertically + horizontally centered content (for errors, login, etc.) */
export function CenteredLayout({
  children,
  className,
  maxWidth = "md",
}: {
  children: React.ReactNode;
  className?: string;
  maxWidth?: "sm" | "md" | "lg";
}) {
  const widths = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-lg" };
  return (
    <div
      className={cn(
        "flex min-h-screen items-center justify-center px-4 py-12",
        className,
      )}
    >
      <div className={cn("w-full", widths[maxWidth])}>{children}</div>
    </div>
  );
}
