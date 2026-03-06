-- SyncMind Inspection Schema Migration
-- Run against Supabase Postgres (uses auth.uid() for RLS)

-- ── Profiles ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name   TEXT,
  role        TEXT NOT NULL DEFAULT 'inspector',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all profiles"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (id = auth.uid());

-- ── Inspection Templates ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS inspection_templates (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT NOT NULL,
  description      TEXT,
  category         TEXT NOT NULL,
  checklist_items  JSONB NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE inspection_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read templates"
  ON inspection_templates FOR SELECT USING (true);

CREATE POLICY "Managers can manage templates"
  ON inspection_templates FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('manager', 'admin'))
  );

-- ── Inspections ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS inspections (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id       UUID REFERENCES inspection_templates(id) ON DELETE SET NULL,
  inspector_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  property_address  TEXT NOT NULL,
  property_type     TEXT,
  status            TEXT NOT NULL DEFAULT 'in_progress'
                    CHECK (status IN ('in_progress', 'completed', 'submitted')),
  started_at        TIMESTAMPTZ DEFAULT now(),
  completed_at      TIMESTAMPTZ,
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX inspections_inspector_id_idx ON inspections(inspector_id);
CREATE INDEX inspections_template_id_idx  ON inspections(template_id);

ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all inspections"
  ON inspections FOR SELECT USING (true);

CREATE POLICY "Inspectors can manage own inspections"
  ON inspections FOR ALL USING (inspector_id = auth.uid());

-- ── Findings ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS findings (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_id      UUID NOT NULL REFERENCES inspections(id) ON DELETE CASCADE,
  checklist_item_id  TEXT NOT NULL,
  status             TEXT NOT NULL CHECK (status IN ('pass', 'fail', 'needs_attention', 'na')),
  severity           TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  notes              TEXT,
  ai_suggestion      TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX findings_inspection_id_idx ON findings(inspection_id);

ALTER TABLE findings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all findings"
  ON findings FOR SELECT USING (true);

CREATE POLICY "Inspectors can manage own findings"
  ON findings FOR ALL USING (
    EXISTS (SELECT 1 FROM inspections WHERE id = findings.inspection_id AND inspector_id = auth.uid())
  );

-- ── Photos ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS photos (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  finding_id    UUID NOT NULL REFERENCES findings(id) ON DELETE CASCADE,
  storage_path  TEXT NOT NULL,
  caption       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX photos_finding_id_idx ON photos(finding_id);

ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all photos"
  ON photos FOR SELECT USING (true);

CREATE POLICY "Inspectors can manage own photos"
  ON photos FOR ALL USING (
    EXISTS (
      SELECT 1 FROM findings f
      JOIN inspections i ON i.id = f.inspection_id
      WHERE f.id = photos.finding_id AND i.inspector_id = auth.uid()
    )
  );

-- ── Reports ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS reports (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_id   UUID NOT NULL REFERENCES inspections(id) ON DELETE CASCADE,
  content         TEXT NOT NULL,
  ai_generated    BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX reports_inspection_id_idx ON reports(inspection_id);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all reports"
  ON reports FOR SELECT USING (true);

CREATE POLICY "Inspectors can manage own reports"
  ON reports FOR ALL USING (
    EXISTS (SELECT 1 FROM inspections WHERE id = reports.inspection_id AND inspector_id = auth.uid())
  );
