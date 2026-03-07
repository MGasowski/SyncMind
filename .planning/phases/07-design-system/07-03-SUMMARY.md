---
phase: 07-design-system
plan: 03
subsystem: ui
tags: [tailwind, design-tokens, dark-mode, tanstack-start, theming]

# Dependency graph
requires:
  - phase: 07-01
    provides: "Design tokens CSS custom properties, ThemeProvider, useTheme hook"
provides:
  - "All web (TanStack Start) pages reskinned with semantic design tokens"
  - "Dark mode support across all web pages"
  - "Theme toggle in dashboard header"
  - "Consistent visual language between mobile and web apps"
affects: [08-motion-interaction, 10-web-side-sheet, 11-brand-voice]

# Tech tracking
tech-stack:
  added: []
  patterns: ["Semantic token classes (bg-primary, text-foreground, bg-card) replacing hardcoded colors", "ThemeProvider wrapping root layout for SSR-safe theming"]

key-files:
  created: []
  modified:
    - apps/tanstack-start/src/routes/__root.tsx
    - apps/tanstack-start/src/routes/login.tsx
    - apps/tanstack-start/src/routes/signup.tsx
    - apps/tanstack-start/src/components/SyncStatusBadge.tsx
    - apps/tanstack-start/src/routes/_authed/index.tsx
    - apps/tanstack-start/src/routes/_authed/inspections/$inspectionId.tsx

key-decisions:
  - "Used same semantic token classes as mobile app for cross-platform visual consistency"

patterns-established:
  - "Web pages use bg-background/text-foreground as base, bg-card for surfaces, bg-muted for subtle backgrounds"
  - "Status badges use semantic status tokens: bg-success, bg-destructive, bg-warning, bg-info with /10 opacity"
  - "Theme toggle in dashboard header using useTheme hook from shared theme utility"

requirements-completed: [VIS-01, VIS-02, VIS-05]

# Metrics
duration: 8min
completed: 2026-03-07
---

# Phase 7 Plan 3: Web Pages Reskin Summary

**All TanStack Start pages reskinned with semantic design tokens, dark mode toggle in header, and visual parity with mobile app confirmed**

## Performance

- **Duration:** 8 min
- **Started:** 2026-03-07T21:40:00Z
- **Completed:** 2026-03-07T21:48:00Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments
- Replaced all hardcoded teal/slate colors with semantic design tokens across every web page
- Added ThemeProvider to root layout for SSR-safe dark mode support
- Added theme toggle button to dashboard header (light/dark/system cycle)
- Reskinned auth pages (login, signup), dashboard, and inspection detail with consistent token usage
- SyncStatusBadge updated with semantic status colors (success, info, warning)
- User-verified visual cohesion between mobile and web apps in both light and dark mode

## Task Commits

Each task was committed atomically:

1. **Task 1: Wire ThemeProvider and reskin auth + layout pages** - `9e428ad` (feat)
2. **Task 2: Reskin dashboard and inspection detail with design tokens** - `8e2f297` (feat)
3. **Task 3: Visual verification of design system across both apps** - checkpoint approved, no code changes

## Files Created/Modified
- `apps/tanstack-start/src/routes/__root.tsx` - Root layout wrapped with ThemeProvider, semantic base classes
- `apps/tanstack-start/src/routes/login.tsx` - Login page reskinned with design tokens
- `apps/tanstack-start/src/routes/signup.tsx` - Signup page reskinned with design tokens
- `apps/tanstack-start/src/components/SyncStatusBadge.tsx` - Status badges using semantic status colors
- `apps/tanstack-start/src/routes/_authed/index.tsx` - Dashboard with theme toggle, semantic table/filter/badge styling
- `apps/tanstack-start/src/routes/_authed/inspections/$inspectionId.tsx` - Inspection detail with semantic status/severity colors

## Decisions Made
- Used same semantic token class names as mobile app (bg-primary, bg-card, text-foreground) for cross-platform consistency

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Design system fully applied to both mobile and web apps
- Phase 7 complete -- Phase 8 (Motion & Interaction) can begin
- All pages use semantic tokens, enabling future theming changes from a single CSS file

## Self-Check: PASSED

- FOUND: commit 9e428ad (Task 1)
- FOUND: commit 8e2f297 (Task 2)
- FOUND: 07-03-SUMMARY.md

---
*Phase: 07-design-system*
*Completed: 2026-03-07*
