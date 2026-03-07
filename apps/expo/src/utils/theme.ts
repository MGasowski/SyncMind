import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useColorScheme as useDeviceColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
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
  /** True once the stored preference has been loaded from AsyncStorage */
  isReady: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const deviceColorScheme = useDeviceColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");
  const [isReady, setIsReady] = useState(false);

  // Load persisted mode on mount
  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((stored) => {
        if (stored === "light" || stored === "dark" || stored === "system") {
          setModeState(stored);
        }
      })
      .finally(() => setIsReady(true));
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    void AsyncStorage.setItem(THEME_STORAGE_KEY, next);
  }, []);

  // Resolve whether dark is active
  const isDark =
    mode === "system" ? deviceColorScheme === "dark" : mode === "dark";

  const value: ThemeContextValue = { mode, isDark, setMode, isReady };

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
