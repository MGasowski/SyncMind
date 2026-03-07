# Phase 2: Authentication - Research

**Researched:** 2026-03-06
**Domain:** Supabase Auth with React Native (Expo) + TanStack Start
**Confidence:** HIGH

## Summary

This phase adds email/password authentication to both the Expo mobile app and TanStack Start web dashboard using Supabase Auth. The `@supabase/supabase-js` client (v2.49.1, already in pnpm catalog) provides all auth methods. On mobile, session persistence uses `@react-native-async-storage/async-storage` with Supabase's built-in `persistSession` option. On web, Supabase uses `localStorage` by default. Both apps share the same Supabase project, so a single user account works across platforms.

The previous execution of this phase established key architectural decisions (captured in STATE.md): route groups `(auth)` and `(app)` for Expo, `Slot + Redirect` pattern for mobile auth gating, and mirrored auth helper APIs across both apps. This research validates those decisions and provides the exact implementation patterns needed.

**Primary recommendation:** Install `@supabase/supabase-js` into the `@syncmind/auth` package as a shared client factory, with platform-specific storage adapters passed in by each app. Use `processLock` from supabase-js for React Native lock management.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| AUTH-01 | User can sign up with email and password via Supabase Auth | `supabase.auth.signUp()` API, shared auth helpers in `@syncmind/auth` |
| AUTH-02 | User can log in and stay logged in across sessions | `signInWithPassword()` + `persistSession: true` + AsyncStorage (mobile) / localStorage (web) |
| AUTH-03 | User can log out from any page | `supabase.auth.signOut()` + auth state listener triggers redirect to login |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @supabase/supabase-js | ^2.49.1 (catalog) | Auth client, session management | Already in pnpm catalog, official Supabase client |
| @react-native-async-storage/async-storage | ^2.1.x | Session persistence on React Native | Official Supabase recommendation for RN storage |
| react-native-url-polyfill | ^2.0.0 | URL API polyfill for React Native | Required by supabase-js on React Native |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| expo-router | ~6.0.13 (installed) | Route groups for auth/app separation | Mobile route protection |
| @tanstack/react-router | ^1.135.2 (installed) | File-based routing with beforeLoad | Web route protection |
| expo-secure-store | ~15.0.7 (installed) | Already installed, used for session-store.ts | Existing utility, NOT used for Supabase storage (AsyncStorage required) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| AsyncStorage | expo-secure-store via custom adapter | More secure but Supabase officially recommends AsyncStorage; SecureStore has size limits |
| beforeLoad (web) | Root layout useEffect | STATE.md decision uses root layout approach; beforeLoad is TanStack's official pattern but either works |

**Installation:**
```bash
# In packages/auth
pnpm add @supabase/supabase-js

# In apps/expo
pnpm add @react-native-async-storage/async-storage react-native-url-polyfill
```

Note: `@supabase/supabase-js` is already in the pnpm catalog at `^2.49.1`.

## Architecture Patterns

### Recommended Project Structure
```
packages/auth/src/
├── index.ts              # Re-exports createSupabaseClient, auth helpers, types
├── client.ts             # createSupabaseClient(options) factory
├── helpers.ts            # signUp, signIn, signOut, getSession, onAuthStateChange wrappers
└── types.ts              # AuthState, AuthUser type exports

apps/expo/src/
├── utils/
│   ├── supabase.ts       # Mobile supabase client (with AsyncStorage)
│   └── auth.ts           # Re-export or wrap @syncmind/auth helpers
├── app/
│   ├── _layout.tsx       # Root layout with auth state + Slot + Redirect
│   ├── (auth)/
│   │   ├── _layout.tsx   # Auth group layout (minimal)
│   │   ├── login.tsx     # Login screen
│   │   └── signup.tsx    # Signup screen
│   └── (app)/
│       ├── _layout.tsx   # Protected group layout
│       └── index.tsx     # Home screen (current index.tsx moves here)

apps/tanstack-start/src/
├── utils/
│   └── supabase.ts       # Web supabase client (localStorage default)
├── routes/
│   ├── __root.tsx         # Root route with auth context
│   ├── _authed.tsx        # Layout route with beforeLoad auth check
│   ├── _authed/
│   │   └── index.tsx      # Protected dashboard (current index.tsx moves here)
│   ├── login.tsx          # Login page
│   └── signup.tsx         # Signup page
```

### Pattern 1: Shared Supabase Client Factory
**What:** Single factory in `@syncmind/auth` that accepts platform-specific storage
**When to use:** Always -- both apps call this with their storage adapter
**Example:**
```typescript
// packages/auth/src/client.ts
import { createClient, type SupabaseClientOptions } from '@supabase/supabase-js'

export function createSupabaseClient(
  url: string,
  anonKey: string,
  options?: { storage?: SupabaseClientOptions<'public'>['auth']['storage'] }
) {
  return createClient(url, anonKey, {
    auth: {
      storage: options?.storage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  })
}
```

### Pattern 2: Mobile Client with AsyncStorage
**What:** Expo app creates client with AsyncStorage for persistence
**When to use:** Mobile app initialization
**Example:**
```typescript
// apps/expo/src/utils/supabase.ts
import 'react-native-url-polyfill/auto'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { AppState, Platform } from 'react-native'
import { createSupabaseClient } from '@syncmind/auth'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
  storage: Platform.OS !== 'web' ? AsyncStorage : undefined,
})

// Auto-refresh session when app comes to foreground
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh()
  } else {
    supabase.auth.stopAutoRefresh()
  }
})
```

### Pattern 3: Expo Route Groups with Auth Gating
**What:** Root layout checks auth state, redirects to (auth) or (app) group
**When to use:** Mobile app root layout
**Example:**
```typescript
// apps/expo/src/app/_layout.tsx
import { useEffect, useState } from 'react'
import { Slot, useRouter, useSegments } from 'expo-router'
import { type Session } from '@supabase/supabase-js'
import { supabase } from '../utils/supabase'

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null)
  const [initialized, setInitialized] = useState(false)
  const segments = useSegments()
  const router = useRouter()

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
        setInitialized(true)
      }
    )
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!initialized) return
    const inAuthGroup = segments[0] === '(auth)'
    if (!session && !inAuthGroup) {
      router.replace('/(auth)/login')
    } else if (session && inAuthGroup) {
      router.replace('/(app)')
    }
  }, [session, initialized, segments])

  if (!initialized) return null // or splash screen

  return <Slot />
}
```

### Pattern 4: TanStack Start Route Protection
**What:** Layout route with beforeLoad check, redirect to login
**When to use:** Web app protected routes
**Example:**
```typescript
// apps/tanstack-start/src/routes/_authed.tsx
import { createFileRoute, redirect, Outlet } from '@tanstack/react-router'
import { supabase } from '~/utils/supabase'

export const Route = createFileRoute('/_authed')({
  beforeLoad: async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      throw redirect({ to: '/login' })
    }
  },
  component: () => <Outlet />,
})
```

### Pattern 5: Auth Helper Functions
**What:** Consistent API for auth operations across both apps
**When to use:** All auth operations
**Example:**
```typescript
// packages/auth/src/helpers.ts
import type { SupabaseClient } from '@supabase/supabase-js'

export function createAuthHelpers(supabase: SupabaseClient) {
  return {
    signUp: (email: string, password: string) =>
      supabase.auth.signUp({ email, password }),

    signIn: (email: string, password: string) =>
      supabase.auth.signInWithPassword({ email, password }),

    signOut: () => supabase.auth.signOut(),

    getSession: () => supabase.auth.getSession(),

    onAuthStateChange: (callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]) => {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(callback)
      return { unsubscribe: () => subscription.unsubscribe() }
    },
  }
}
```

### Anti-Patterns to Avoid
- **Storing session tokens manually:** Supabase handles token storage, refresh, and persistence internally. Do not use `expo-secure-store` or custom token management alongside Supabase's built-in session handling.
- **Checking auth in every screen/page:** Use route-level protection (root layout on mobile, layout route on web) not per-screen checks.
- **Calling getSession() without onAuthStateChange:** Session can expire mid-use. Always subscribe to auth state changes for reactive updates.
- **Using detectSessionInUrl: true on mobile:** React Native has no URL bar; this causes issues. Always set to `false`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Session persistence | Custom AsyncStorage read/write for tokens | `persistSession: true` in Supabase config | Supabase handles token serialization, refresh token rotation, expiry |
| Token refresh | Manual refresh logic with timers | `autoRefreshToken: true` + AppState listener | Supabase auto-refreshes; just start/stop based on app state |
| Auth state management | Custom React context with manual session tracking | `onAuthStateChange` subscription | Supabase fires events for all auth changes (sign in, sign out, token refresh) |
| Password hashing | Any client-side hashing | Supabase Auth server | Supabase handles bcrypt hashing server-side |
| Email validation | Custom regex patterns | Supabase Auth server-side validation | Server validates email format and uniqueness |

**Key insight:** Supabase Auth is a complete solution. The client SDK handles session lifecycle, token refresh, and persistence. The app code only needs to: (1) create the client, (2) call signUp/signIn/signOut, (3) listen to state changes for UI updates.

## Common Pitfalls

### Pitfall 1: Session Lost on App Restart (Mobile)
**What goes wrong:** User logs in but session is gone after closing and reopening the app
**Why it happens:** Missing AsyncStorage adapter or `persistSession: false`
**How to avoid:** Pass `storage: AsyncStorage` (non-web only) and `persistSession: true` in client config
**Warning signs:** Auth works in dev but fails after app restart

### Pitfall 2: Stale Session State in React
**What goes wrong:** UI shows logged-in state after token expires, or vice versa
**Why it happens:** Using `getSession()` once instead of subscribing to changes
**How to avoid:** Use `onAuthStateChange` as the single source of truth for auth state
**Warning signs:** Auth works on login but breaks after ~1 hour (token expiry)

### Pitfall 3: onAuthStateChange Cleanup Leak
**What goes wrong:** Multiple subscriptions accumulate, causing duplicate state updates
**Why it happens:** Not unsubscribing in useEffect cleanup
**How to avoid:** Always return `subscription.unsubscribe()` in useEffect cleanup
**Warning signs:** Console shows multiple auth events firing for single action

### Pitfall 4: Race Condition on App Start
**What goes wrong:** App renders protected content briefly before redirect, or flashes login screen
**Why it happens:** Auth state check is async; component renders before session is loaded
**How to avoid:** Use an `initialized` flag; render null or splash screen until first auth event fires
**Warning signs:** Brief flash of wrong screen on app launch

### Pitfall 5: Expo Router Redirect Loop
**What goes wrong:** App enters infinite redirect loop between auth and app groups
**Why it happens:** Redirect logic fires before segments update, or missing guard for current segment
**How to avoid:** Check `segments[0]` to determine current group before redirecting; only redirect if in wrong group
**Warning signs:** App freezes or white screens on auth state change

### Pitfall 6: Environment Variables Not Available
**What goes wrong:** Supabase client fails silently with undefined URL/key
**Why it happens:** Expo requires `EXPO_PUBLIC_` prefix; TanStack Start uses `VITE_` prefix
**How to avoid:** Use `EXPO_PUBLIC_SUPABASE_URL` for mobile, `VITE_SUPABASE_URL` for web. Add `.env` to root with both sets.
**Warning signs:** Network errors or "Invalid URL" errors on auth calls

## Code Examples

### Login Form Component (Mobile)
```typescript
// apps/expo/src/app/(auth)/login.tsx
import { useState } from 'react'
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Link } from 'expo-router'
import { supabase } from '../../utils/supabase'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin() {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) Alert.alert('Error', error.message)
    setLoading(false)
    // No manual navigation needed -- onAuthStateChange in _layout handles redirect
  }

  return (
    <View className="flex-1 justify-center px-6">
      <Text className="text-3xl font-bold text-center mb-8">Sign In</Text>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        className="border border-gray-300 rounded-lg px-4 py-3 mb-4"
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        className="border border-gray-300 rounded-lg px-4 py-3 mb-6"
      />
      <TouchableOpacity
        onPress={handleLogin}
        disabled={loading}
        className="bg-teal-700 rounded-lg py-3"
      >
        <Text className="text-white text-center font-semibold">
          {loading ? 'Signing in...' : 'Sign In'}
        </Text>
      </TouchableOpacity>
      <Link href="/(auth)/signup" className="mt-4 text-center text-teal-700">
        Don't have an account? Sign up
      </Link>
    </View>
  )
}
```

### Logout Button (Reusable)
```typescript
// Usable in both mobile and web with platform-appropriate styling
async function handleLogout(supabase: SupabaseClient) {
  const { error } = await supabase.auth.signOut()
  if (error) console.error('Logout error:', error.message)
  // onAuthStateChange handles redirect automatically
}
```

### Web Login Page (TanStack Start)
```typescript
// apps/tanstack-start/src/routes/login.tsx
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { supabase } from '~/utils/supabase'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
    } else {
      navigate({ to: '/' })
    }
    setLoading(false)
  }

  return (
    <main className="flex min-h-screen items-center justify-center">
      <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold text-center">Sign In</h1>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded-lg px-4 py-2" />
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border rounded-lg px-4 py-2" />
        <button type="submit" disabled={loading}
          className="w-full bg-teal-700 text-white rounded-lg py-2 font-semibold">
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </main>
  )
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| supabase.auth.signIn() | supabase.auth.signInWithPassword() | supabase-js v2 (2022) | Method name changed; old method removed |
| Custom lock implementation | `processLock` from @supabase/supabase-js | supabase-js v2.x | Import processLock directly from package |
| Manual token refresh | autoRefreshToken + AppState listener | supabase-js v2 | Built-in; just start/stop refresh on foreground/background |
| expo-router Stack for auth | expo-router Slot + route groups | expo-router v3+ | Slot + groups is simpler for auth gating than Stack |

**Deprecated/outdated:**
- `supabase.auth.signIn()`: Removed in v2. Use `signInWithPassword()`.
- `supabase.auth.session()`: Removed in v2. Use `supabase.auth.getSession()`.
- `@supabase/supabase-js` lock option as `navigator.locks`: Use `processLock` from supabase-js for React Native.

## Open Questions

1. **Email confirmation requirement**
   - What we know: Supabase Auth has email confirmation enabled by default
   - What's unclear: Whether this is disabled for this Supabase project
   - Recommendation: For hackathon speed, disable email confirmation in Supabase dashboard (Authentication > Settings > Confirm email = OFF). This avoids needing email verification flow.

2. **Environment variable setup**
   - What we know: `.env` file doesn't exist yet at project root
   - What's unclear: Whether Supabase project URL and anon key are known
   - Recommendation: Plan should include creating `.env` with `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Both prefixes needed for their respective bundlers.

3. **TanStack Start SSR and Supabase**
   - What we know: TanStack Start does SSR; Supabase client uses localStorage on web
   - What's unclear: Whether SSR will cause issues with localStorage access
   - Recommendation: Create Supabase client only on the client side (not in SSR context). Use `beforeLoad` which runs client-side for route protection. For this hackathon scope, client-side-only auth is sufficient.

## Sources

### Primary (HIGH confidence)
- [Supabase React Native Auth Quickstart](https://supabase.com/docs/guides/auth/quickstarts/react-native) - Client setup, AsyncStorage, signUp, signIn patterns
- [Supabase onAuthStateChange docs](https://supabase.com/docs/reference/javascript/auth-onauthstatechange) - Event subscription API
- [Expo Supabase guide](https://docs.expo.dev/guides/using-supabase/) - Expo-specific integration patterns

### Secondary (MEDIUM confidence)
- [TanStack Router Authenticated Routes](https://tanstack.com/router/v1/docs/framework/react/guide/authenticated-routes) - beforeLoad pattern for route protection
- [TanStack Start Authentication guide](https://tanstack.com/start/latest/docs/framework/react/guide/authentication) - Start-specific auth patterns
- STATE.md decisions from previous phase execution - Validated patterns (Slot+Redirect, route groups, AsyncStorage)

### Tertiary (LOW confidence)
- None -- all findings verified with official documentation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - supabase-js v2.49.1 confirmed in pnpm catalog, AsyncStorage is official Supabase recommendation
- Architecture: HIGH - patterns validated by official Supabase + Expo docs and prior execution decisions in STATE.md
- Pitfalls: HIGH - well-documented in Supabase community discussions and official guides

**Research date:** 2026-03-06
**Valid until:** 2026-04-06 (stable libraries, 30-day window)
