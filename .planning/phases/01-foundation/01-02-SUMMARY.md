---
phase: 01-foundation
plan: 02
subsystem: database
tags: [drizzle-orm, powersync, supabase, typescript, mastra, expo, tanstack-start]

# Dependency graph
requires:
  - phase: 01-foundation plan 01
    provides: Clean monorepo skeleton with @syncmind/ packages
provides:
  - Drizzle ORM schema with 6 inspection domain tables
  - PowerSync client schema mirroring all Supabase tables
  - SQL migration with RLS policies and indexes
  - TypeScript interfaces for full inspection domain model
  - Mastra agent configuration with building inspection system prompt
  - SyncMind-branded hello screens on both apps
affects: [02-authentication, 03-sync, 04-inspection, 05-ai, 06-dashboard]

# Tech tracking
tech-stack:
  added: [drizzle-orm]
  patterns:
    - "timestamptz helper function wrapping drizzle timestamp({ withTimezone: true, mode: 'string' })"
    - "PowerSync stub types for offline schema definition without @powersync/common install"
    - "Plain config objects for Mastra agent (no @mastra/core import until Phase 5)"

key-files:
  created:
    - packages/schema/src/supabase.ts
    - packages/schema/src/powersync.ts
    - packages/schema/src/migration.sql
    - packages/types/src/user.ts
    - packages/types/src/inspection.ts
    - packages/types/src/sync.ts
    - packages/ai/src/agent.ts
  modified:
    - packages/schema/src/index.ts
    - packages/schema/package.json
    - packages/types/src/index.ts
    - packages/ai/src/index.ts
    - apps/expo/src/app/index.tsx
    - apps/expo/src/app/_layout.tsx
    - apps/expo/src/styles.css
    - apps/tanstack-start/src/routes/index.tsx
    - apps/tanstack-start/src/styles.css
    - apps/tanstack-start/vite.config.ts

key-decisions:
  - "Used timestamp({ withTimezone: true, mode: 'string' }) helper since drizzle-orm has no timestamptz export"
  - "PowerSync schema uses inline stub types to avoid @powersync/common install dependency"
  - "Mastra agent exports plain config object (not Agent instance) to defer @mastra/core install to Phase 5"
  - "Removed nitro import from vite.config.ts (not required by TanStack Start 1.135.2)"

patterns-established:
  - "Schema package: supabase.ts (Drizzle) + powersync.ts (client) + migration.sql (raw SQL)"
  - "Types package: one file per domain area (user.ts, inspection.ts, sync.ts), re-exported from index.ts"
  - "AI package: config objects only, no framework imports until integration phase"

requirements-completed: []

# Metrics
duration: 7min
completed: 2026-03-06
---

# Phase 1 Plan 02: Domain Content and Hello Screens Summary

**Drizzle schema with 6 inspection tables, PowerSync mirror schema, TypeScript domain types, Mastra agent config, and SyncMind-branded hello screens on both apps**

## Performance

- **Duration:** 7 min
- **Started:** 2026-03-06T19:42:42Z
- **Completed:** 2026-03-06T19:49:18Z
- **Tasks:** 2
- **Files modified:** 19

## Accomplishments
- Six-table Drizzle ORM schema (profiles, templates, inspections, findings, photos, reports) with indexes and CHECK constraints
- PowerSync client schema mirroring all 6 tables with stub types for offline sync
- SQL migration with Row Level Security policies for all tables
- Complete TypeScript interfaces for inspection domain (10 types/interfaces)
- Mastra agent config with detailed building inspection system prompt
- Both apps display SyncMind-branded hello screens (teal theme)
- Zero @acme/tRPC/better-auth references remaining in source

## Task Commits

Each task was committed atomically:

1. **Task 1: Populate schema, types, and AI packages** - `0c7e8f5` (feat)
2. **Task 2: Replace boilerplate with SyncMind hello screens** - `4a35127` (feat)

## Files Created/Modified
- `packages/schema/src/supabase.ts` - Drizzle ORM schema with 6 tables, indexes, CHECK constraints
- `packages/schema/src/powersync.ts` - PowerSync client schema mirroring Supabase tables
- `packages/schema/src/migration.sql` - Raw SQL migration with RLS policies
- `packages/schema/src/index.ts` - Re-exports from supabase and powersync modules
- `packages/schema/package.json` - Added drizzle-orm dependency
- `packages/types/src/user.ts` - UserProfile and UserRole types
- `packages/types/src/inspection.ts` - Inspection, Finding, Photo, Report interfaces
- `packages/types/src/sync.ts` - SyncStatus and SyncState types
- `packages/types/src/index.ts` - Re-exports all types
- `packages/ai/src/agent.ts` - Mastra agent config with system prompt
- `packages/ai/src/index.ts` - Re-exports agent config
- `apps/expo/src/app/index.tsx` - SyncMind mobile hello screen
- `apps/expo/src/app/_layout.tsx` - Teal header styling
- `apps/expo/src/styles.css` - Fixed @acme -> @syncmind tailwind import
- `apps/tanstack-start/src/routes/index.tsx` - SyncMind dashboard hello screen
- `apps/tanstack-start/src/styles.css` - Fixed @acme import, removed missing font imports
- `apps/tanstack-start/vite.config.ts` - Removed stale nitro import
- `apps/tanstack-start/src/routeTree.gen.ts` - Regenerated (removed stale trpc routes)

## Decisions Made
- Used `timestamp({ withTimezone: true, mode: "string" })` helper since drizzle-orm does not export `timestamptz` directly
- Defined PowerSync schema with inline stub types rather than requiring `@powersync/common` installation (avoids dependency issues in early phases)
- Exported Mastra agent as a plain config object, deferring `@mastra/core` import until Phase 5 AI integration
- Removed `nitro` from vite config -- TanStack Start 1.135.2 does not require it as a direct dependency

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed drizzle-orm timestamptz import**
- **Found during:** Task 1 (schema typecheck)
- **Issue:** drizzle-orm/pg-core does not export `timestamptz` -- the correct API is `timestamp` with `{ withTimezone: true }` option
- **Fix:** Created `timestamptz` helper function wrapping `timestamp(name, { withTimezone: true, mode: "string" })`
- **Files modified:** packages/schema/src/supabase.ts
- **Verification:** `pnpm turbo typecheck --filter=@syncmind/schema` passes
- **Committed in:** 0c7e8f5 (Task 1 commit)

**2. [Rule 3 - Blocking] Removed stale nitro import from vite config**
- **Found during:** Task 2 (web app build)
- **Issue:** vite.config.ts imported `nitro/vite` but nitro was not installed (not a dependency of TanStack Start 1.135.2)
- **Fix:** Removed nitro import and plugin call from vite.config.ts
- **Files modified:** apps/tanstack-start/vite.config.ts
- **Verification:** `pnpm turbo build --filter=@syncmind/tanstack-start` succeeds
- **Committed in:** 4a35127 (Task 2 commit)

**3. [Rule 3 - Blocking] Fixed @acme/tailwind-config references in CSS**
- **Found during:** Task 2 (web app build, then grep scan)
- **Issue:** Both apps' styles.css still referenced `@acme/tailwind-config/theme` (missed in Plan 01 rename)
- **Fix:** Changed to `@syncmind/tailwind-config/theme` in both files
- **Files modified:** apps/tanstack-start/src/styles.css, apps/expo/src/styles.css
- **Verification:** grep for @acme returns zero results
- **Committed in:** 4a35127 (Task 2 commit)

**4. [Rule 3 - Blocking] Removed missing @fontsource-variable imports**
- **Found during:** Task 2 (web app build)
- **Issue:** styles.css imported @fontsource-variable/geist and geist-mono which are not installed
- **Fix:** Removed the font imports from styles.css
- **Files modified:** apps/tanstack-start/src/styles.css
- **Verification:** Build succeeds
- **Committed in:** 4a35127 (Task 2 commit)

---

**Total deviations:** 4 auto-fixed (1 bug, 3 blocking)
**Impact on plan:** All auto-fixes necessary for correctness. No scope creep.

## Issues Encountered
None beyond the auto-fixed deviations above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- All 4 @syncmind packages have real domain content
- Both apps build/typecheck successfully with clean hello screens
- Schema ready for Supabase migration in Phase 2
- PowerSync client schema ready for sync integration in Phase 3
- Type system ready for use across all packages and apps

---
*Phase: 01-foundation*
*Completed: 2026-03-06*
