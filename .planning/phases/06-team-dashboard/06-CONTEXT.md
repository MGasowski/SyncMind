# Phase 6: Team Dashboard - Context

**Gathered:** 2026-03-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Web dashboard where office staff and managers view, filter, and review all team inspections updating in real-time. Built on the existing TanStack Start web app with PowerSync reactive queries. No new data creation -- this is a read-only view of data captured on mobile.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
- Inspection list layout (table vs cards), information density, and responsive behavior
- Filter UI approach (top bar, sidebar, chips) for status/assignee/date filtering
- Report viewing approach (modal, dedicated route, or inline expansion)
- Real-time update indicators (row highlights, toasts, or subtle refresh)
- Navigation structure (tabs, sidebar nav, or single-page with sections)
- Empty states and loading skeletons
- Color scheme and visual consistency with mobile app's teal accent

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SyncStatusBadge` (apps/tanstack-start/src/components/SyncStatusBadge.tsx): Already shows sync status, reuse in dashboard header
- `_authed.tsx` layout: Auth guard + PowerSync provider already wired, new routes just nest inside `/_authed/`
- `supabase.ts` utility: Auth client ready for user info display
- `powersync.ts` utility: PowerSync client ready for reactive queries
- `@powersync/react` hooks: `useQuery`, `useStatus` available for reactive data

### Established Patterns
- TanStack Router file-based routing under `src/routes/_authed/`
- Tailwind CSS for all styling (no component library)
- PowerSync `useQuery` for reactive data -- inspections will auto-update as field workers sync
- Auth guard via `beforeLoad` in `_authed.tsx` layout route

### Integration Points
- New routes under `src/routes/_authed/` for inspection list, detail, and report views
- PowerSync schema already includes inspections, findings, ai_requests tables -- query directly
- Reports stored in ai_requests table with type "report" and result JSON
- Current `/_authed/index.tsx` is a placeholder -- replace with real dashboard

</code_context>

<specifics>
## Specific Ideas

- PowerSync reactive queries mean the dashboard updates automatically as mobile data syncs -- key demo moment
- Report viewing should show the same executive summary + findings + recommendations as mobile
- This is the final phase before hackathon submission -- prioritize demo-readiness over feature completeness
- Judges will see this as the "office staff" perspective complementing the "field inspector" mobile app

</specifics>

<deferred>
## Deferred Ideas

None -- discussion stayed within phase scope

</deferred>

---

*Phase: 06-team-dashboard*
*Context gathered: 2026-03-07*
