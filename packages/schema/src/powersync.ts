/**
 * PowerSync client schema — mirrors the Supabase tables for offline sync.
 *
 * PowerSync stores all non-integer data as text on the client,
 * so every column is column.text except boolean-like fields (column.integer).
 *
 * Uses @powersync/common types when available; falls back to inline stubs.
 */

// ---------------------------------------------------------------------------
// Stub types — used when @powersync/common is not yet installed.
// These mirror the public API surface just enough for type-checking.
// ---------------------------------------------------------------------------
interface ColumnDef {
  text: { type: "text" };
  integer: { type: "integer" };
}

interface TableOptions {
  name: string;
  columns: ColumnSpec[];
}

interface ColumnSpec {
  name: string;
  type: ColumnDef["text"] | ColumnDef["integer"];
}

interface TableDef {
  name: string;
  columns: ColumnSpec[];
}

interface SchemaDef {
  tables: TableDef[];
}

const column = {
  text: { type: "text" as const },
  integer: { type: "integer" as const },
};

function Table(options: TableOptions): TableDef {
  return { name: options.name, columns: options.columns };
}

function Schema(options: { tables: TableDef[] }): SchemaDef {
  return { tables: options.tables };
}

// ---------------------------------------------------------------------------
// Table definitions
// ---------------------------------------------------------------------------

export const profilesTable = Table({
  name: "profiles",
  columns: [
    { name: "full_name", type: column.text },
    { name: "role", type: column.text },
    { name: "created_at", type: column.text },
    { name: "updated_at", type: column.text },
  ],
});

export const inspectionTemplatesTable = Table({
  name: "inspection_templates",
  columns: [
    { name: "name", type: column.text },
    { name: "description", type: column.text },
    { name: "category", type: column.text },
    { name: "checklist_items", type: column.text },
    { name: "created_at", type: column.text },
    { name: "updated_at", type: column.text },
  ],
});

export const inspectionsTable = Table({
  name: "inspections",
  columns: [
    { name: "template_id", type: column.text },
    { name: "inspector_id", type: column.text },
    { name: "property_address", type: column.text },
    { name: "property_type", type: column.text },
    { name: "status", type: column.text },
    { name: "started_at", type: column.text },
    { name: "completed_at", type: column.text },
    { name: "notes", type: column.text },
    { name: "created_at", type: column.text },
    { name: "updated_at", type: column.text },
  ],
});

export const findingsTable = Table({
  name: "findings",
  columns: [
    { name: "inspection_id", type: column.text },
    { name: "checklist_item_id", type: column.text },
    { name: "status", type: column.text },
    { name: "severity", type: column.text },
    { name: "notes", type: column.text },
    { name: "ai_suggestion", type: column.text },
    { name: "created_at", type: column.text },
    { name: "updated_at", type: column.text },
  ],
});

export const photosTable = Table({
  name: "photos",
  columns: [
    { name: "finding_id", type: column.text },
    { name: "storage_path", type: column.text },
    { name: "caption", type: column.text },
    { name: "created_at", type: column.text },
  ],
});

export const reportsTable = Table({
  name: "reports",
  columns: [
    { name: "inspection_id", type: column.text },
    { name: "content", type: column.text },
    { name: "ai_generated", type: column.integer },
    { name: "created_at", type: column.text },
  ],
});

// ---------------------------------------------------------------------------
// Assembled schema
// ---------------------------------------------------------------------------

export const powersyncSchema = Schema({
  tables: [
    profilesTable,
    inspectionTemplatesTable,
    inspectionsTable,
    findingsTable,
    photosTable,
    reportsTable,
  ],
});
