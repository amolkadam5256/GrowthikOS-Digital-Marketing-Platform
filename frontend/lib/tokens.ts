/**
 * GrowthikOS Design Tokens — centralized constants
 * These mirror the CSS custom properties for use in JS/TS.
 */

// ── Colors ──────────────────────────────────────────────────────────────────
export const colors = {
  primary: {
    50: "#fff1f2", 100: "#ffe4e6", 200: "#fecdd3", 300: "#fda4af",
    400: "#fb7185", 500: "#d90b1c", 600: "#b90918", 700: "#9f0a16",
    800: "#7c0814", 900: "#5b0610",
  },
  secondary: {
    50: "#f8fafc", 100: "#f1f5f9", 200: "#e2e8f0", 300: "#cbd5e1",
    400: "#94a3b8", 500: "#64748b", 600: "#475569", 700: "#334155",
    800: "#1e293b", 900: "#0f172a",
  },
  destructive: { 50: "#fef2f2", 100: "#fee2e2", 500: "#ef4444", 600: "#dc2626", 700: "#b91c1c" },
  success:     { 50: "#f0fdf4", 100: "#dcfce7", 500: "#22c55e", 600: "#16a34a", 700: "#15803d" },
  warning:     { 50: "#fffbeb", 100: "#fef3c7", 400: "#fbbf24", 500: "#f59e0b", 600: "#d97706" },
  info:        { 50: "#eff6ff", 100: "#dbeafe", 500: "#3b82f6", 600: "#2563eb" },
  brand: {
    cream: "#f7f3ea", ink: "#151515", red: "#d90b1c",
    redDark: "#940714", gold: "#e6ca5d", blue: "#4258ff",
  },
  module: {
    whatsapp: "#25d366", email: "#3b82f6", crm: "#8b5cf6",
    seo: "#f59e0b", ads: "#ec4899", ai: "#06b6d4",
    analytics: "#10b981", content: "#f97316",
  },
} as const;

// ── Typography ──────────────────────────────────────────────────────────────
export const typography = {
  fontFamily: {
    sans: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
    mono: "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
    brand: "var(--font-rostex), var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  },
  scale: {
    xs:   { size: "0.75rem",  lineHeight: "1rem" },     // 12px
    sm:   { size: "0.875rem", lineHeight: "1.25rem" },   // 14px
    base: { size: "1rem",     lineHeight: "1.5rem" },    // 16px
    lg:   { size: "1.125rem", lineHeight: "1.75rem" },   // 18px
    xl:   { size: "1.25rem",  lineHeight: "1.75rem" },   // 20px
    "2xl": { size: "1.5rem",  lineHeight: "2rem" },      // 24px
    "3xl": { size: "1.875rem", lineHeight: "2.25rem" },  // 30px
    "4xl": { size: "2.25rem", lineHeight: "2.5rem" },    // 36px
    "5xl": { size: "3rem",    lineHeight: "1" },         // 48px
  },
} as const;

// ── Spacing ─────────────────────────────────────────────────────────────────
export const spacing = {
  0: "0", 0.5: "0.125rem", 1: "0.25rem", 1.5: "0.375rem",
  2: "0.5rem", 2.5: "0.625rem", 3: "0.75rem", 3.5: "0.875rem",
  4: "1rem", 5: "1.25rem", 6: "1.5rem", 8: "2rem",
  10: "2.5rem", 12: "3rem", 16: "4rem", 20: "5rem", 24: "6rem", 32: "8rem",
} as const;

// ── Border Radius ───────────────────────────────────────────────────────────
export const radii = {
  sm: "0.375rem", md: "0.5rem", lg: "0.75rem",
  xl: "1rem", "2xl": "1.5rem", "3xl": "2rem", full: "9999px",
} as const;

// ── Shadows / Elevation ─────────────────────────────────────────────────────
export const elevation = {
  xs:    "0 1px 2px rgba(0,0,0,0.05)",
  sm:    "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)",
  md:    "0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.05)",
  lg:    "0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.04)",
  xl:    "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.04)",
  "2xl": "0 25px 50px -12px rgba(0,0,0,0.25)",
  inner: "inset 0 2px 4px rgba(0,0,0,0.06)",
} as const;

// ── Z-Index ─────────────────────────────────────────────────────────────────
export const zIndices = {
  base: 0, dropdown: 100, sticky: 200, overlay: 300,
  modal: 400, popover: 500, tooltip: 600, toast: 700,
  command: 800, max: 9999,
} as const;

// ── Transitions ─────────────────────────────────────────────────────────────
export const transitions = {
  fast:   "150ms cubic-bezier(0.4, 0, 0.2, 1)",
  base:   "200ms cubic-bezier(0.4, 0, 0.2, 1)",
  slow:   "300ms cubic-bezier(0.4, 0, 0.2, 1)",
  spring: "500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
  bounce: "600ms cubic-bezier(0.68, -0.55, 0.265, 1.55)",
} as const;

// ── Breakpoints ─────────────────────────────────────────────────────────────
export const breakpoints = {
  xs: "475px", sm: "640px", md: "768px",
  lg: "1024px", xl: "1280px", "2xl": "1536px",
} as const;

// ── Component Sizes ─────────────────────────────────────────────────────────
export const sizes = {
  button: {
    xs: { height: "1.5rem", px: "0.5rem", fontSize: "0.6875rem", icon: "0.75rem" },
    sm: { height: "2rem", px: "0.75rem", fontSize: "0.75rem", icon: "0.875rem" },
    md: { height: "2.5rem", px: "1rem", fontSize: "0.875rem", icon: "1rem" },
    lg: { height: "2.75rem", px: "1.5rem", fontSize: "0.9375rem", icon: "1.125rem" },
    xl: { height: "3rem", px: "2rem", fontSize: "1rem", icon: "1.25rem" },
  },
  input: {
    sm: { height: "2rem", px: "0.75rem", fontSize: "0.75rem" },
    md: { height: "2.5rem", px: "1rem", fontSize: "0.875rem" },
    lg: { height: "2.75rem", px: "1rem", fontSize: "0.9375rem" },
  },
  avatar: {
    xs: "1.25rem", sm: "1.5rem", md: "2rem", lg: "2.5rem",
    xl: "3rem", "2xl": "4rem",
  },
  badge: {
    sm: { px: "0.375rem", py: "0.125rem", fontSize: "0.625rem" },
    md: { px: "0.5rem", py: "0.125rem", fontSize: "0.6875rem" },
    lg: { px: "0.625rem", py: "0.25rem", fontSize: "0.75rem" },
  },
  icon: {
    xs: "0.75rem", sm: "0.875rem", md: "1rem", lg: "1.25rem", xl: "1.5rem",
  },
} as const;
