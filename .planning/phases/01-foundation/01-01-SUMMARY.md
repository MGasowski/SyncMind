---
phase: 01-foundation
plan: 01
subsystem: infra
tags: [monorepo, turborepo, pnpm, typescript, powersync, supabase]

# Dependency graph
requires: []
provides:
  - Clean monorepo structure with @syncmind/ package prefix
  - Skeleton packages: @syncmind/schema, @syncmind/types, @syncmind/ai, @syncmind/auth
  - Working pnpm install with no boilerplate dependencies
affects: [01-foundation, 02-authentication, 03-sync, 04-inspection, 05-ai, 06-dashboard]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "@syncmind/ package prefix convention"
    - "Shared packages use src/index.ts as main entry (workspace source resolution)"
    - "tsconfig extends @syncmind/tsconfig/base.json for non-compiled packages"

key-files:
  created:
    - packages/types/package.json
    - packages/types/src/index.ts
    - packages/ai/package.json
    - packages/ai/src/index.ts
  modified:
    - package.json
    - pnpm-workspace.yaml
    - turbo.json
    - apps/expo/package.json
    - apps/tanstack-start/package.json
    - packages/auth/package.json
    - packages/schema/package.json

key-decisions:
  - "Stripped all better-auth, tRPC, drizzle dependencies from auth package (will rebuild with Supabase in Phase 2)"
  - "Stubbed auth/schema packages with placeholder exports (no real functionality yet)"
  - "Removed @t3-oss/env-core from tanstack-start (environment validation will be simpler)"

patterns-established:
  - "@syncmind/ prefix: all workspace packages use @syncmind/ namespace"
  - "Skeleton package structure: package.json + tsconfig.json + src/index.ts"

requirements-completed: []

# Metrics
duration: 9min
completed: 2026-03-06
---

# Phase 1 Plan 01: Monorepo Cleanup Summary

**Cleaned create-t3-turbo boilerplate into lean SyncMind monorepo with 2 apps and 4 @syncmind/ packages, removing all tRPC/better-auth dependencies**

## Performance

- **Duration:** 9 min
- **Started:** 2026-03-06T19:30:34Z
- **Completed:** 2026-03-06T19:39:36Z
- **Tasks:** 2
- **Files modified:** 108 (across both commits)

## Accomplishments
- Deleted 5 boilerplate directories (packages/api, packages/ui, packages/validators, apps/nextjs, packages/db replaced by schema)
- Replaced all @acme/ references with @syncmind/ across entire codebase (98 files)
- Created @syncmind/types and @syncmind/ai skeleton packages with working typecheck
- Stripped tRPC, better-auth, drizzle, and other unused dependencies
- Simplified app entry points (expo _layout, tanstack-start __root and router)
- pnpm install succeeds with zero lint warnings

## Task Commits

Each task was committed atomically:

1. **Task 1: Delete boilerplate packages and nextjs app, rename @acme to @syncmind** - `3de5858` (feat)
2. **Task 2: Create @syncmind/types and @syncmind/ai package skeletons, run pnpm install** - `36adcfe` (feat)

## Files Created/Modified
- `packages/types/package.json` - New @syncmind/types package definition
- `packages/types/src/index.ts` - Placeholder type export
- `packages/types/tsconfig.json` - TypeScript config extending base
- `packages/ai/package.json` - New @syncmind/ai package definition
- `packages/ai/src/index.ts` - Placeholder version export
- `packages/ai/tsconfig.json` - TypeScript config extending base
- `packages/schema/package.json` - Renamed from @acme/db, stripped drizzle deps
- `packages/schema/src/index.ts` - Placeholder schema version export
- `packages/auth/package.json` - Renamed, stripped better-auth/drizzle deps
- `packages/auth/src/index.ts` - Stubbed with placeholder export
- `package.json` - Renamed to syncmind, removed dead scripts
- `turbo.json` - Updated globalEnv for Supabase/PowerSync
- `pnpm-workspace.yaml` - Removed tRPC/better-auth catalog entries, added supabase/powersync/mastra
- `apps/expo/package.json` - Removed tRPC/better-auth deps, added syncmind package deps
- `apps/tanstack-start/package.json` - Removed tRPC/better-auth/nitro deps, added syncmind package deps
- `apps/tanstack-start/src/routes/__root.tsx` - Simplified to basic HTML shell
- `apps/tanstack-start/src/routes/index.tsx` - Replaced boilerplate with SyncMind placeholder
- `apps/tanstack-start/src/router.tsx` - Removed tRPC proxy setup
- `apps/expo/src/app/_layout.tsx` - Removed QueryClientProvider wrapper
- `apps/expo/src/app/index.tsx` - Replaced boilerplate with SyncMind placeholder

## Decisions Made
- Stripped all better-auth, tRPC, drizzle dependencies from auth package rather than trying to migrate in-place (will rebuild with Supabase in Phase 2)
- Stubbed auth/schema packages with placeholder exports to unblock workspace resolution
- Removed @t3-oss/env-core from tanstack-start (will use simpler env handling)
- Deleted tanstack-start env.ts, auth/, lib/, and component/ directories (all referenced deleted packages)
- Deleted expo post/ route and api.tsx utility (tRPC-dependent boilerplate)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed sherif lint errors for alphabetical dependencies**
- **Found during:** Task 2 (pnpm install)
- **Issue:** Sherif postinstall hook failed because dependencies in expo and tanstack-start package.json were not alphabetically sorted
- **Fix:** Reordered @syncmind/* dependencies alphabetically in both package.json files
- **Files modified:** apps/expo/package.json, apps/tanstack-start/package.json
- **Verification:** pnpm install succeeds with "No issues found"
- **Committed in:** 36adcfe (Task 2 commit)

**2. [Rule 3 - Blocking] Removed empty dependencies field from @syncmind/ai**
- **Found during:** Task 2 (pnpm install)
- **Issue:** Sherif rejected empty "dependencies": {} field
- **Fix:** Removed the empty dependencies field
- **Files modified:** packages/ai/package.json
- **Verification:** pnpm install succeeds
- **Committed in:** 36adcfe (Task 2 commit)

**3. [Rule 1 - Bug] Cleaned up additional files referencing deleted packages**
- **Found during:** Task 1 (residual import scan)
- **Issue:** apps/tanstack-start/src/routes/index.tsx, router.tsx, env.ts, and api routes still referenced @syncmind/api, @syncmind/ui, tRPC, and better-auth
- **Fix:** Replaced index.tsx with SyncMind placeholder, simplified router.tsx, deleted env.ts and api/ routes
- **Files modified:** Multiple tanstack-start source files
- **Verification:** grep confirms zero references to deleted packages
- **Committed in:** 3de5858 (Task 1 commit)

---

**Total deviations:** 3 auto-fixed (1 bug, 2 blocking)
**Impact on plan:** All auto-fixes necessary for correctness. No scope creep.

## Issues Encountered
None - all issues were auto-fixed via deviation rules.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Clean monorepo ready for Plan 02 (PowerSync schema definition)
- Four @syncmind/ packages available as dependency targets
- pnpm workspace fully functional with all packages resolving

## Self-Check: PASSED

All key files verified present. All task commits verified in git history.

---
*Phase: 01-foundation*
*Completed: 2026-03-06*
