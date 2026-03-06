// ── Inspection Templates ────────────────────────────────────────────────────

/** A single item within a checklist template. */
export interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  category: string;
}

/** Mirrors the `inspection_templates` table. */
export interface InspectionTemplate {
  id: string;
  name: string;
  description: string | null;
  category: string;
  checklistItems: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

// ── Inspections ─────────────────────────────────────────────────────────────

/** Status progression for an inspection. */
export type InspectionStatus = "in_progress" | "completed" | "submitted";

/** Mirrors the `inspections` table. */
export interface Inspection {
  id: string;
  templateId: string | null;
  inspectorId: string;
  propertyAddress: string;
  propertyType: string | null;
  status: InspectionStatus;
  startedAt: string | null;
  completedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Findings ────────────────────────────────────────────────────────────────

/** Outcome for a single checklist item. */
export type FindingStatus = "pass" | "fail" | "needs_attention" | "na";

/** How severe a finding is. */
export type Severity = "low" | "medium" | "high" | "critical";

/** Mirrors the `findings` table. */
export interface Finding {
  id: string;
  inspectionId: string;
  checklistItemId: string;
  status: FindingStatus;
  severity: Severity | null;
  notes: string | null;
  aiSuggestion: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Photos ──────────────────────────────────────────────────────────────────

/** Mirrors the `photos` table. */
export interface Photo {
  id: string;
  findingId: string;
  storagePath: string;
  caption: string | null;
  createdAt: string;
}

// ── Reports ─────────────────────────────────────────────────────────────────

/** Mirrors the `reports` table. */
export interface Report {
  id: string;
  inspectionId: string;
  content: string;
  aiGenerated: boolean;
  createdAt: string;
}
