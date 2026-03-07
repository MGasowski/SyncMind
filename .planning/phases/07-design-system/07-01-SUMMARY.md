---
phase: 07-design-system
plan: 01
subsystem: ui
tags: [tailwind, css, design-tokens, oklch, dark-mode, theme, react-context, dm-sans]

requires:
  - phase: 01-foundation
    provides: Tailwind config package, app stylesheets, types package
provides:
  - Complete design token system with light/dark modes in oklch()
  - Semantic status colors (success, warning, info, destructive)
  - ThemeProvider and useTheme() for web (localStorage) and mobile (AsyncStorage)
  - ThemeMode and ThemeColors TypeScript types
affects: [07-02, 07-03, 08, 09, 10, 11]

tech-stack:
  added: [DM Sans (Google Font), JetBrains Mono (Google Font)]
  patterns: [oklch color tokens, CSS custom properties, React context theme provider, dark class toggle]

key-files:
  created:
    - packages/types/src/theme.ts
    - apps/expo/src/utils/theme.ts
    - apps/tanstack-start/src/utils/theme.ts
  modified:
    - tooling/tailwind/theme.css
    - packages/types/src/index.ts
    - apps/tanstack-start/src/styles.css

key-decisions:
  - "Deep copper primary (oklch hue 45) for industrial-refined brand identity"
  - "DM Sans as display font -- geometric but warm, distinctive without being decorative"
  - "Warm stone neutrals (hue 55-75) instead of cold grays for approachable professionalism"
  - "Dark sidebar by default in light mode for strong navigation contrast"

patterns-established:
  - "Design tokens in oklch(): all colors use oklch() for perceptual uniformity"
  - "Theme persistence: THEME_STORAGE_KEY constant shared via @fieldpulse/types"
  - "ThemeProvider pattern: React context wrapping app root with useTheme() hook"

requirements-completed: [VIS-01, VIS-05]

duration: 2min
completed: 2026-03-07
---

# Phase 7 Plan 1: Design System Foundation Summary

**Deep copper/warm stone design token system with DM Sans typography, full dark mode, and theme toggle utilities for web and mobile**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-07T21:09:24Z
- **Completed:** 2026-03-07T21:11:47Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments
- Redesigned entire color palette from generic pink/purple to distinctive deep copper primary with warm stone neutrals
- Added semantic status colors (success, warning, info) for inspection workflow states
- Created ThemeProvider utilities for both platforms with persistence and system-mode support
- Integrated DM Sans + JetBrains Mono as the FieldPulse typography system

## Task Commits

Each task was committed atomically:

1. **Task 1: Redesign theme tokens with distinctive FieldPulse palette** - `2e071d3` (feat)
2. **Task 2: Create theme toggle utilities for both platforms** - `dfc0f1c` (feat)

## Files Created/Modified
- `tooling/tailwind/theme.css` - Complete design token system: 93 oklch() values, light+dark modes, semantic colors
- `packages/types/src/theme.ts` - ThemeMode, ThemeColors types and THEME_STORAGE_KEY constant
- `packages/types/src/index.ts` - Added theme type exports
- `apps/tanstack-start/src/styles.css` - Google Fonts import for DM Sans + JetBrains Mono, updated font variables
- `apps/tanstack-start/src/utils/theme.ts` - Web ThemeProvider with localStorage, .dark class toggle, system mode
- `apps/expo/src/utils/theme.ts` - Mobile ThemeProvider with AsyncStorage, device color scheme, system mode

## Decisions Made
- **Deep copper primary (oklch hue 45):** Conveys trust, craft, and warmth -- fits building inspection brand without being generic. Avoids teal, purple, and standard SaaS blue.
- **DM Sans font:** Geometric sans-serif with warm personality. Distinctive but highly readable for data-heavy inspection forms. Paired with JetBrains Mono for code/data.
- **Warm stone neutrals:** Used hue 55-75 for all neutrals instead of pure gray. Creates cohesive warmth across the entire palette.
- **Dark sidebar default in light mode:** High-contrast sidebar creates strong visual hierarchy for navigation-heavy inspection workflows.
- **0.5rem base radius:** Slightly tighter than previous 0.75rem for a more precise, industrial feel.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- Pre-existing TypeScript config resolution issue in packages/types (tsconfig references workspace protocol). Not caused by our changes, not blocking.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- All design tokens are live and usable via Tailwind classes (bg-primary, text-success, etc.)
- ThemeProvider ready to be wired into app root layouts (Plan 02 or 03 will integrate)
- useTheme() hook available for any component needing theme-aware behavior
- Semantic status colors map directly to inspection statuses (pass=success, fail=destructive, needs_attention=warning)

---
*Phase: 07-design-system*
*Completed: 2026-03-07*
