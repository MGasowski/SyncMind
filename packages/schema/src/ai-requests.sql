-- AI Requests table for offline-safe AI queue
-- Run this in Supabase SQL Editor
--
-- IMPORTANT: After running this, add ai_requests to your PowerSync sync rules YAML:
--   - ai_requests:
--       - SELECT * FROM ai_requests WHERE inspection_id IN (
--           SELECT id FROM inspections WHERE inspector_id = request.user_id()
--         )

-- ── Table ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_id UUID NOT NULL REFERENCES inspections(id) ON DELETE CASCADE,
  finding_id UUID REFERENCES findings(id) ON DELETE SET NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('suggestion', 'report')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  input_data TEXT,
  result TEXT,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Indexes ─────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS ai_requests_inspection_id_idx ON ai_requests(inspection_id);
CREATE INDEX IF NOT EXISTS ai_requests_status_idx ON ai_requests(status);
CREATE INDEX IF NOT EXISTS ai_requests_finding_id_idx ON ai_requests(finding_id);

-- ── Updated-at trigger ──────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_ai_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ai_requests_updated_at
  BEFORE UPDATE ON ai_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_ai_requests_updated_at();

-- ── RLS ─────────────────────────────────────────────────────────────────────
ALTER TABLE ai_requests ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read/create/update their own AI requests
-- (ownership determined via the parent inspection's inspector_id)
CREATE POLICY ai_requests_select ON ai_requests
  FOR SELECT TO authenticated
  USING (
    inspection_id IN (
      SELECT id FROM inspections WHERE inspector_id = auth.uid()
    )
  );

CREATE POLICY ai_requests_insert ON ai_requests
  FOR INSERT TO authenticated
  WITH CHECK (
    inspection_id IN (
      SELECT id FROM inspections WHERE inspector_id = auth.uid()
    )
  );

CREATE POLICY ai_requests_update ON ai_requests
  FOR UPDATE TO authenticated
  USING (
    inspection_id IN (
      SELECT id FROM inspections WHERE inspector_id = auth.uid()
    )
  );
