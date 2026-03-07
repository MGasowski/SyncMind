# Roadmap: FieldPulse

## Milestones

- v1.0 MVP - Phases 1-6 (shipped 2026-03-07)
- v1.1 UI Design & Brand - Phases 7-11 (in progress)

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

<details>
<summary>v1.0 MVP (Phases 1-6) - SHIPPED 2026-03-07</summary>

- [x] **Phase 1: Foundation** - Clean monorepo with @fieldpulse packages, inspection schema, and both apps running (completed 2026-03-06)
- [x] **Phase 2: Authentication** - Users can create accounts and manage sessions in both mobile and web apps via shared Supabase Auth (completed 2026-03-06)
- [x] **Phase 3: Sync Infrastructure** - Offline-first data layer with PowerSync Sync Streams working across both apps with shared schema and conflict resolution (completed 2026-03-06)
- [x] **Phase 4: Inspection Workflow** - Mobile app: inspectors walk through template-driven checklists capturing findings and photos offline (completed 2026-03-06)
- [x] **Phase 5: AI Copilot** - AI assists inspectors with suggestions, issue flagging, and report generation (primarily mobile, shared agent config) (completed 2026-03-07)
- [x] **Phase 6: Team Dashboard** - Web app: office staff monitor all inspections in real-time with filtering and report viewing (completed 2026-03-07)

### Phase 1: Foundation
**Goal**: A clean @fieldpulse monorepo with two running app shells (React Native mobile + TanStack Start web), four shared packages (schema, types, ai, auth), and full inspection domain schema
**Depends on**: Nothing (first phase)
**Requirements**: None directly (enables all subsequent phases)
**Success Criteria** (what must be TRUE):
  1. Monorepo builds and runs both apps from a single workspace
  2. React Native (Expo) mobile app launches with a FieldPulse hello screen
  3. TanStack Start web app runs locally with a FieldPulse hello route
  4. Shared packages exist: @fieldpulse/schema, @fieldpulse/types, @fieldpulse/ai, @fieldpulse/auth
  5. Inspection database schema defined in Drizzle and PowerSync formats
  6. Mastra agent configuration initialized with inspection copilot system prompt
  7. No @acme/ boilerplate or tRPC references remain
**Plans**: 2/2 complete

### Phase 2: Authentication
**Goal**: Users can securely access their accounts via email/password in both the mobile app and web dashboard using shared Supabase Auth
**Depends on**: Phase 1
**Requirements**: AUTH-01, AUTH-02, AUTH-03
**Success Criteria** (what must be TRUE):
  1. User can create a new account with email and password from either app
  2. User can log in on the mobile app and remain logged in when closing and reopening the app
  3. User can log in on the web dashboard and remain logged in across browser sessions
  4. User can log out from any screen (mobile) or page (web) and is redirected to the login screen
**Plans**: 2/2 complete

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
**Plans**: 2/2 complete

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
**Plans**: 2/2 complete

### Phase 5: AI Copilot
**Goal**: AI actively assists inspectors by suggesting findings, flagging issues, and generating complete inspection reports via shared Mastra agent config
**Depends on**: Phase 4
**Requirements**: AI-01, AI-02, AI-03, AI-04
**Success Criteria** (what must be TRUE):
  1. As the inspector works through items on mobile, AI suggests relevant findings and pre-fills common issues
  2. When the inspector types notes, AI flags potential issues they might have missed
  3. After completing an inspection, user can generate a full AI-written report summarizing all findings
  4. The generated report includes actionable recommendations based on the inspection results
**Plans**: 3/3 complete

### Phase 6: Team Dashboard
**Goal**: On the web dashboard, office staff and managers can view, filter, and review all team inspections updating in real-time
**Depends on**: Phase 5
**Requirements**: DASH-01, DASH-02, DASH-03, DASH-04
**Success Criteria** (what must be TRUE):
  1. On the web dashboard, user can see a list of all inspections across all team members
  2. Dashboard updates live as field workers sync new data from mobile -- no manual refresh needed
  3. User can filter the inspection list by status, assignee, and date
  4. User can open any completed inspection and view its full AI-generated report
**Plans**: 2/2 complete

</details>

### v1.1 UI Design & Brand (In Progress)

**Milestone Goal:** Full visual redesign and brand voice overhaul across both apps -- fireworks-level polish with FieldPulse personality.

- [x] **Phase 7: Design System** - Unified color palette, typography, spacing system, and dark mode across both mobile and web apps (completed 2026-03-07)
- [ ] **Phase 8: Motion & Interaction** - Smooth animated transitions and polished micro-interactions on all interactive elements
- [ ] **Phase 9: Mobile Bottom Sheet** - Gesture-driven bottom sheet replacing Animated View for AI suggestions on mobile
- [ ] **Phase 10: Web Side Sheet** - Animated side sheet panels for filters and inspection detail on the web dashboard
- [ ] **Phase 11: Brand Voice** - FieldPulse personality rewrite of all UI copy across both apps

## Phase Details

### Phase 7: Design System
**Goal**: Every screen in both apps uses a unified, polished visual language with consistent colors, typography, spacing, and support for light/dark themes
**Depends on**: Phase 6 (builds on existing screens)
**Requirements**: VIS-01, VIS-02, VIS-05
**Success Criteria** (what must be TRUE):
  1. User sees the same color palette applied consistently across all screens on both mobile and web apps
  2. User sees consistent typography (font family, sizes, weights) throughout both apps with clear visual hierarchy
  3. User sees uniform spacing and layout patterns -- cards, lists, forms, and headers all follow the same rhythm
  4. User can switch between light and dark mode on both apps, with all screens rendering correctly in both themes
**Plans**: 3 plans

Plans:
- [ ] 07-01-PLAN.md -- Design tokens, distinctive palette, typography, and theme toggle utilities
- [ ] 07-02-PLAN.md -- Reskin all mobile (Expo) screens with design tokens
- [ ] 07-03-PLAN.md -- Reskin all web (TanStack Start) pages with design tokens + visual checkpoint

### Phase 8: Motion & Interaction
**Goal**: Both apps feel alive and responsive through smooth screen transitions and satisfying micro-interactions on every tappable/clickable element
**Depends on**: Phase 7 (design tokens must exist first)
**Requirements**: VIS-03, VIS-04
**Success Criteria** (what must be TRUE):
  1. User experiences smooth animated transitions when navigating between screens (no hard cuts or jarring jumps)
  2. User sees polished feedback on buttons (press states, loading indicators) that feel responsive
  3. User sees cards and list items animate in with subtle entrance effects rather than popping into place
  4. Interactive elements (toggles, checkboxes, severity selectors) have satisfying state-change animations
**Plans**: TBD

### Phase 9: Mobile Bottom Sheet
**Goal**: AI suggestions on mobile appear in a proper gesture-driven bottom sheet with spring physics, replacing the current simple Animated View
**Depends on**: Phase 8 (motion patterns established)
**Requirements**: SHEET-01, SHEET-02
**Success Criteria** (what must be TRUE):
  1. When AI suggestions arrive during an inspection, they appear in a bottom sheet that slides up with spring animation
  2. User can swipe the bottom sheet downward to dismiss it smoothly
  3. Bottom sheet respects the design system colors and typography from Phase 7
**Plans**: TBD

### Phase 10: Web Side Sheet
**Goal**: Web dashboard uses animated side sheet panels for filters and inspection detail, replacing full-page navigation or modals
**Depends on**: Phase 8 (motion patterns established)
**Requirements**: SIDE-01, SIDE-02, SIDE-03
**Success Criteria** (what must be TRUE):
  1. User can open the filters panel as a side sheet that slides in from the edge of the screen
  2. User can click any inspection to view its detail in a side sheet panel without leaving the list view
  3. Side sheets slide in and out with smooth animations on open and close
  4. Side sheets respect the design system colors, typography, and spacing from Phase 7
**Plans**: TBD

### Phase 11: Brand Voice
**Goal**: Every piece of UI copy across both apps speaks with the FieldPulse personality -- friendly-professional, consistent, and branded
**Depends on**: Phase 9, Phase 10 (all UI must be final before copy rewrite)
**Requirements**: BRAND-01, BRAND-02, BRAND-03
**Success Criteria** (what must be TRUE):
  1. User sees "FieldPulse" branding throughout both apps instead of generic "AI" references
  2. All UI copy (labels, messages, empty states, errors) reads with a consistent friendly-professional tone
  3. Feature names use FieldPulse branding (e.g., "FieldPulse Summary" instead of "AI Analysis", "FieldPulse Suggestions" instead of "AI Suggestions")
**Plans**: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 7 -> 8 -> 9 -> 10 -> 11
(Phases 9 and 10 can execute in parallel after Phase 8)

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Foundation | v1.0 | 2/2 | Complete | 2026-03-06 |
| 2. Authentication | v1.0 | 2/2 | Complete | 2026-03-06 |
| 3. Sync Infrastructure | v1.0 | 2/2 | Complete | 2026-03-06 |
| 4. Inspection Workflow | v1.0 | 2/2 | Complete | 2026-03-06 |
| 5. AI Copilot | v1.0 | 3/3 | Complete | 2026-03-07 |
| 6. Team Dashboard | v1.0 | 2/2 | Complete | 2026-03-07 |
| 7. Design System | 3/3 | Complete   | 2026-03-07 | - |
| 8. Motion & Interaction | v1.1 | 0/? | Not started | - |
| 9. Mobile Bottom Sheet | v1.1 | 0/? | Not started | - |
| 10. Web Side Sheet | v1.1 | 0/? | Not started | - |
| 11. Brand Voice | v1.1 | 0/? | Not started | - |
