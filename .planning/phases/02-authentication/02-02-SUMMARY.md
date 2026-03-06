---
phase: 02-authentication
plan: 02
subsystem: auth
tags: [supabase, tanstack-start, tanstack-router, web-auth, route-protection]

# Dependency graph
requires:
  - phase: 02-authentication-plan-01
    provides: "@syncmind/auth package with createSupabaseClient factory and auth helpers"
provides:
  - "Web login page with email/password form at /login"
  - "Web signup page with account creation at /signup"
  - "_authed layout route with beforeLoad session guard"
  - "Protected dashboard page with Sign Out button"
  - "Root / route with auth-aware redirect"
  - "Mobile app Sign Out button in Stack header"
affects: [03-sync, 04-inspection, 06-team-dashboard]

# Tech tracking
tech-stack:
  added: []
  patterns: ["beforeLoad route guard for TanStack Router auth protection", "Layout route pattern (_authed) for grouped route protection", "Auth-aware root redirect pattern"]

key-files:
  created:
    - apps/tanstack-start/src/utils/supabase.ts
    - apps/tanstack-start/src/routes/login.tsx
    - apps/tanstack-start/src/routes/signup.tsx
    - apps/tanstack-start/src/routes/_authed.tsx
    - apps/tanstack-start/src/routes/_authed/index.tsx
  modified:
    - apps/tanstack-start/src/routes/index.tsx
    - apps/tanstack-start/src/routeTree.gen.ts
    - apps/expo/src/app/(app)/_layout.tsx

key-decisions:
  - "Updated routeTree.gen.ts manually since TanStack Router plugin generates at dev/build time"
  - "Root / route always redirects (to /_authed if session, to /login if not) rather than rendering content"
  - "Web logout navigates explicitly to /login (no onAuthStateChange listener needed for web)"

patterns-established:
  - "beforeLoad guard pattern: check session in layout route, throw redirect({ to: '/login' }) if unauthenticated"
  - "_authed layout route pattern: group protected routes under _authed/ directory"
  - "headerRight pattern: Sign Out button in Expo Stack header for consistent logout across all protected screens"

requirements-completed: [AUTH-01, AUTH-02, AUTH-03]

# Metrics
duration: 3min
completed: 2026-03-06
---

# Phase 2 Plan 2: Web Auth and Logout Summary

**Web login/signup pages with _authed layout route protection and logout buttons on both mobile and web apps**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-06T20:17:49Z
- **Completed:** 2026-03-06T20:21:00Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments
- Created web login and signup pages with email/password forms, error handling, and loading states
- Implemented _authed layout route with beforeLoad session guard that redirects unauthenticated users to /login
- Added Sign Out button to both web dashboard (top-right) and mobile app header (headerRight)
- Root / route redirects based on auth state (to dashboard if logged in, to login if not)

## Task Commits

Each task was committed atomically:

1. **Task 1: Web Supabase client, login/signup pages, and _authed route protection** - `1649fa6` (feat)
2. **Task 2: Add logout button to mobile app header** - `5a50dc0` (feat)

## Files Created/Modified
- `apps/tanstack-start/src/utils/supabase.ts` - Web Supabase client using @syncmind/auth factory with VITE_ env vars
- `apps/tanstack-start/src/routes/login.tsx` - Login page with email/password form and error display
- `apps/tanstack-start/src/routes/signup.tsx` - Signup page with account creation and success message
- `apps/tanstack-start/src/routes/_authed.tsx` - Layout route with beforeLoad session check
- `apps/tanstack-start/src/routes/_authed/index.tsx` - Protected dashboard with Sign Out button
- `apps/tanstack-start/src/routes/index.tsx` - Root route with auth-aware redirect
- `apps/tanstack-start/src/routeTree.gen.ts` - Updated route tree with new routes
- `apps/expo/src/app/(app)/_layout.tsx` - Added Sign Out button to mobile Stack header

## Decisions Made
- Updated routeTree.gen.ts manually since the TanStack Router vite plugin only generates at dev/build time
- Root / route always redirects rather than rendering content directly
- Web logout navigates explicitly to /login (simpler than adding onAuthStateChange listener for web)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Updated TanStack Router generated route tree**
- **Found during:** Task 1 (web typecheck)
- **Issue:** routeTree.gen.ts only knew about "/" route, all new routes caused type errors
- **Fix:** Updated routeTree.gen.ts with imports and type declarations for /login, /signup, /_authed, /_authed/
- **Files modified:** apps/tanstack-start/src/routeTree.gen.ts
- **Verification:** tsc --noEmit passes
- **Committed in:** 1649fa6 (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Necessary for typecheck. No scope creep.

## Issues Encountered
None

## User Setup Required
**External services require manual configuration** (same as Plan 01):
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (from Supabase Dashboard -> Project Settings -> API)

## Next Phase Readiness
- Full auth flow complete across both platforms (signup, login, logout, route protection)
- Both apps share the same Supabase project and @syncmind/auth package
- Ready for Phase 3 (sync layer) which requires authenticated users for PowerSync token generation

## Self-Check: PASSED

All 8 key files verified present. Both task commits (1649fa6, 5a50dc0) verified in git log.

---
*Phase: 02-authentication*
*Completed: 2026-03-06*
