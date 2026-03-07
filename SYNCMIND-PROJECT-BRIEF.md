# SyncMind — Agentic Field Operations Assistant

## Project Vision

An offline-capable AI copilot for field workers (inspections, maintenance, audits) that works without connectivity and syncs seamlessly when back online. Field workers get AI-guided workflows, automated report generation, and anomaly detection — all powered by PowerSync as the sync engine.

## Problem Statement

Field workers in industries like construction, utilities, oil & gas, and property management operate in environments with poor or no connectivity. Current tools either:
- Require constant internet (unusable in the field)
- Are purely offline with no sync (data silos, manual uploads)
- Lack AI assistance (workers rely on paper checklists and manual reporting)

SyncMind solves all three: local-first AI that works offline, syncs automatically, and makes field workers more effective.

## Target User

A building inspector conducting property inspections. They walk through a site, the app guides them through a checklist, they capture photos and notes, AI flags issues and generates reports — all offline. Back at the office, everything syncs to the backend for team review.

## Core Features

### MVP (Hackathon Scope — 2 weeks)

1. **AI-Guided Inspection Checklist**
   - Pre-built inspection templates (e.g., building safety, fire safety, electrical)
   - AI suggests items based on property type and history
   - Step-by-step guided workflow with progress tracking

2. **Offline Data Capture**
   - Text notes per checklist item
   - Photo capture with annotations (camera integration)
   - Severity ratings and status flags (pass/fail/needs-attention)
   - All stored in local SQLite via PowerSync

3. **AI Report Generation**
   - Auto-generates inspection summary from captured data
   - Highlights critical findings and recommendations
   - Uses Mastra agent workflow: collect → analyze → draft → review
   - Hybrid inference via Cactus: local model for quick classification, cloud for detailed summarization

4. **Real-Time Sync**
   - PowerSync Sync Streams for bidirectional sync
   - Offline queue: actions queued locally, reconciled on reconnect
   - Conflict resolution for concurrent edits
   - Sync status indicator in UI

5. **Team Dashboard**
   - View all inspections across team members
   - Real-time updates as field workers sync
   - Filter by status, assignee, date, severity
   - Export reports

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend Framework** | TanStack Start | SSR React framework (bonus prize) |
| **Client State** | TanStack DB | Client-side reactive data layer (bonus prize) |
| **AI Components** | TanStack AI | AI streaming/rendering (bonus prize) |
| **Sync Engine** | PowerSync (Sync Streams) | Offline-first sync (REQUIRED) |
| **Local Database** | SQLite (via PowerSync) | Client-side structured data |
| **Backend Database** | Supabase (PostgreSQL) | Primary backend DB (bonus prize: $1K credits) |
| **AI Orchestration** | Mastra | Agent workflows, tool use (bonus prize: $500 gift card) |
| **Hybrid Inference** | Cactus | On-device + cloud model routing (bonus prize: 1mo inference) |
| **Auth** | Supabase Auth | User authentication |
| **Storage** | Supabase Storage | Photo/file storage |
| **Hosting** | Vercel | Deploy TanStack Start app |

## Bonus Prize Categories Targeted

| Category | How We Qualify | Prize |
|----------|---------------|-------|
| Core (1st/2nd/3rd) | AI-powered app with PowerSync | $3,000 / $1,000 / $500 |
| Best Local-First | Fully offline-capable, local SQLite, sync on reconnect | $500 cash |
| Best Using TanStack | TanStack Start + DB + AI as primary framework | Office hour + swag |
| Best Using Supabase | Supabase as backend DB + auth + storage | $1,000 credits |
| Best Using Mastra | Mastra for AI agent orchestration workflows | $500 gift card |
| Best Using Cactus | Cactus hybrid inference for on-device + cloud | 1mo inference |

**Total potential: $5,500+ cash/credits + extras**

## Data Model (Draft)

```sql
-- Users / team members
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'inspector',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Inspection templates
CREATE TABLE templates (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  checklist_schema JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Inspections (core entity)
CREATE TABLE inspections (
  id UUID PRIMARY KEY,
  template_id UUID REFERENCES templates(id),
  assigned_to UUID REFERENCES users(id),
  property_name TEXT NOT NULL,
  property_address TEXT,
  status TEXT DEFAULT 'draft', -- draft, in_progress, completed, reviewed
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  synced_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Individual checklist items within an inspection
CREATE TABLE inspection_items (
  id UUID PRIMARY KEY,
  inspection_id UUID REFERENCES inspections(id),
  item_key TEXT NOT NULL,
  label TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, pass, fail, needs_attention, na
  severity TEXT, -- low, medium, high, critical
  notes TEXT,
  ai_suggestion TEXT,
  sort_order INTEGER,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Photos attached to inspection items
CREATE TABLE inspection_photos (
  id UUID PRIMARY KEY,
  inspection_item_id UUID REFERENCES inspection_items(id),
  inspection_id UUID REFERENCES inspections(id),
  storage_path TEXT NOT NULL,
  caption TEXT,
  ai_analysis TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- AI-generated reports
CREATE TABLE reports (
  id UUID PRIMARY KEY,
  inspection_id UUID REFERENCES inspections(id),
  summary TEXT,
  findings JSONB,
  recommendations JSONB,
  generated_by TEXT, -- 'mastra-agent', 'cactus-local', 'cactus-cloud'
  status TEXT DEFAULT 'draft', -- draft, final
  created_at TIMESTAMP DEFAULT NOW()
);

-- Agent activity log (for AI observability)
CREATE TABLE agent_logs (
  id UUID PRIMARY KEY,
  inspection_id UUID REFERENCES inspections(id),
  agent_name TEXT,
  action TEXT,
  input_summary TEXT,
  output_summary TEXT,
  model_used TEXT, -- 'local', 'cloud', model name
  latency_ms INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## PowerSync Sync Streams Configuration (Draft)

```yaml
# Sync rules for PowerSync
sync_streams:
  # Inspectors see their own inspections + team shared templates
  inspector_stream:
    tables:
      - templates:
          filter: "true"  # All templates available to all users
      - inspections:
          filter: "assigned_to = token_parameters.user_id"
      - inspection_items:
          filter: "inspection_id IN (SELECT id FROM inspections WHERE assigned_to = token_parameters.user_id)"
      - inspection_photos:
          filter: "inspection_id IN (SELECT id FROM inspections WHERE assigned_to = token_parameters.user_id)"
      - reports:
          filter: "inspection_id IN (SELECT id FROM inspections WHERE assigned_to = token_parameters.user_id)"

  # Managers see all inspections
  manager_stream:
    tables:
      - templates:
          filter: "true"
      - inspections:
          filter: "true"
      - inspection_items:
          filter: "true"
      - inspection_photos:
          filter: "true"
      - reports:
          filter: "true"
      - agent_logs:
          filter: "true"
```

## Mastra Agent Workflow

```
[Field Data Capture]
       |
       v
[Cactus Local Model] --> Quick classification (pass/fail/flag)
       |
       v
[Mastra Orchestrator]
       |
       ├── Tool: analyze_checklist_items()
       ├── Tool: assess_severity()
       ├── Tool: generate_recommendations()
       └── Tool: draft_report()
              |
              v
       [Cactus Cloud Model] --> Detailed summarization & report
              |
              v
       [Save report to SQLite → PowerSync syncs to Supabase]
```

## Screens (4 total)

1. **Home / Inspections List** — Shows assigned inspections, sync status, quick-start new inspection
2. **Inspection Workflow** — Step-by-step checklist with photo capture, notes, AI suggestions per item
3. **Report View** — AI-generated report with findings, severity heatmap, export option
4. **Team Dashboard** — All inspections across team, real-time sync updates, filters

## Demo Video Script Outline

1. **Hook (15s):** "Field inspectors work where internet doesn't. SyncMind brings AI to them."
2. **Offline demo (45s):** Start inspection in airplane mode, walk through checklist, capture photos, show AI classification running locally via Cactus
3. **Sync demo (30s):** Turn connectivity back on, show PowerSync syncing everything in real-time, data appearing in team dashboard
4. **AI report (30s):** Show Mastra agent generating full inspection report, recommendations
5. **Architecture (20s):** Quick tech stack overview highlighting PowerSync Sync Streams, all partner integrations
6. **Close (10s):** "Built with PowerSync, Supabase, Mastra, TanStack, and Cactus."

## Milestones (GSD Phases)

### Phase 1: Foundation (Days 1-3)
- Project scaffolding with TanStack Start
- Supabase project setup (DB, auth, storage)
- PowerSync integration with Sync Streams
- Data model migration
- Basic auth flow

### Phase 2: Core Inspection Flow (Days 4-7)
- Inspection list view
- Template-driven checklist UI
- Offline data capture (notes, status, severity)
- Photo capture integration
- Local SQLite read/write via PowerSync

### Phase 3: AI Integration (Days 8-11)
- Mastra agent setup with tools
- Cactus hybrid inference integration
- AI-guided suggestions per checklist item
- Auto report generation workflow
- Agent activity logging

### Phase 4: Team Dashboard & Polish (Days 12-13)
- Team dashboard with real-time sync updates
- Sync status indicators
- Conflict resolution UI
- TanStack DB for reactive client state

### Phase 5: Demo & Submission (Day 14)
- Demo video recording
- README with architecture diagram
- Submission form completion
- Final testing across offline/online scenarios

## Key Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| Cactus SDK complexity | Start integration early, have fallback to cloud-only inference |
| TanStack Start maturity | Use stable APIs only, fallback to Vite + React if needed |
| Photo sync bandwidth | Store photos in Supabase Storage separately, sync metadata only via PowerSync |
| 2-week timeline | Keep scope tight: 1 inspection type, 4 screens, no admin features |
| PowerSync Sync Streams learning curve | Follow official setup guide early, ask in Discord #ai-hackathon |

## Free Credits to Claim

- [ ] Supabase: $25 free credits (available for all participants)
- [ ] Neon: $100 free credits (available for all participants — consider as secondary DB option)
- [ ] Cactus: Check for hackathon-specific access

## Resources

- [PowerSync Setup Guide](https://docs.powersync.com/intro/setup-guide)
- [Sync Streams Overview](https://docs.powersync.com/sync/streams/overview)
- [Supabase + PowerSync Guide](https://docs.powersync.com/integrations/supabase/guide)
- [PowerSync AI Coding Guide](https://docs.powersync.com/tools/ai-tools)
- [Mastra Getting Started](https://mastra.ai/docs)
- [Cactus Quickstart](https://www.cactuscompute.com/docs/v1.7/quickstart)
- [TanStack Start Docs](https://tanstack.com/start/latest)
- [Hackathon Discord Channel](https://discord.com/channels/1138230179878154300/1479216133075767322)
