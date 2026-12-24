"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

// ── Form Field Wrapper ──────────────────────────────────────────────────────

export type FieldProps = {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  success?: string;
  className?: string;
  children: React.ReactNode;
  id?: string;
};

export function FormField({
  label,
  error,
  hint,
  required,
  success,
  className,
  children,
  id,
}: FieldProps) {
  const fieldId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={fieldId}
          className="flex items-center gap-1 text-xs font-bold text-foreground"
        >
          {label}
          {required && <span className="text-destructive-text">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="flex items-center gap-1 text-xs font-medium text-destructive-text" role="alert">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      )}
      {success && (
        <p className="flex items-center gap-1 text-xs font-medium text-primary-400">
          <CheckCircle2 className="h-3 w-3" />
          {success}
        </p>
      )}
      {hint && !error && !success && (
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <Info className="h-3 w-3" />
          {hint}
        </p>
      )}
    </div>
  );
}

// ── Search Input ────────────────────────────────────────────────────────────

export function SearchInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <svg
        className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="search"
        className={cn(
          "flex h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </div>
  );
}

// ── Password Input ──────────────────────────────────────────────────────────

export function PasswordInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { className?: string }) {
  const [visible, setVisible] = React.useState(false);
  return (
    <div className={cn("relative", className)}>
      <input
        type={visible ? "text" : "password"}
        className={cn(
          "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        tabIndex={-1}
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
          </svg>
        ) : (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        )}
      </button>
    </div>
  );
}

// ── OTP Input ───────────────────────────────────────────────────────────────

export function OTPInput({
  length = 6,
  onChange,
  className,
}: {
  length?: number;
  onChange?: (value: string) => void;
  className?: string;
}) {
  const [values, setValues] = React.useState<string[]>(Array(length).fill(""));
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);

  function handleChange(idx: number, val: string) {
    if (val.length > 1) return;
    const next = [...values];
    next[idx] = val;
    setValues(next);
    onChange?.(next.join(""));
    if (val && idx < length - 1) refs.current[idx + 1]?.focus();
  }

  function handleKeyDown(idx: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !values[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  }

  return (
    <div className={cn("flex gap-2", className)}>
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={values[i]}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="h-12 w-12 rounded-lg border border-border bg-surface text-center text-lg font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
          aria-label={`Digit ${i + 1}`}
        />
      ))}
    </div>
  );
}

// ── Form Section Group ──────────────────────────────────────────────────────

export function FormSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("space-y-4", className)}>
      <div>
        <legend className="text-sm font-bold text-foreground">{title}</legend>
        {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      </div>
      {children}
    </fieldset>
  );
}
