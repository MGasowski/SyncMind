---
phase: 02-authentication
plan: 01
subsystem: auth
tags: [supabase, react-native, expo-router, async-storage, auth]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: "@syncmind/auth package skeleton, Expo app with route structure"
provides:
  - "createSupabaseClient factory with platform-specific storage support"
  - "createAuthHelpers wrapping signUp, signIn, signOut, getSession, onAuthStateChange"
  - "AuthUser and AuthState type exports"
  - "Mobile login and signup screens with email/password forms"
  - "Slot+Redirect auth gating in Expo Router root layout"
  - "Supabase client with AsyncStorage persistence for React Native"
affects: [02-authentication-plan-02, 03-sync, 04-inspection]

# Tech tracking
tech-stack:
  added: ["@supabase/supabase-js ^2.98.0", "@react-native-async-storage/async-storage ^2.1.2", "react-native-url-polyfill ^2.0.0"]
  patterns: ["Shared client factory with platform-specific storage injection", "Slot+Redirect auth gating pattern", "AppState auto-refresh listener"]

key-files:
  created:
    - packages/auth/src/client.ts
    - packages/auth/src/helpers.ts
    - packages/auth/src/types.ts
    - apps/expo/src/utils/supabase.ts
    - apps/expo/src/app/(auth)/login.tsx
    - apps/expo/src/app/(auth)/signup.tsx
    - apps/expo/src/app/(auth)/_layout.tsx
    - apps/expo/src/app/(app)/_layout.tsx
    - apps/expo/src/app/(app)/index.tsx
    - .env.example
  modified:
    - packages/auth/package.json
    - packages/auth/src/index.ts
    - apps/expo/package.json
    - apps/expo/src/app/_layout.tsx

key-decisions:
  - "Used NonNullable<> wrapper to extract storage type from SupabaseClientOptions (auth property is optional)"
  - "Moved @syncmind/auth from devDependencies to dependencies in expo (runtime import)"
  - "Added @supabase/supabase-js directly to expo for Session type import"
  - "Updated Expo Router generated types to include new route groups"
  - "Used type cast on segments[0] for auth group detection (typed routes constraint)"

patterns-established:
  - "Client factory pattern: createSupabaseClient(url, key, { storage }) for cross-platform use"
  - "Auth helpers pattern: createAuthHelpers(supabase) returning consistent API"
  - "Route group pattern: (auth) for public screens, (app) for protected screens"
  - "Auth gating pattern: root _layout.tsx with onAuthStateChange + Slot + router.replace"

requirements-completed: [AUTH-01, AUTH-02]

# Metrics
duration: 6min
completed: 2026-03-06
---

# Phase 2 Plan 1: Auth Package and Mobile Auth Summary

**Supabase auth package with client factory and helpers, plus Expo login/signup screens with Slot+Redirect route protection and AsyncStorage session persistence**

## Performance

- **Duration:** 6 min
- **Started:** 2026-03-06T20:08:50Z
- **Completed:** 2026-03-06T20:14:42Z
- **Tasks:** 2
- **Files modified:** 14

## Accomplishments
- Built @syncmind/auth package exporting createSupabaseClient, createAuthHelpers, AuthUser, AuthState
- Created mobile login and signup screens with email/password forms and loading states
- Implemented Slot+Redirect auth gating in root layout with onAuthStateChange subscription
- Configured Supabase client with AsyncStorage persistence and AppState auto-refresh

## Task Commits

Each task was committed atomically:

1. **Task 1: Build @syncmind/auth package** - `a716087` (feat)
2. **Task 2: Mobile Supabase client, auth screens, and protected routing** - `4a35d65` (feat)

## Files Created/Modified
- `packages/auth/src/client.ts` - Supabase client factory with platform storage injection
- `packages/auth/src/helpers.ts` - Auth operation wrappers returning consistent API
- `packages/auth/src/types.ts` - AuthUser and AuthState type definitions
- `packages/auth/src/index.ts` - Re-exports all public API from auth package
- `packages/auth/package.json` - Added @supabase/supabase-js dependency
- `apps/expo/src/utils/supabase.ts` - Mobile Supabase client with AsyncStorage and AppState listener
- `apps/expo/src/app/_layout.tsx` - Root layout with auth state gating via Slot+Redirect
- `apps/expo/src/app/(app)/_layout.tsx` - Protected group layout with teal Stack header
- `apps/expo/src/app/(app)/index.tsx` - Home screen with "Welcome, inspector" heading
- `apps/expo/src/app/(auth)/_layout.tsx` - Auth group layout with Slot
- `apps/expo/src/app/(auth)/login.tsx` - Login screen with email/password form
- `apps/expo/src/app/(auth)/signup.tsx` - Signup screen with account creation
- `apps/expo/package.json` - Added async-storage, url-polyfill, supabase-js deps
- `.env.example` - Supabase env var placeholders for both mobile and web

## Decisions Made
- Used `NonNullable<>` to extract storage type from optional auth config in SupabaseClientOptions
- Moved `@syncmind/auth` to runtime dependencies in expo (was devDependencies)
- Added `@supabase/supabase-js` as direct expo dependency for Session type import in _layout.tsx
- Cast `segments[0]` to string for auth group comparison (Expo Router typed routes constraint)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed SupabaseClientOptions type extraction**
- **Found during:** Task 1 (auth package typecheck)
- **Issue:** `SupabaseClientOptions<"public">["auth"]["storage"]` failed because `auth` is optional
- **Fix:** Used `NonNullable<SupabaseClientOptions<"public">["auth"]>["storage"]`
- **Files modified:** packages/auth/src/client.ts
- **Verification:** tsc --noEmit passes

**2. [Rule 3 - Blocking] Added @supabase/supabase-js to expo dependencies**
- **Found during:** Task 2 (expo typecheck)
- **Issue:** `import type { Session } from '@supabase/supabase-js'` in _layout.tsx couldn't resolve module
- **Fix:** Added `@supabase/supabase-js: "catalog:"` to expo dependencies
- **Files modified:** apps/expo/package.json

**3. [Rule 3 - Blocking] Updated Expo Router generated route types**
- **Found during:** Task 2 (expo typecheck)
- **Issue:** Generated router.d.ts only had `/` and `/_sitemap`, not new route groups
- **Fix:** Updated .expo/types/router.d.ts with (app), (auth)/login, (auth)/signup routes
- **Files modified:** apps/expo/.expo/types/router.d.ts

**4. [Rule 1 - Bug] Fixed dependency sort order**
- **Found during:** Task 2 (pnpm install)
- **Issue:** sherif postinstall check failed because dependencies weren't alphabetically sorted
- **Fix:** Reordered @legendapp/list before @react-native-async-storage/async-storage
- **Files modified:** apps/expo/package.json

---

**Total deviations:** 4 auto-fixed (2 bugs, 2 blocking)
**Impact on plan:** All fixes necessary for typecheck and build. No scope creep.

## Issues Encountered
- Pre-existing eslint tooling type errors in auth package (node:path, import.meta.dirname) -- out of scope, not caused by this plan's changes

## User Setup Required

**External services require manual configuration:**
- Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env` (from Supabase Dashboard -> Project Settings -> API)
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (same values)
- Disable email confirmation in Supabase Dashboard (Authentication -> Settings -> Confirm email = OFF) for hackathon speed

## Next Phase Readiness
- Auth package ready for web app integration (Plan 02-02)
- createSupabaseClient factory accepts any storage adapter (web uses localStorage by default)
- Auth helpers API consistent across platforms
- Mobile auth flow complete pending Supabase project credentials

## Self-Check: PASSED

All 13 key files verified present. Both task commits (a716087, 4a35d65) verified in git log.

---
*Phase: 02-authentication*
*Completed: 2026-03-06*
