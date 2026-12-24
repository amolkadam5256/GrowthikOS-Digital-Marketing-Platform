"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeMode = "dark";
export type AccentColor = "red";

const accentColors: Record<AccentColor, { primary: string; rgb: string }> = {
  red: { primary: "#d90b1c", rgb: "217, 11, 28" },
};

type ThemeState = {
  mode: ThemeMode;
  accent: AccentColor;
  highContrast: boolean;
  reducedMotion: boolean;

  setMode: () => void;
  setAccent: (accent: AccentColor) => void;
  toggleHighContrast: () => void;
  toggleReducedMotion: () => void;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: "dark",
      accent: "red",
      highContrast: false,
      reducedMotion: false,

      setMode: () => {
        set({ mode: "dark" });
        applyTheme("dark", useThemeStore.getState().accent, useThemeStore.getState().highContrast);
      },
      setAccent: (accent) => {
        set({ accent });
        applyTheme(useThemeStore.getState().mode, accent, useThemeStore.getState().highContrast);
      },
      toggleHighContrast: () => {
        const next = !useThemeStore.getState().highContrast;
        set({ highContrast: next });
        applyTheme(useThemeStore.getState().mode, useThemeStore.getState().accent, next);
      },
      toggleReducedMotion: () =>
        set((s) => ({ reducedMotion: !s.reducedMotion })),
    }),
    {
      name: "growthikos-theme",
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyTheme(state.mode, state.accent, state.highContrast);
        }
      },
    },
  ),
);

function applyTheme(mode: ThemeMode, accent: AccentColor, highContrast: boolean) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  // Dark mode only
  root.setAttribute("data-theme", "dark");
  root.setAttribute("data-theme-mode", "dark");

  // Apply accent color
  const colors = accentColors[accent];
  if (colors) {
    root.style.setProperty("--primary", colors.primary);
    root.style.setProperty("--ring", colors.primary);
    root.style.setProperty("--ring-rgb", colors.rgb);
  }

  // Apply high contrast
  if (highContrast) {
    root.setAttribute("data-contrast", "high");
  } else {
    root.removeAttribute("data-contrast");
  }
}

/** Resolve the effective theme. Dark mode only. */
export function getEffectiveTheme(): "dark" {
  return "dark";
}

export { accentColors };
