/**
 * FieldPulse Design System — Theme types and constants
 *
 * Lightweight module: types and constants only, no runtime dependencies.
 */

/** User's preferred color scheme. 'system' follows device setting. */
export type ThemeMode = "light" | "dark" | "system";

/** All semantic color token names available in the design system. */
export interface ThemeColors {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  success: string;
  successForeground: string;
  warning: string;
  warningForeground: string;
  info: string;
  infoForeground: string;
  border: string;
  input: string;
  ring: string;
}

/** AsyncStorage / localStorage key for persisting the user's theme choice. */
export const THEME_STORAGE_KEY = "fieldpulse-theme-mode" as const;
