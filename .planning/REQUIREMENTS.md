# Requirements: SyncMind

**Defined:** 2026-03-06
**Core Value:** Field inspectors can complete full AI-assisted inspections without internet connectivity, and all data syncs automatically when they reconnect.

## v1 Requirements

Requirements for hackathon submission. Each maps to roadmap phases.

### Authentication

- [x] **AUTH-01**: User can sign up with email and password via Supabase Auth
- [x] **AUTH-02**: User can log in and stay logged in across sessions
- [x] **AUTH-03**: User can log out from any page

### Inspection Templates

- [x] **TMPL-01**: User can view available pre-built inspection templates (building safety, fire safety, electrical)
- [x] **TMPL-02**: User can start a new inspection by selecting a template and entering property details

### Inspection Workflow

- [x] **INSP-01**: User can walk through a step-by-step checklist guided by the selected template
- [x] **INSP-02**: User can mark each item as pass/fail/needs-attention/N/A
- [x] **INSP-03**: User can add text notes to any checklist item
- [x] **INSP-04**: User can capture and attach photos to checklist items
- [x] **INSP-05**: User can set severity rating (low/medium/high/critical) on flagged items
- [x] **INSP-06**: User can see inspection progress (items completed vs total)

### AI Features

- [x] **AI-01**: AI suggests relevant findings and pre-fills common issues based on item type
- [x] **AI-02**: AI flags potential issues from notes entered by the inspector
- [x] **AI-03**: AI generates a complete inspection report summarizing all findings
- [x] **AI-04**: AI provides recommendations based on inspection results

### Sync & Offline

- [x] **SYNC-01**: All inspection data is stored in local SQLite and works fully offline
- [x] **SYNC-02**: Data syncs bidirectionally via PowerSync Sync Streams when online
- [x] **SYNC-03**: UI shows current sync status (synced/syncing/offline)
- [x] **SYNC-04**: Offline changes queue and reconcile automatically on reconnect
- [x] **SYNC-05**: Conflicts are resolved gracefully (last-write-wins or merge)

### Team Dashboard

- [x] **DASH-01**: User can view all inspections across team members
- [x] **DASH-02**: Dashboard updates in real-time as field workers sync
- [x] **DASH-03**: User can filter inspections by status, assignee, and date
- [x] **DASH-04**: User can view a completed inspection's report

## v2 Requirements

Deferred to post-hackathon. Tracked but not in current roadmap.

### Stretch - Cactus Integration

- **CACT-01**: On-device model classifies inspection items locally via Cactus
- **CACT-02**: Hybrid inference routes between local and cloud models based on connectivity
- **CACT-03**: Agent logs track which model (local vs cloud) was used for each inference

### Future Enhancements

- **FUT-01**: Custom inspection template editor
- **FUT-02**: PDF export of inspection reports
- **FUT-03**: Push notifications for inspection assignments
- **FUT-04**: Photo annotation (draw on images to highlight issues)
- **FUT-05**: Historical analytics and trend reporting

## Out of Scope

| Feature | Reason |
|---------|--------|
| Admin panel / user management | Not needed for demo, manual DB setup is fine |
| OAuth social login | Email/password sufficient for v1 |
| Real-time chat between inspectors | High complexity, not core to inspection workflow |
| Video capture | Storage/bandwidth costs, photos sufficient |
| Multi-language support | English only for hackathon |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 2 | Complete |
| AUTH-02 | Phase 2 | Complete |
| AUTH-03 | Phase 2 | Complete |
| TMPL-01 | Phase 4 | Complete |
| TMPL-02 | Phase 4 | Complete |
| INSP-01 | Phase 4 | Complete |
| INSP-02 | Phase 4 | Complete |
| INSP-03 | Phase 4 | Complete |
| INSP-04 | Phase 4 | Complete |
| INSP-05 | Phase 4 | Complete |
| INSP-06 | Phase 4 | Complete |
| AI-01 | Phase 5 | Complete |
| AI-02 | Phase 5 | Complete |
| AI-03 | Phase 5 | Complete |
| AI-04 | Phase 5 | Complete |
| SYNC-01 | Phase 3 | Complete |
| SYNC-02 | Phase 3 | Complete |
| SYNC-03 | Phase 3 | Complete |
| SYNC-04 | Phase 3 | Complete |
| SYNC-05 | Phase 3 | Complete |
| DASH-01 | Phase 6 | Complete |
| DASH-02 | Phase 6 | Complete |
| DASH-03 | Phase 6 | Complete |
| DASH-04 | Phase 6 | Complete |

**Coverage:**
- v1 requirements: 24 total
- Mapped to phases: 24
- Unmapped: 0

---
*Requirements defined: 2026-03-06*
*Last updated: 2026-03-06 after roadmap revision*
