import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/** Shorthand for TIMESTAMPTZ columns stored as ISO strings. */
const timestamptz = (name: string) =>
  timestamp(name, { withTimezone: true, mode: "string" });

// ── Profiles ────────────────────────────────────────────────────────────────
export const profiles = pgTable("profiles", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  fullName: text("full_name"),
  role: text("role").default("inspector").notNull(),
  createdAt: timestamptz("created_at")
    .default(sql`now()`)
    .notNull(),
  updatedAt: timestamptz("updated_at")
    .default(sql`now()`)
    .notNull(),
});

// ── Inspection Templates ────────────────────────────────────────────────────
export const inspectionTemplates = pgTable("inspection_templates", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  checklistItems: jsonb("checklist_items").notNull(),
  createdAt: timestamptz("created_at")
    .default(sql`now()`)
    .notNull(),
  updatedAt: timestamptz("updated_at")
    .default(sql`now()`)
    .notNull(),
});

// ── Inspections ─────────────────────────────────────────────────────────────
export const inspections = pgTable(
  "inspections",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    templateId: uuid("template_id").references(() => inspectionTemplates.id, {
      onDelete: "set null",
    }),
    inspectorId: uuid("inspector_id")
      .references(() => profiles.id, { onDelete: "cascade" })
      .notNull(),
    propertyAddress: text("property_address").notNull(),
    propertyType: text("property_type"),
    status: text("status").default("in_progress").notNull(),
    startedAt: timestamptz("started_at").default(sql`now()`),
    completedAt: timestamptz("completed_at"),
    notes: text("notes"),
    createdAt: timestamptz("created_at")
      .default(sql`now()`)
      .notNull(),
    updatedAt: timestamptz("updated_at")
      .default(sql`now()`)
      .notNull(),
  },
  (table) => [
    index("inspections_inspector_id_idx").on(table.inspectorId),
    index("inspections_template_id_idx").on(table.templateId),
    check(
      "inspections_status_check",
      sql`${table.status} IN ('in_progress', 'completed', 'submitted')`,
    ),
  ],
);

// ── Findings ────────────────────────────────────────────────────────────────
export const findings = pgTable(
  "findings",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    inspectionId: uuid("inspection_id")
      .references(() => inspections.id, { onDelete: "cascade" })
      .notNull(),
    checklistItemId: text("checklist_item_id").notNull(),
    status: text("status").notNull(),
    severity: text("severity"),
    notes: text("notes"),
    aiSuggestion: text("ai_suggestion"),
    createdAt: timestamptz("created_at")
      .default(sql`now()`)
      .notNull(),
    updatedAt: timestamptz("updated_at")
      .default(sql`now()`)
      .notNull(),
  },
  (table) => [
    index("findings_inspection_id_idx").on(table.inspectionId),
    check(
      "findings_status_check",
      sql`${table.status} IN ('pass', 'fail', 'needs_attention', 'na')`,
    ),
    check(
      "findings_severity_check",
      sql`${table.severity} IS NULL OR ${table.severity} IN ('low', 'medium', 'high', 'critical')`,
    ),
  ],
);

// ── Photos ──────────────────────────────────────────────────────────────────
export const photos = pgTable(
  "photos",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    findingId: uuid("finding_id")
      .references(() => findings.id, { onDelete: "cascade" })
      .notNull(),
    storagePath: text("storage_path").notNull(),
    caption: text("caption"),
    createdAt: timestamptz("created_at")
      .default(sql`now()`)
      .notNull(),
  },
  (table) => [index("photos_finding_id_idx").on(table.findingId)],
);

// ── AI Requests ─────────────────────────────────────────────────────────────
export const aiRequests = pgTable(
  "ai_requests",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    inspectionId: uuid("inspection_id")
      .references(() => inspections.id, { onDelete: "cascade" })
      .notNull(),
    findingId: uuid("finding_id").references(() => findings.id, {
      onDelete: "set null",
    }),
    requestType: text("request_type").notNull(),
    status: text("status").default("pending").notNull(),
    inputData: text("input_data"),
    result: text("result"),
    error: text("error"),
    createdAt: timestamptz("created_at")
      .default(sql`now()`)
      .notNull(),
    updatedAt: timestamptz("updated_at")
      .default(sql`now()`)
      .notNull(),
  },
  (table) => [
    index("ai_requests_inspection_id_idx").on(table.inspectionId),
    index("ai_requests_status_idx").on(table.status),
    index("ai_requests_finding_id_idx").on(table.findingId),
    check(
      "ai_requests_type_check",
      sql`${table.requestType} IN ('suggestion', 'report')`,
    ),
    check(
      "ai_requests_status_check",
      sql`${table.status} IN ('pending', 'processing', 'completed', 'failed')`,
    ),
  ],
);

// ── Reports ─────────────────────────────────────────────────────────────────
export const reports = pgTable(
  "reports",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    inspectionId: uuid("inspection_id")
      .references(() => inspections.id, { onDelete: "cascade" })
      .notNull(),
    content: text("content").notNull(),
    aiGenerated: boolean("ai_generated").default(false),
    createdAt: timestamptz("created_at")
      .default(sql`now()`)
      .notNull(),
  },
  (table) => [index("reports_inspection_id_idx").on(table.inspectionId)],
);
