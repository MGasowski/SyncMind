# Phase 5: AI Copilot - Context

**Gathered:** 2026-03-07
**Status:** Ready for planning

<domain>
## Phase Boundary

AI actively assists inspectors by suggesting findings, flagging issues, and generating complete inspection reports via shared Mastra agent config. Covers per-item AI suggestions during checklist walkthrough and per-inspection report generation after completion. All AI features work with offline queue -- requests queue locally and process when connectivity returns.

</domain>

<decisions>
## Implementation Decisions

### Offline AI Strategy
- Background queue: AI requests queue while offline, process when connectivity returns
- Both per-item suggestions AND per-inspection reports (not one or the other)
- Queue state lives in a PowerSync table (ai_requests) -- entries sync to server, Edge Function picks them up, results sync back via PowerSync
- Badge notification on inspection card when AI results arrive after coming online
- Show "pending AI analysis" placeholder on checklist items when offline -- signals capability to judges

### AI Suggestion UX
- Bottom sheet overlay slides up when AI suggestion is available for current checklist item
- One-tap accept: inspector taps "Accept" to auto-fill status + severity + suggested notes, can still edit after
- AI auto-suggests after status is set on each item (no manual "Ask AI" button)
- AI analyzes photos attached to findings using vision model -- "I see water damage on ceiling tile" style analysis
- Per-item suggestions trigger automatically, queued if offline

### Report Generation Flow
- Auto-triggered on "Complete Inspection" action (queued if offline, generated when online)
- Dedicated report screen at /inspections/[id]/report
- Report content: executive summary paragraph + findings table with status/severity + prioritized action recommendations
- Report stored in reports table in PowerSync -- syncs to web dashboard for Phase 6 viewing
- Report generated server-side via Supabase Edge Function

### AI Model & Provider
- OpenAI gpt-4o-mini -- fast, cheap, vision-capable for photo analysis
- Full Mastra agent framework (@mastra/core) -- qualifies for Mastra bonus prize ($500 gift card)
- Agent runs server-side in Supabase Edge Function -- API keys stay server-side, secure
- Agent config already exists at packages/ai/src/agent.ts with system prompt

### Claude's Discretion
- Edge Function implementation details and error handling
- AI request/response schema for the ai_requests PowerSync table
- Bottom sheet animation and dismiss behavior
- Report formatting and markdown rendering approach
- Retry logic for failed AI requests
- How to batch multiple per-item requests efficiently

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `packages/ai/src/agent.ts`: Agent config with system prompt, model config (openai/gpt-4o-mini) -- needs @mastra/core install to create real Agent instance
- `packages/schema/src/powersync.ts`: PowerSync schema -- needs ai_requests and reports tables added
- `packages/schema/src/supabase.ts`: Drizzle schema -- needs matching server-side tables
- `apps/expo/src/app/(app)/inspections/[id]/checklist.tsx`: Checklist walkthrough -- integration point for AI suggestions bottom sheet
- `apps/expo/src/app/(app)/inspections/[id].tsx`: Inspection overview -- integration point for "Complete Inspection" triggering report generation

### Established Patterns
- PowerSync useQuery for reactive data (suggestions appear automatically when AI results sync back)
- Finding upsert pattern in checklist.tsx (AI accept can reuse this for auto-filling status/severity/notes)
- Photo storage: local FileSystem.documentDirectory/photos/ with Supabase Storage upload
- supabase client available at apps/expo/src/utils/supabase.ts for Edge Function invocation

### Integration Points
- Checklist screen: Add bottom sheet for AI suggestions, "pending" placeholder when offline
- Inspection overview: "Complete Inspection" button triggers report generation request
- New route: /inspections/[id]/report for dedicated report viewing
- PowerSync schema: Add ai_requests table (queue) and reports table (results)
- Supabase: Edge Function(s) for AI processing

</code_context>

<specifics>
## Specific Ideas

- Photo analysis via vision model is a key demo moment -- "AI sees water damage in ceiling photo"
- Badge notification on inspection card draws attention to AI results arriving after sync
- "Pending AI analysis" placeholder offline signals the feature exists even without connectivity
- One-tap accept makes the demo flow smooth: inspector marks item, AI suggests, tap accept, move to next
- Report with executive summary + findings table + recommendations looks professional for judges

</specifics>

<deferred>
## Deferred Ideas

None -- discussion stayed within phase scope

</deferred>

---

*Phase: 05-ai-copilot*
*Context gathered: 2026-03-07*
