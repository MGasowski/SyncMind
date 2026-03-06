---
phase: 03-sync-infrastructure
plan: 02
subsystem: sync
tags: [powersync, web, supabase, indexeddb, sync-status, react]

requires:
  - phase: 03-sync-infrastructure
    provides: PowerSync schema with real @powersync/common types, SupabaseConnector pattern
  - phase: 02-authentication
    provides: Supabase auth session for PowerSync JWT credentials
provides:
  - PowerSync web database with IndexedDB/OPFS storage and Supabase connector
  - PowerSyncContext provider wrapping authenticated web routes
  - SyncStatusBadge component for both mobile and web apps
affects: [04-inspection-workflow, 06-team-dashboard]

tech-stack:
  added: ["@powersync/web@^1.11.0", "@powersync/react@^1.9.0"]
  patterns: [PowerSyncContext.Provider in authed layout, useStatus() hook for live sync state]

key-files:
  created:
    - apps/tanstack-start/src/utils/powersync.ts
    - apps/tanstack-start/src/components/SyncStatusBadge.tsx
    - apps/expo/src/components/SyncStatusBadge.tsx
  modified:
    - apps/tanstack-start/package.json
    - apps/tanstack-start/src/routes/_authed.tsx
    - apps/tanstack-start/src/routes/_authed/index.tsx
    - apps/expo/src/app/(app)/_layout.tsx

key-decisions:
  - "Imported common types from @powersync/web (re-exports @powersync/common) to avoid separate dependency"
  - "Added @powersync/react as direct dependency for PowerSyncContext and useStatus hook on web"
  - "PowerSync connect/disconnect tied to authed layout mount/unmount lifecycle"

patterns-established:
  - "SyncStatusBadge pattern: useStatus() hook with connected/hasSynced/connecting state mapping"
  - "Web PowerSync lifecycle: connect on authed layout mount, disconnect on unmount"

requirements-completed: [SYNC-02, SYNC-03]

duration: 4min
completed: 2026-03-06
---

# Phase 03 Plan 02: Web PowerSync Sync and Status Badges Summary

**PowerSync web SDK with IndexedDB storage and live sync status badges on both mobile and web apps**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-06T20:57:16Z
- **Completed:** 2026-03-06T21:01:40Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments
- Wired PowerSync web SDK into TanStack Start dashboard with SupabaseConnector and IndexedDB/OPFS storage
- Created SyncStatusBadge components for both Expo mobile and web apps using useStatus() hook
- Added sync status visibility (Synced/Syncing/Offline) to both app headers

## Task Commits

Each task was committed atomically:

1. **Task 1: Wire PowerSync into web dashboard with provider and connector** - `b360d21` (feat)
2. **Task 2: Add sync status badge component to both apps** - `cb4c182` (feat)

## Files Created/Modified
- `apps/tanstack-start/src/utils/powersync.ts` - PowerSync database + SupabaseConnector for web
- `apps/tanstack-start/src/routes/_authed.tsx` - PowerSyncContext.Provider wrapping authed routes
- `apps/tanstack-start/src/components/SyncStatusBadge.tsx` - Web sync status badge with Tailwind
- `apps/expo/src/components/SyncStatusBadge.tsx` - Mobile sync status badge with React Native styles
- `apps/tanstack-start/package.json` - Added @powersync/web and @powersync/react dependencies
- `apps/tanstack-start/src/routes/_authed/index.tsx` - Added SyncStatusBadge to dashboard header
- `apps/expo/src/app/(app)/_layout.tsx` - Added SyncStatusBadge to mobile header

## Decisions Made
- Imported PowerSync common types from `@powersync/web` instead of adding `@powersync/common` as a separate dependency (web re-exports everything from common)
- Added `@powersync/react` as a direct dependency for `PowerSyncContext` and `useStatus` hook (not re-exported by `@powersync/web`)
- PowerSync connect/disconnect tied to authed layout mount/unmount for clean lifecycle management

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Imported types from @powersync/web instead of @powersync/common**
- **Found during:** Task 1 (typecheck)
- **Issue:** `@powersync/common` not resolvable as direct dependency (only transitive via @powersync/web)
- **Fix:** Changed imports to use `@powersync/web` which re-exports all common types
- **Files modified:** apps/tanstack-start/src/utils/powersync.ts
- **Verification:** Typecheck passes
- **Committed in:** b360d21 (Task 1 commit)

**2. [Rule 3 - Blocking] Added @powersync/react dependency for React hooks**
- **Found during:** Task 1 (analyzing available exports)
- **Issue:** `PowerSyncContext` and `useStatus` are in `@powersync/react`, not in `@powersync/web`
- **Fix:** Added `@powersync/react` as direct dependency
- **Files modified:** apps/tanstack-start/package.json
- **Verification:** Import and typecheck pass
- **Committed in:** b360d21 (Task 1 commit)

---

**Total deviations:** 2 auto-fixed (2 blocking)
**Impact on plan:** Both fixes necessary to resolve package structure differences. No scope creep.

## Issues Encountered
None

## User Setup Required
Users must set `VITE_POWERSYNC_URL` in their `.env` to point at their PowerSync cloud instance (already added in Plan 01).

## Next Phase Readiness
- Full sync infrastructure complete for both mobile and web platforms
- Both apps show live sync status, ready for inspection workflow features (Phase 4)
- Web dashboard can receive real-time updates when field workers sync from mobile

---
*Phase: 03-sync-infrastructure*
*Completed: 2026-03-06*
