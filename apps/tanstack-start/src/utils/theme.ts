import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ThemeMode } from "@fieldpulse/types";
import { THEME_STORAGE_KEY } from "@fieldpulse/types";

// ─── Context ──────────────────────────────────────────────

interface ThemeContextValue {
  /** Current user preference: 'light' | 'dark' | 'system' */
  mode: ThemeMode;
  /** Resolved boolean — true when dark appearance is active */
  isDark: boolean;
  /** Persist a new preference */
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ─── Helpers ──────────────────────────────────────────────

function getStoredMode(): ThemeMode {
  if (typeof window === "undefined") return "system";
  return (localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode) ?? "system";
}

function getSystemPrefersDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function resolveIsDark(mode: ThemeMode): boolean {
  if (mode === "system") return getSystemPrefersDark();
  return mode === "dark";
}

function applyClass(isDark: boolean) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (isDark) {
    root.classList.add("dark");
    root.classList.remove("light");
  } else {
    root.classList.add("light");
    root.classList.remove("dark");
  }
}

// ─── Provider ─────────────────────────────────────────────

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(getStoredMode);
  const [isDark, setIsDark] = useState<boolean>(() => resolveIsDark(mode));

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    }
  }, []);

  // Resolve dark state whenever mode changes
  useEffect(() => {
    const dark = resolveIsDark(mode);
    setIsDark(dark);
    applyClass(dark);
  }, [mode]);

  // Listen for OS-level changes when in 'system' mode
  useEffect(() => {
    if (mode !== "system") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => {
      setIsDark(e.matches);
      applyClass(e.matches);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [mode]);

  // Apply class on first render (SSR hydration)
  useEffect(() => {
    applyClass(isDark);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const value: ThemeContextValue = { mode, isDark, setMode };

  return React.createElement(ThemeContext.Provider, { value }, children);
}

// ─── Hook ─────────────────────────────────────────────────

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
