# Roadmap: SyncMind

## Overview

SyncMind delivers an offline-capable AI copilot for building inspectors as a monorepo with two apps: a React Native (Expo) mobile app for field inspectors and a TanStack Start web dashboard for office staff. Both share a common data layer (PowerSync schema, types, Mastra agent config) and sync to the same Supabase backend via PowerSync Sync Streams. We build in 6 phases over a 2-week hackathon: monorepo foundation, shared auth, shared sync infrastructure, mobile inspection workflow, AI copilot, and web team dashboard.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - Clean monorepo with @syncmind packages, inspection schema, and both apps running (completed 2026-03-06)
- [x] **Phase 2: Authentication** - Users can create accounts and manage sessions in both mobile and web apps via shared Supabase Auth (completed 2026-03-06)
- [x] **Phase 3: Sync Infrastructure** - Offline-first data layer with PowerSync Sync Streams working across both apps with shared schema and conflict resolution (completed 2026-03-06)
- [x] **Phase 4: Inspection Workflow** - Mobile app: inspectors walk through template-driven checklists capturing findings and photos offline (completed 2026-03-06)
- [x] **Phase 5: AI Copilot** - AI assists inspectors with suggestions, issue flagging, and report generation (primarily mobile, shared agent config) (completed 2026-03-07)
- [ ] **Phase 6: Team Dashboard** - Web app: office staff monitor all inspections in real-time with filtering and report viewing

## Phase Details

### Phase 1: Foundation
**Goal**: A clean @syncmind monorepo with two running app shells (React Native mobile + TanStack Start web), four shared packages (schema, types, ai, auth), and full inspection domain schema
**Depends on**: Nothing (first phase)
**Requirements**: None directly (enables all subsequent phases)
**Success Criteria** (what must be TRUE):
  1. Monorepo builds and runs both apps from a single workspace
  2. React Native (Expo) mobile app launches with a SyncMind hello screen
  3. TanStack Start web app runs locally with a SyncMind hello route
  4. Shared packages exist: @syncmind/schema, @syncmind/types, @syncmind/ai, @syncmind/auth
  5. Inspection database schema defined in Drizzle and PowerSync formats
  6. Mastra agent configuration initialized with inspection copilot system prompt
  7. No @acme/ boilerplate or tRPC references remain
**Plans**: 2 plans

Plans:
- [ ] 01-01-PLAN.md -- Delete boilerplate, rename @acme to @syncmind, create package skeletons
- [ ] 01-02-PLAN.md -- Fill packages with inspection domain content, replace app screens, verify builds

### Phase 2: Authentication
**Goal**: Users can securely access their accounts via email/password in both the mobile app and web dashboard using shared Supabase Auth
**Depends on**: Phase 1
**Requirements**: AUTH-01, AUTH-02, AUTH-03
**Success Criteria** (what must be TRUE):
  1. User can create a new account with email and password from either app
  2. User can log in on the mobile app and remain logged in when closing and reopening the app
  3. User can log in on the web dashboard and remain logged in across browser sessions
  4. User can log out from any screen (mobile) or page (web) and is redirected to the login screen
**Plans**: 2 plans

Plans:
- [ ] 02-01-PLAN.md -- Supabase clients for both apps, mobile auth helpers, mobile login/signup screen with protected routing
- [ ] 02-02-PLAN.md -- Web auth helpers, web login/signup page, web route protection, logout buttons on both apps

### Phase 3: Sync Infrastructure
**Goal**: All app data persists locally (SQLite on mobile, IndexedDB/OPFS on web), syncs bidirectionally via PowerSync Sync Streams using a shared schema, and handles offline/reconnect gracefully on both platforms
**Depends on**: Phase 2
**Requirements**: SYNC-01, SYNC-02, SYNC-03, SYNC-04, SYNC-05
**Success Criteria** (what must be TRUE):
  1. Data written while offline on the mobile app is available immediately without network
  2. When the mobile app regains connectivity, local changes sync to Supabase and remote changes appear locally
  3. The web dashboard receives real-time updates when field workers sync from mobile
  4. Both apps display current sync status (synced, syncing, or offline) accurately
  5. Changes made offline queue up and reconcile automatically on reconnect without user action
  6. When two users edit the same record, conflicts resolve without errors or data loss
**Plans**: 2 plans

Plans:
- [ ] 03-01-PLAN.md -- Install PowerSync SDK, replace schema stubs with real types, create mobile PowerSync database + Supabase connector
- [ ] 03-02-PLAN.md -- Wire PowerSync into web dashboard, add sync status badges to both apps

### Phase 4: Inspection Workflow
**Goal**: On the mobile app, inspectors can select a template, walk through a guided checklist, and capture detailed findings including photos -- all working offline
**Depends on**: Phase 3
**Requirements**: TMPL-01, TMPL-02, INSP-01, INSP-02, INSP-03, INSP-04, INSP-05, INSP-06
**Success Criteria** (what must be TRUE):
  1. On mobile, user sees available inspection templates (building safety, fire safety, electrical) and can select one
  2. User can start a new inspection by choosing a template and entering property address/details
  3. User walks through checklist items one by one, marking each as pass/fail/needs-attention/N/A
  4. User can add text notes and attach photos (via device camera) to any checklist item
  5. User can set severity (low/medium/high/critical) on flagged items and see overall progress (completed vs total)
**Plans**: 2 plans

Plans:
- [ ] 04-01-PLAN.md -- Install deps, configure camera, seed templates, build template list and new inspection screens
- [ ] 04-02-PLAN.md -- Build checklist walkthrough with findings capture, severity, notes, photos, and progress

### Phase 5: AI Copilot
**Goal**: AI actively assists inspectors by suggesting findings, flagging issues, and generating complete inspection reports via shared Mastra agent config
**Depends on**: Phase 4
**Requirements**: AI-01, AI-02, AI-03, AI-04
**Success Criteria** (what must be TRUE):
  1. As the inspector works through items on mobile, AI suggests relevant findings and pre-fills common issues
  2. When the inspector types notes, AI flags potential issues they might have missed
  3. After completing an inspection, user can generate a full AI-written report summarizing all findings
  4. The generated report includes actionable recommendations based on the inspection results
**Plans**: 3 plans

Plans:
- [ ] 05-01-PLAN.md -- Add ai_requests queue table to schemas, install Mastra with Agent instance, create Supabase Edge Function for AI processing
- [ ] 05-02-PLAN.md -- Wire AI suggestion trigger into checklist walkthrough with bottom sheet overlay and one-tap accept
- [ ] 05-03-PLAN.md -- Wire report generation to Complete Inspection action, build report viewing screen with summary, findings, and recommendations

### Phase 6: Team Dashboard
**Goal**: On the web dashboard, office staff and managers can view, filter, and review all team inspections updating in real-time
**Depends on**: Phase 5
**Requirements**: DASH-01, DASH-02, DASH-03, DASH-04
**Success Criteria** (what must be TRUE):
  1. On the web dashboard, user can see a list of all inspections across all team members
  2. Dashboard updates live as field workers sync new data from mobile -- no manual refresh needed
  3. User can filter the inspection list by status, assignee, and date
  4. User can open any completed inspection and view its full AI-generated report
**Plans**: 2 plans

Plans:
- [ ] 06-01-PLAN.md -- Inspection list table with reactive PowerSync queries, status/assignee/date filters, real-time sync updates
- [ ] 06-02-PLAN.md -- Inspection detail route with AI-generated report viewing (executive summary, findings, recommendations)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 2/2 | Complete   | 2026-03-06 |
| 2. Authentication | 2/2 | Complete   | 2026-03-06 |
| 3. Sync Infrastructure | 2/2 | Complete   | 2026-03-06 |
| 4. Inspection Workflow | 2/2 | Complete   | 2026-03-06 |
| 5. AI Copilot | 3/3 | Complete   | 2026-03-07 |
| 6. Team Dashboard | 0/2 | Not started | - |
