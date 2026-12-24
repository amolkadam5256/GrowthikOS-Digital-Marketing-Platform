"use client";

import * as React from "react";
import { useState, useCallback, useEffect, useRef } from "react";
import { Check, ChevronLeft, ChevronRight, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ── Wizard Form ─────────────────────────────────────────────────────────────
export interface WizardStep {
  id: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
  isValid?: boolean;
  isOptional?: boolean;
}

interface WizardFormProps {
  steps: WizardStep[];
  onComplete: () => void;
  onCancel?: () => void;
  completeLabel?: string;
  className?: string;
}

export function WizardForm({
  steps,
  onComplete,
  onCancel,
  completeLabel = "Complete",
  className,
}: WizardFormProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const step = steps[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === steps.length - 1;
  const canProceed = step.isValid !== false || step.isOptional;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <React.Fragment key={s.id}>
            <button
              onClick={() => {
                if (i < currentStep || s.isOptional || s.isValid !== false) {
                  setCurrentStep(i);
                }
              }}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                i === currentStep
                  ? "bg-primary/10 text-primary-400 font-semibold"
                  : i < currentStep
                    ? "text-muted-foreground hover:bg-accent"
                    : "text-muted-foreground/50",
              )}
            >
              <div
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-full text-xs font-bold",
                  i === currentStep
                    ? "bg-primary text-primary-foreground"
                    : i < currentStep
                      ? "bg-primary/20 text-primary-400"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {i < currentStep ? <Check className="h-3.5 w-3.5" /> : s.icon || i + 1}
              </div>
              <span className="hidden sm:inline">{s.title}</span>
            </button>
            {i < steps.length - 1 && (
              <div className={cn(
                "h-px flex-1",
                i < currentStep ? "bg-primary/30" : "bg-muted",
              )} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step content */}
      <div className="min-h-[200px]">
        <h3 className="text-lg font-semibold">{step.title}</h3>
        {step.description && (
          <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
        )}
        <div className="mt-4">{step.content}</div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between border-t pt-4">
        <div>
          {onCancel && (
            <Button variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          {!isFirst && (
            <Button variant="outline" onClick={() => setCurrentStep((s) => s - 1)}>
              <ChevronLeft className="me-1 h-4 w-4" />
              Back
            </Button>
          )}
          {isLast ? (
            <Button onClick={onComplete} disabled={!canProceed}>
              {completeLabel}
            </Button>
          ) : (
            <Button onClick={() => setCurrentStep((s) => s + 1)} disabled={!canProceed}>
              Next
              <ChevronRight className="ms-1 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Dynamic Form ────────────────────────────────────────────────────────────
export type DynamicFieldType =
  | "text"
  | "number"
  | "email"
  | "password"
  | "textarea"
  | "select"
  | "checkbox"
  | "switch"
  | "date"
  | "file";

export interface DynamicFieldDef {
  name: string;
  label: string;
  type: DynamicFieldType;
  placeholder?: string;
  required?: boolean;
  helpText?: string;
  options?: Array<{ value: string; label: string }>;
  defaultValue?: unknown;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
  visibleWhen?: (values: Record<string, unknown>) => boolean;
}

interface DynamicFormProps {
  fields: DynamicFieldDef[];
  values: Record<string, unknown>;
  onChange: (name: string, value: unknown) => void;
  errors?: Record<string, string>;
  disabled?: boolean;
  className?: string;
}

export function DynamicForm({
  fields,
  values,
  onChange,
  errors = {},
  disabled = false,
  className,
}: DynamicFormProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {fields
        .filter((f) => !f.visibleWhen || f.visibleWhen(values))
        .map((field) => (
          <DynamicField
            key={field.name}
            field={field}
            value={values[field.name]}
            onChange={(val) => onChange(field.name, val)}
            error={errors[field.name]}
            disabled={disabled}
          />
        ))}
    </div>
  );
}

function DynamicField({
  field,
  value,
  onChange,
  error,
  disabled,
}: {
  field: DynamicFieldDef;
  value: unknown;
  onChange: (val: unknown) => void;
  error?: string;
  disabled: boolean;
}) {
  const id = `field-${field.name}`;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {field.label}
        {field.required && <span className="ms-0.5 text-destructive-text">*</span>}
      </label>

      {field.type === "textarea" ? (
        <textarea
          id={id}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          disabled={disabled}
          rows={3}
          className={cn(
            "flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-destructive",
          )}
        />
      ) : field.type === "select" ? (
        <select
          id={id}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={cn(
            "flex h-9 w-full rounded-lg border border-input bg-background px-3 py-1 text-sm shadow-sm transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-destructive",
          )}
        >
          <option value="">{field.placeholder || "Select..."}</option>
          {field.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : field.type === "checkbox" ? (
        <input
          id={id}
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className="h-4 w-4 rounded border-input"
        />
      ) : field.type === "switch" ? (
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={!!value}
          onClick={() => onChange(!value)}
          disabled={disabled}
          className={cn(
            "inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            value ? "bg-primary" : "bg-muted",
            disabled && "opacity-50 cursor-not-allowed",
          )}
        >
          <span
            className={cn(
              "pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg transition-transform",
              value ? "translate-x-4" : "translate-x-0",
            )}
          />
        </button>
      ) : (
        <input
          id={id}
          type={field.type === "file" ? "file" : field.type}
          value={field.type === "file" ? undefined : String(value ?? "")}
          onChange={(e) =>
            onChange(field.type === "number" ? Number(e.target.value) : e.target.value)
          }
          placeholder={field.placeholder}
          disabled={disabled}
          className={cn(
            "flex h-9 w-full rounded-lg border border-input bg-background px-3 py-1 text-sm shadow-sm transition placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-destructive",
          )}
        />
      )}

      {field.helpText && !error && (
        <p className="text-xs text-muted-foreground">{field.helpText}</p>
      )}
      {error && <p className="text-xs text-destructive-text">{error}</p>}
    </div>
  );
}

// ── Auto Save Hook ──────────────────────────────────────────────────────────
interface UseAutoSaveOptions<T> {
  data: T;
  onSave: (data: T) => void | Promise<void>;
  delay?: number;
  enabled?: boolean;
}

interface UseAutoSaveReturn {
  saving: boolean;
  lastSaved: Date | null;
  error: string | null;
  saveNow: () => void;
}

export function useAutoSave<T>({
  data,
  onSave,
  delay = 2000,
  enabled = true,
}: UseAutoSaveOptions<T>): UseAutoSaveReturn {
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dataRef = useRef(data);

  // Update data ref
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const save = useCallback(async () => {
    if (!enabled) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(dataRef.current);
      setLastSaved(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }, [onSave, enabled]);

  // Debounced save on data change
  useEffect(() => {
    if (!enabled) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(save, delay);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [data, delay, save, enabled]);

  return { saving, lastSaved, error, saveNow: save };
}

// ── AutoSave Indicator ──────────────────────────────────────────────────────
export function AutoSaveIndicator({
  saving,
  lastSaved,
  error,
}: {
  saving: boolean;
  lastSaved: Date | null;
  error: string | null;
}) {
  if (error) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-destructive-text">
        <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
        Save failed
      </span>
    );
  }
  if (saving) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" />
        Saving...
      </span>
    );
  }
  if (lastSaved) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Save className="h-3 w-3" />
        Saved {lastSaved.toLocaleTimeString()}
      </span>
    );
  }
  return null;
}
