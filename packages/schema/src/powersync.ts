/**
 * PowerSync client schema -- mirrors the Supabase tables for offline sync.
 *
 * PowerSync stores all non-integer data as text on the client,
 * so every column is column.text except boolean-like fields (column.integer).
 */

import { column, Schema, Table } from "@powersync/common";

// ---------------------------------------------------------------------------
// Table definitions
// ---------------------------------------------------------------------------

export const profilesTable = new Table({
  full_name: column.text,
  role: column.text,
  created_at: column.text,
  updated_at: column.text,
});

export const inspectionTemplatesTable = new Table({
  name: column.text,
  description: column.text,
  category: column.text,
  checklist_items: column.text,
  created_at: column.text,
  updated_at: column.text,
});

export const inspectionsTable = new Table({
  template_id: column.text,
  inspector_id: column.text,
  property_address: column.text,
  property_type: column.text,
  status: column.text,
  started_at: column.text,
  completed_at: column.text,
  notes: column.text,
  created_at: column.text,
  updated_at: column.text,
});

export const findingsTable = new Table({
  inspection_id: column.text,
  checklist_item_id: column.text,
  status: column.text,
  severity: column.text,
  notes: column.text,
  ai_suggestion: column.text,
  created_at: column.text,
  updated_at: column.text,
});

export const photosTable = new Table({
  finding_id: column.text,
  storage_path: column.text,
  caption: column.text,
  created_at: column.text,
});

export const reportsTable = new Table({
  inspection_id: column.text,
  content: column.text,
  ai_generated: column.integer,
  created_at: column.text,
});

export const aiRequestsTable = new Table({
  inspection_id: column.text,
  finding_id: column.text,
  request_type: column.text,
  status: column.text,
  input_data: column.text,
  result: column.text,
  error: column.text,
  created_at: column.text,
  updated_at: column.text,
});

// ---------------------------------------------------------------------------
// Assembled schema
// ---------------------------------------------------------------------------

export const powersyncSchema = new Schema({
  profiles: profilesTable,
  inspection_templates: inspectionTemplatesTable,
  inspections: inspectionsTable,
  findings: findingsTable,
  photos: photosTable,
  reports: reportsTable,
  ai_requests: aiRequestsTable,
});
