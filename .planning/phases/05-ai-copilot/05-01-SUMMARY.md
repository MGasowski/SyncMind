---
phase: 05-ai-copilot
plan: 01
subsystem: ai
tags: [mastra, openai, gpt-4o-mini, supabase-edge-function, powersync, ai-sdk, vision]

requires:
  - phase: 04-inspection-workflow
    provides: inspections, findings, photos tables and schemas
provides:
  - ai_requests queue table in PowerSync and Drizzle schemas
  - Mastra Agent instance with gpt-4o-mini
  - Prompt builders for suggestion and report generation
  - Supabase Edge Function for processing AI requests with photo vision
affects: [05-ai-copilot]

tech-stack:
  added: ["@mastra/core@1.10.0", "@ai-sdk/openai"]
  patterns: [offline-queue-via-sync-table, edge-function-ai-processing, vision-api-for-photo-analysis]

key-files:
  created:
    - packages/schema/src/ai-requests.sql
    - supabase/functions/process-ai-request/index.ts
  modified:
    - packages/schema/src/powersync.ts
    - packages/schema/src/supabase.ts
    - packages/ai/src/agent.ts
    - packages/ai/src/index.ts
    - packages/ai/package.json

key-decisions:
  - "Used Mastra Agent with @ai-sdk/openai provider function instead of string model ID"
  - "Inlined prompt templates in Edge Function (Deno cannot import workspace packages)"
  - "Used detail: low for vision API to minimize token costs"

patterns-established:
  - "Offline AI queue: client inserts ai_requests, syncs to Supabase, Edge Function processes and writes results back"
  - "Photo vision: Edge Function queries photos table, builds Supabase Storage public URLs, sends as image_url content blocks"

requirements-completed: [AI-01, AI-02, AI-03, AI-04]

duration: 3min
completed: 2026-03-07
---

# Phase 5 Plan 01: AI Infrastructure Summary

**Mastra Agent with gpt-4o-mini, ai_requests offline queue table, and Supabase Edge Function with photo vision support**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-07T07:27:33Z
- **Completed:** 2026-03-07T07:30:54Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments
- ai_requests table defined in PowerSync schema, Drizzle schema, and SQL migration with RLS policies
- Mastra Agent instance created with gpt-4o-mini model and prompt builder functions
- Supabase Edge Function processes pending AI requests, queries photos, and sends image URLs to gpt-4o-mini vision API

## Task Commits

Each task was committed atomically:

1. **Task 1: Add ai_requests table to schemas and create SQL migration** - `1efae0b` (feat)
2. **Task 2: Install Mastra, create Agent instance, and build Edge Function** - `cee9997` (feat)

## Files Created/Modified
- `packages/schema/src/powersync.ts` - Added aiRequestsTable to PowerSync client schema
- `packages/schema/src/supabase.ts` - Added aiRequests Drizzle table with FKs, constraints, indexes
- `packages/schema/src/ai-requests.sql` - SQL migration with RLS policies and updated_at trigger
- `packages/ai/src/agent.ts` - Mastra Agent instance, prompt builders for suggestion and report
- `packages/ai/src/index.ts` - Re-exports all new agent exports
- `packages/ai/package.json` - Added @mastra/core and @ai-sdk/openai dependencies
- `supabase/functions/process-ai-request/index.ts` - Edge Function with photo vision support

## Decisions Made
- Used Mastra Agent with @ai-sdk/openai provider function (openai("gpt-4o-mini")) instead of string model ID for type safety
- Inlined prompt templates in Edge Function because Deno runtime cannot resolve workspace packages
- Used detail: "low" for vision API image_url content blocks to minimize token costs
- Added `id` field to Agent config (required by @mastra/core@1.10.0, not shown in plan)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Added required `id` field to Mastra Agent config**
- **Found during:** Task 2 (Agent instance creation)
- **Issue:** @mastra/core@1.10.0 requires `id` in AgentConfig, plan only specified `name`
- **Fix:** Added `id: "inspection-copilot"` to Agent constructor
- **Files modified:** packages/ai/src/agent.ts
- **Verification:** TypeScript compiles cleanly
- **Committed in:** cee9997 (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** Minor API requirement. No scope creep.

## Issues Encountered
None

## User Setup Required

External services require manual configuration:
- **OPENAI_API_KEY**: Required in Supabase Edge Function environment. Get from OpenAI Dashboard -> API Keys -> Create new secret key
- **Supabase SQL**: Run `packages/schema/src/ai-requests.sql` in Supabase SQL Editor to create the ai_requests table
- **PowerSync sync rules**: Add ai_requests table to PowerSync sync rules YAML

## Next Phase Readiness
- AI infrastructure ready for Plans 02 and 03 to invoke from mobile app
- ai_requests table acts as offline-safe queue synced via PowerSync
- Edge Function ready to deploy with `supabase functions deploy process-ai-request`

---
*Phase: 05-ai-copilot*
*Completed: 2026-03-07*
