# Phase 1: Foundation - Context

**Gathered:** 2026-03-06
**Status:** Ready for planning

<domain>
## Phase Boundary

A monorepo with two running app shells (React Native mobile + TanStack Start web), shared packages, and all core services connected (Supabase, PowerSync, Mastra). This is pure scaffolding enabling all subsequent phases.

</domain>

<decisions>
## Implementation Decisions

### Shared Package Layout
- Delete ALL boilerplate packages from create-t3-turbo (db, api, ui, validators)
- Create fresh packages matching roadmap intent:
  - `@syncmind/schema` — PowerSync schema + Drizzle models (Supabase)
  - `@syncmind/types` — Shared TypeScript types for inspections, users, sync
  - `@syncmind/ai` — Mastra agent configuration and tool definitions
  - `@syncmind/auth` — Shared Supabase Auth helpers (keep, already working for both apps)
- No tRPC layer — PowerSync Sync Streams is the data transport layer
- No shared UI package — mobile (React Native) and web (React) are too different to share components
- No shared validators package — validation lives where it's used

### Repo Architecture
- Remove the Next.js app entirely — keep only `expo` (mobile) and `tanstack-start` (web)
- Rename all package prefixes from `@acme/` to `@syncmind/`
- Two apps, four packages — lean structure for a 2-week hackathon

### Database Schema
- Ship full inspection schema in Phase 1 (tables already defined in previous iteration planning)
- Schema lives in `@syncmind/schema` package with both Drizzle (Supabase) and PowerSync client definitions

### Claude's Discretion
- Exact Turborepo pipeline configuration
- TypeScript config structure and path aliases
- Dev tooling setup (ESLint, Prettier config)
- Mastra agent initial model choice and system prompt
- PowerSync Sync Rules configuration details

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Turborepo config (turbo.json) — working build/dev/lint pipelines
- pnpm workspace with hoisted node_modules (.npmrc) — required for Expo
- Expo app shell with basic navigation (apps/expo)
- TanStack Start app shell with SSR (apps/tanstack-start)

### Established Patterns
- Drizzle ORM for database schema (packages/db/src/schema.ts)
- tRPC router pattern (packages/api) — being removed per user decision
- Supabase Auth helpers (packages/auth) — being kept and renamed

### Integration Points
- Root package.json scripts (dev, build, lint, typecheck)
- pnpm-workspace.yaml defines workspace topology
- Turbo.json task dependency graph

</code_context>

<specifics>
## Specific Ideas

- Package naming must use `@syncmind/` prefix — judges will see the public repo
- Previous iteration already defined the Supabase inspection tables — reuse that schema
- PowerSync Sync Streams is the primary data transport, not tRPC or REST

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-03-06*
