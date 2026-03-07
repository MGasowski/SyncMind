# SyncMind

## What This Is

An offline-capable AI copilot for building inspectors. A monorepo with two apps: a React Native (Expo) mobile app for field inspectors and a TanStack Start web dashboard for office staff. Field workers walk through properties guided by AI-powered checklists, capture photos and notes without internet, get real-time AI suggestions, and receive auto-generated inspection reports. Everything syncs seamlessly to a team dashboard when connectivity returns. Built for the PowerSync AI Hackathon (March 6-20, 2026).

## Core Value

Field inspectors can complete full AI-assisted inspections without internet connectivity, and all data syncs automatically when they reconnect.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

- ✓ Monorepo with shared packages (schema, types, AI, UI) — Phase 1
- ✓ React Native (Expo) mobile app shell — Phase 1
- ✓ TanStack Start web app shell — Phase 1
- ✓ Supabase backend provisioned with database schema — Phase 1
- ✓ PowerSync connected to Supabase with Sync Streams configured — Phase 1
- ✓ Mastra AI agent skeleton initialized — Phase 1
- ✓ User authentication via Supabase Auth — Phase 2
- ✓ Real-time bidirectional sync via PowerSync Sync Streams — Phase 3
- ✓ Offline queue with conflict resolution on reconnect — Phase 3
- ✓ Sync status indicator in UI — Phase 3
- ✓ AI-guided inspection checklists with templates — Phase 4
- ✓ Offline data capture (notes, photos, severity ratings, pass/fail) — Phase 4
- ✓ AI suggestions during inspection (flag issues, suggest next steps, pre-fill findings) — Phase 5
- ✓ AI-generated inspection reports from captured data — Phase 5

### Active

<!-- Current scope. Building toward these. -->

- [ ] Team dashboard with real-time inspection views

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- Admin panel / user management -- hackathon scope, not needed for demo
- Multiple inspection template editor -- ship with pre-built templates only
- Export to PDF -- nice-to-have but not demo-critical
- Push notifications -- adds complexity without hackathon value

## Context

**Hackathon:** PowerSync AI Hackathon, March 6-20, 2026 (2 weeks)
**Builder:** Solo developer
**Prize strategy:** Target core prizes + 4 bonus categories (Supabase, Mastra, TanStack, Local-First). Cactus hybrid inference is a stretch goal if time permits.
**Demo approach:** Balance polish and substance -- clean UI with 1-2 impressive moments (especially the offline-to-online sync transition)
**Judging weights:** Originality (30%), Technical quality (25%), Impact (20%), PowerSync usage (15%), UX (10%)

**Key hackathon requirements:**
- Must use PowerSync with Sync Streams (mandatory)
- Must be AI-powered
- Demo video required
- Public source repo required

## Constraints

- **Timeline**: 14 days (March 6-20, 2026) -- hard deadline, no extensions
- **Team**: Solo developer -- scope must be achievable by one person
- **Tech stack**: Must use PowerSync + Sync Streams. Targeting TanStack Start (web), React Native/Expo (mobile), Supabase, and Mastra for bonus prizes
- **Cactus**: Stretch goal only -- never used before, integration risk too high to commit
- **Demo**: Must produce a compelling demo video showing offline-to-online sync

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| TanStack Start as web framework | Qualifies for TanStack bonus prize, modern React SSR | ✓ Working (v1.166) |
| Supabase as backend | Qualifies for Supabase bonus prize ($1K credits), provides auth + storage + Postgres | ✓ Provisioned |
| Mastra for AI orchestration | Qualifies for Mastra bonus prize ($500 gift card), purpose-built for agent workflows | ✓ Agent skeleton ready |
| Building inspections vertical | Clear offline need, relatable to judges, concrete demo scenarios | -- Pending |
| Cactus as stretch goal | Never used, integration risk too high to commit for solo builder | -- Pending |
| Pre-built templates only | Skip template editor to save time, ship 3 hardcoded inspection types | ✓ 3 templates seeded |
| Monorepo with RN + Web | Judges see native mobile + web dashboard, more impressive demo | ✓ Both apps running |
| Simplified photo upload | Skip @powersync/attachments-storage, use direct Supabase Storage upload | ✓ Working offline+online |
| Finding upsert on first interaction | Create finding record on first status tap, not pre-populated | ✓ Implemented |
| Turborepo + pnpm with hoisted modules | React Native compatibility requires hoisted node_modules | ✓ Working |
| PowerSync column.text for JSONB | PowerSync stores all non-integer data as text on client | ✓ Schema defined |
| TanStack Start getRouter() factory | v1.166 requires getRouter() export, not direct createRouter | ✓ Implemented |
| Mastra Agent with @ai-sdk/openai provider | Type-safe model config, not string ID | ✓ Working |
| Inlined prompts in Edge Function | Deno cannot resolve workspace packages | ✓ Working |
| Offline AI queue via ai_requests table | Client inserts, syncs to Supabase, Edge Function processes | ✓ Working |
| Simple Animated View for bottom sheet | Avoids heavy @gorhom/bottom-sheet dependency | ✓ Working |

---
*Last updated: 2026-03-07 after Phase 5*
