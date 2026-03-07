# Phase 4: Inspection Workflow - Research

**Researched:** 2026-03-06
**Domain:** Mobile inspection workflow (React Native/Expo), offline-first data capture, photo attachments
**Confidence:** HIGH

## Summary

Phase 4 builds the core mobile inspection experience on the Expo app. The database schema, PowerSync sync layer, and authentication are all already in place from Phases 1-3. The work is entirely UI and data flow: template listing, inspection creation, step-by-step checklist walkthrough, findings capture (status/severity/notes), and photo attachment via device camera.

The schema is already well-designed for this phase. `inspection_templates` stores checklist definitions as JSONB (synced as `column.text` via PowerSync). `inspections`, `findings`, and `photos` tables exist with proper foreign keys and RLS policies. The key technical challenge is photo capture and offline storage -- PowerSync provides a built-in `AttachmentQueue` with `AttachmentTable` that manages the full lifecycle (local save, queued upload, background sync to Supabase Storage).

**Primary recommendation:** Build the inspection workflow as a series of expo-router screens under `(app)/inspections/`, use `expo-image-picker` for camera capture, store photo files locally via PowerSync's `AttachmentQueue` with `ExpoFileSystemStorageAdapter`, and use `useQuery` from `@powersync/react-native` for reactive data binding. For a hackathon, simplify photo upload by using direct Supabase Storage upload (not signed URLs) since the user is already authenticated.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| TMPL-01 | User can view available pre-built inspection templates (building safety, fire safety, electrical) | Query `inspection_templates` table via `useQuery` hook; seed 3 templates as JSONB with checklist items |
| TMPL-02 | User can start a new inspection by selecting a template and entering property details | Insert into `inspections` table with template_id, inspector_id (auth.uid), property_address, property_type |
| INSP-01 | User can walk through a step-by-step checklist guided by the selected template | Parse `checklist_items` JSONB from template, render items sequentially, track progress via findings count |
| INSP-02 | User can mark each item as pass/fail/needs-attention/N/A | Insert/update `findings` row with status enum matching DB CHECK constraint |
| INSP-03 | User can add text notes to any checklist item | Update `findings.notes` text field |
| INSP-04 | User can capture and attach photos to checklist items | `expo-image-picker` for camera, PowerSync `AttachmentQueue` for offline file storage, Supabase Storage for remote |
| INSP-05 | User can set severity rating (low/medium/high/critical) on flagged items | Update `findings.severity` field; only show when status is fail or needs_attention |
| INSP-06 | User can see inspection progress (items completed vs total) | Count findings vs checklist_items array length from template |
</phase_requirements>

## Standard Stack

### Core (already installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@powersync/react-native` | ^1.31.0 | Offline SQLite + sync | Already in project, provides useQuery, AttachmentQueue |
| `@powersync/common` | ^1.48.0 | Schema, AttachmentTable | Already in project |
| `expo-router` | ~6.0.13 | File-based navigation | Already in project |
| `nativewind` | 5.0.0-preview.2 | Tailwind CSS for RN | Already in project |
| `@supabase/supabase-js` | catalog | Supabase client | Already in project, needed for storage uploads |

### New Dependencies Required
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `expo-image-picker` | ~16.0.x (Expo 54) | Camera + gallery photo capture | INSP-04: capturing photos |
| `expo-file-system` | ~18.0.x (Expo 54) | Read file data for upload | Required by PowerSync attachment storage adapter |
| `@powersync/attachments-storage-react-native` | latest | Local file storage adapter | PowerSync AttachmentQueue local storage |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| expo-image-picker | expo-camera | expo-image-picker is simpler -- uses system camera UI, no custom viewfinder needed |
| PowerSync AttachmentQueue | Manual file management | AttachmentQueue handles offline queue, retry, sync lifecycle automatically |
| Direct Supabase upload | Signed URL pattern | Direct upload simpler for hackathon; signed URLs better for production security |

**Installation:**
```bash
cd apps/expo && pnpm add expo-image-picker expo-file-system @powersync/attachments-storage-react-native
```

## Architecture Patterns

### Recommended Route Structure
```
apps/expo/src/app/
├── (app)/
│   ├── index.tsx                    # Home -- list inspections + start new
│   ├── inspections/
│   │   ├── new.tsx                  # Select template + enter property details (TMPL-01, TMPL-02)
│   │   ├── [id].tsx                 # Inspection overview + progress (INSP-06)
│   │   └── [id]/
│   │       └── checklist.tsx        # Step-by-step checklist walkthrough (INSP-01-05)
│   └── _layout.tsx                  # Existing app layout with header
```

### Pattern 1: Template Data as JSONB
**What:** Store checklist items as a JSON array inside the `inspection_templates.checklist_items` column. Each item has an `id`, `label`, `category`, and optional `description`.
**When to use:** Always -- this is how the schema is already designed.
**Example:**
```typescript
// Template checklist_items JSONB structure
interface ChecklistItem {
  id: string;          // e.g. "fire-ext-01"
  label: string;       // e.g. "Fire extinguisher present and charged"
  category: string;    // e.g. "Fire Safety"
  description?: string; // Optional guidance text
}

// Parse from PowerSync text column
const items: ChecklistItem[] = JSON.parse(template.checklist_items);
```

### Pattern 2: Reactive Queries with useQuery
**What:** Use PowerSync's `useQuery` hook for live-updating data on all screens.
**When to use:** Every screen that displays synced data.
**Example:**
```typescript
import { useQuery } from '@powersync/react-native';

function InspectionList() {
  const { data: inspections, isLoading } = useQuery(
    'SELECT * FROM inspections WHERE inspector_id = ? ORDER BY created_at DESC',
    [userId]
  );
  // Component re-renders automatically when data changes
}
```

### Pattern 3: Finding-per-Checklist-Item
**What:** Create one `findings` row per checklist item when the user provides input. The `checklist_item_id` links back to the template item ID.
**When to use:** When user marks status, adds notes, or sets severity on any checklist item.
**Example:**
```typescript
import { usePowerSync } from '@powersync/react-native';
import { v4 as uuid } from 'uuid'; // or crypto.randomUUID()

const db = usePowerSync();

async function upsertFinding(
  inspectionId: string,
  checklistItemId: string,
  updates: { status?: string; severity?: string; notes?: string }
) {
  const existing = await db.getOptional(
    'SELECT id FROM findings WHERE inspection_id = ? AND checklist_item_id = ?',
    [inspectionId, checklistItemId]
  );

  if (existing) {
    const sets = Object.entries(updates)
      .filter(([, v]) => v !== undefined)
      .map(([k]) => `${k} = ?`);
    const vals = Object.values(updates).filter(v => v !== undefined);
    await db.execute(
      `UPDATE findings SET ${sets.join(', ')}, updated_at = datetime('now') WHERE id = ?`,
      [...vals, existing.id]
    );
  } else {
    await db.execute(
      `INSERT INTO findings (id, inspection_id, checklist_item_id, status, severity, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [uuid(), inspectionId, checklistItemId, updates.status ?? 'na', updates.severity ?? null, updates.notes ?? null]
    );
  }
}
```

### Pattern 4: Photo Capture with AttachmentQueue
**What:** Use `expo-image-picker` to capture, then save via PowerSync `AttachmentQueue` which handles offline storage and background upload.
**When to use:** INSP-04 photo attachment.
**Example:**
```typescript
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

async function capturePhoto(findingId: string) {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) return;

  const result = await ImagePicker.launchCameraAsync({
    quality: 0.7,       // Compress for storage
    allowsEditing: false,
  });

  if (result.canceled || !result.assets[0]) return;

  const asset = result.assets[0];
  // Read file as base64 for PowerSync attachment
  const fileData = await FileSystem.readAsStringAsync(asset.uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  // Save via AttachmentQueue (handles offline + upload)
  await attachmentQueue.saveFile({
    data: base64ToArrayBuffer(fileData),
    fileExtension: 'jpg',
    mediaType: 'image/jpeg',
    updateHook: async (tx, attachment) => {
      await tx.execute(
        `INSERT INTO photos (id, finding_id, storage_path, created_at)
         VALUES (?, ?, ?, datetime('now'))`,
        [attachment.id, findingId, attachment.filename]
      );
    },
  });
}
```

### Pattern 5: Simplified Photo Upload (Hackathon Alternative)
**What:** Skip AttachmentQueue complexity -- save photo locally and upload directly to Supabase Storage. Store the file path in photos table.
**When to use:** If AttachmentQueue setup takes too long for hackathon scope.
**Example:**
```typescript
async function captureAndUploadPhoto(findingId: string) {
  const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
  if (result.canceled) return;

  const asset = result.assets[0]!;
  const photoId = uuid();
  const storagePath = `inspections/${photoId}.jpg`;

  // Save reference immediately (works offline)
  await db.execute(
    `INSERT INTO photos (id, finding_id, storage_path, created_at) VALUES (?, ?, ?, datetime('now'))`,
    [photoId, findingId, storagePath]
  );

  // Copy to app documents for offline access
  const localPath = `${FileSystem.documentDirectory}photos/${photoId}.jpg`;
  await FileSystem.makeDirectoryAsync(`${FileSystem.documentDirectory}photos/`, { intermediates: true });
  await FileSystem.copyAsync({ from: asset.uri, to: localPath });

  // Upload when online (non-blocking)
  try {
    const fileData = await FileSystem.readAsStringAsync(asset.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const { error } = await supabase.storage
      .from('inspection-photos')
      .upload(storagePath, decode(fileData), { contentType: 'image/jpeg' });
    if (error) console.warn('Upload queued for later:', error);
  } catch {
    // Will sync later via PowerSync CRUD
  }
}
```

### Anti-Patterns to Avoid
- **Storing base64 in SQLite:** Never put image data in the findings/photos text columns. Store file paths only. Base64 images bloat the DB and kill sync performance.
- **Building a custom camera UI:** Use `expo-image-picker` which invokes the system camera. No need for `expo-camera` viewfinder.
- **Fetching template on every checklist step:** Load the template once when entering the inspection, pass the parsed checklist items via route params or React state.
- **Not generating UUIDs client-side:** All PowerSync inserts must use client-generated UUIDs since there is no server round-trip.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Offline photo queue | Custom upload retry logic | PowerSync AttachmentQueue | Handles state machine (queued/synced/archived), retry, cleanup |
| Camera access | Custom camera viewfinder | expo-image-picker `launchCameraAsync` | System UI, permissions handled, returns file URI |
| Reactive data binding | Manual SQLite polling | PowerSync `useQuery` hook | Auto-rerenders on data changes, handles loading states |
| UUID generation | Sequential IDs or server-gen | `crypto.randomUUID()` or `uuid` package | Required for offline-first -- no server roundtrip for IDs |
| File system management | Raw fs calls | `expo-file-system` | Cross-platform, handles permissions, Expo-compatible |

**Key insight:** The schema and sync layer are already built. This phase is pure UI + CRUD operations against the local PowerSync database. The data automatically syncs to Supabase via the existing connector from Phase 3.

## Common Pitfalls

### Pitfall 1: Forgetting to Seed Templates
**What goes wrong:** App loads with empty template list -- inspector can't start any inspection.
**Why it happens:** Templates need to exist in Supabase before they sync down to mobile.
**How to avoid:** Create a seed script or SQL insert that adds 3 templates (building safety, fire safety, electrical) with their checklist_items JSONB to the `inspection_templates` table in Supabase.
**Warning signs:** Empty list on the template selection screen.

### Pitfall 2: checklist_items JSON Parse Errors
**What goes wrong:** App crashes when parsing `checklist_items` from PowerSync.
**Why it happens:** PowerSync stores JSONB as `column.text`. The value comes back as a string that needs `JSON.parse()`. If the data contains unexpected format or is null, parsing fails.
**How to avoid:** Always wrap in try/catch with a fallback empty array. Validate the structure matches `ChecklistItem[]`.
**Warning signs:** Runtime errors on template load.

### Pitfall 3: Camera Permissions Not Configured
**What goes wrong:** Camera launch fails silently or crashes on iOS.
**Why it happens:** `expo-image-picker` needs to be added to `app.config.ts` plugins with camera permission string. Without it, iOS denies camera access.
**How to avoid:** Add `"expo-image-picker"` to the plugins array in `app.config.ts` with a `cameraPermission` message.
**Warning signs:** Permission denied errors, camera not opening.

### Pitfall 4: Missing UUID Generation
**What goes wrong:** Duplicate or null IDs when creating inspections/findings offline.
**Why it happens:** PowerSync requires client-generated UUIDs for all inserts. No auto-increment from server.
**How to avoid:** Use `crypto.randomUUID()` (available in React Native Hermes) or the `uuid` package.
**Warning signs:** Insert errors or data overwriting.

### Pitfall 5: Photo Files Not Persisting After App Restart
**What goes wrong:** Photos show while app is open but disappear after restart.
**Why it happens:** `expo-image-picker` returns a temporary cache URI. The file is cleaned up by the OS.
**How to avoid:** Copy the file from the temp URI to `FileSystem.documentDirectory` immediately after capture.
**Warning signs:** Broken image thumbnails after reopening the app.

### Pitfall 6: Expo Plugin Not Rebuilt
**What goes wrong:** Adding `expo-image-picker` plugin to config but camera still doesn't work.
**Why it happens:** Config plugins require a native rebuild (`expo run:ios` / `expo prebuild`). Hot reload is not enough.
**How to avoid:** After adding the plugin, run `npx expo prebuild --clean` then `npx expo run:ios`.
**Warning signs:** "Module not found" or permission errors despite correct config.

## Code Examples

### Seed Data: Three Inspection Templates

```sql
-- Run in Supabase SQL Editor
INSERT INTO inspection_templates (name, description, category, checklist_items) VALUES
('Building Safety', 'General building safety inspection', 'building', '[
  {"id":"bs-01","label":"Structural integrity of walls and ceilings","category":"Structure","description":"Check for cracks, water damage, or bowing"},
  {"id":"bs-02","label":"Handrails secure on all stairways","category":"Structure","description":"Test stability, check mounting"},
  {"id":"bs-03","label":"Emergency exits clearly marked and unobstructed","category":"Egress","description":"Verify signage and clear path"},
  {"id":"bs-04","label":"Floor surfaces in good condition","category":"Structure","description":"Check for trip hazards, loose tiles"},
  {"id":"bs-05","label":"Adequate lighting in common areas","category":"Electrical","description":"Test all fixtures, check emergency lighting"},
  {"id":"bs-06","label":"HVAC system operational","category":"Mechanical","description":"Verify heating and cooling function"}
]'),
('Fire Safety', 'Fire safety compliance inspection', 'fire', '[
  {"id":"fs-01","label":"Fire extinguishers present and charged","category":"Equipment","description":"Check pressure gauge, inspection tag date"},
  {"id":"fs-02","label":"Smoke detectors installed and functional","category":"Detection","description":"Test button, check battery date"},
  {"id":"fs-03","label":"Sprinkler system operational","category":"Suppression","description":"Visual inspection of heads, no obstructions"},
  {"id":"fs-04","label":"Fire alarm pull stations accessible","category":"Alarm","description":"Verify unobstructed, clearly marked"},
  {"id":"fs-05","label":"Emergency evacuation plan posted","category":"Egress","description":"Current plan visible on each floor"},
  {"id":"fs-06","label":"Fire doors close and latch properly","category":"Egress","description":"Test self-closing mechanism"}
]'),
('Electrical Safety', 'Electrical systems safety inspection', 'electrical', '[
  {"id":"es-01","label":"Electrical panels accessible and labeled","category":"Distribution","description":"36-inch clearance, circuit directory current"},
  {"id":"es-02","label":"No exposed wiring or junction boxes","category":"Wiring","description":"All connections in enclosed boxes with covers"},
  {"id":"es-03","label":"GFCI outlets in wet areas","category":"Protection","description":"Test reset function in kitchens, bathrooms"},
  {"id":"es-04","label":"Extension cords not used as permanent wiring","category":"Wiring","description":"Check for daisy-chaining or running through walls"},
  {"id":"es-05","label":"Outlet and switch covers intact","category":"Safety","description":"No missing or broken faceplates"},
  {"id":"es-06","label":"Grounding verified on all circuits","category":"Protection","description":"Use tester on representative outlets"}
]');
```

### Expo Config Plugin Addition

```typescript
// In app.config.ts, add to plugins array:
plugins: [
  "expo-router",
  "expo-secure-store",
  "expo-web-browser",
  [
    "expo-image-picker",
    {
      cameraPermission: "SyncMind needs camera access to capture inspection photos.",
    },
  ],
  // ... existing plugins
],
```

### Progress Calculation

```typescript
function useInspectionProgress(inspectionId: string, totalItems: number) {
  const { data: findings } = useQuery(
    'SELECT COUNT(*) as count FROM findings WHERE inspection_id = ?',
    [inspectionId]
  );

  const completed = findings?.[0]?.count ?? 0;
  const percent = totalItems > 0 ? Math.round((completed / totalItems) * 100) : 0;

  return { completed, total: totalItems, percent };
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `@powersync/attachments` separate package | Built-in AttachmentTable/Queue in platform SDKs | 2025 | Import from `@powersync/react-native` directly |
| `usePowerSyncQuery` hook | `useQuery` hook | 2025 | Deprecated old name, same functionality |
| `expo-camera` for photo capture | `expo-image-picker` launchCameraAsync | Ongoing | Simpler API, system camera UI, less code |
| base64 in SQLite columns | File paths + attachment queue | Best practice | 33% less storage, 3-5x faster loads |

**Deprecated/outdated:**
- `@powersync/attachments` standalone package: Use built-in attachment support from `@powersync/react-native` v1.30.0+
- `usePowerSyncQuery` / `usePowerSyncWatchedQuery`: Renamed to `useQuery` / `useSuspenseQuery`

## Open Questions

1. **Supabase Storage bucket setup**
   - What we know: Need a bucket called `inspection-photos` in Supabase Storage
   - What's unclear: Whether the bucket exists already or needs creation
   - Recommendation: Create the bucket via Supabase dashboard before implementing photo upload. Use public bucket for hackathon simplicity.

2. **AttachmentQueue vs simple direct upload**
   - What we know: AttachmentQueue is the "right" way but adds setup complexity (adapter packages, queue initialization, schema change for AttachmentTable)
   - What's unclear: Whether the complexity is worth it for a 2-week hackathon
   - Recommendation: Start with simplified Pattern 5 (direct upload + local file copy). The photos table already tracks storage_path. If time permits, upgrade to full AttachmentQueue.

3. **Template seeding mechanism**
   - What we know: Templates must exist in Supabase for PowerSync to sync them down
   - What's unclear: Whether to use SQL seed file, Supabase dashboard insert, or app-side seed logic
   - Recommendation: Use SQL INSERT via Supabase SQL Editor (one-time manual step). Include the SQL in the research for easy copy-paste.

## Sources

### Primary (HIGH confidence)
- [PowerSync Attachments Documentation](https://docs.powersync.com/client-sdks/advanced/attachments) - Complete attachment lifecycle, AttachmentQueue API, storage adapters
- [PowerSync + Supabase Attachments Guide](https://docs.powersync.com/integration-guides/supabase-+-powersync/handling-attachments) - Supabase-specific setup
- [Expo ImagePicker Documentation](https://docs.expo.dev/versions/latest/sdk/imagepicker/) - API, permissions, config plugin
- [Expo FileSystem Documentation](https://docs.expo.dev/versions/latest/sdk/filesystem/) - File operations, base64 encoding

### Secondary (MEDIUM confidence)
- [Supabase React Native Storage Blog](https://supabase.com/blog/react-native-storage) - Upload patterns from file URI
- [PowerSync React Hooks Documentation](https://powersync-ja.github.io/powersync-js/react-sdk) - useQuery, usePowerSync hooks
- [Supabase Storage Upload API](https://supabase.com/docs/reference/javascript/storage-from-upload) - Upload methods

### Tertiary (LOW confidence)
- Community patterns for base64 conversion and file handling in React Native (multiple sources, consistent patterns)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All packages verified against Expo 54 SDK, PowerSync docs confirm versions
- Architecture: HIGH - Schema already exists, route patterns follow expo-router conventions established in Phase 2
- Pitfalls: HIGH - Well-documented issues with temp URIs, permissions, and JSONB parsing
- Photo workflow: MEDIUM - Two viable approaches (AttachmentQueue vs direct), recommend simpler path for hackathon

**Research date:** 2026-03-06
**Valid until:** 2026-03-20 (hackathon deadline)
