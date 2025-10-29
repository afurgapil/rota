-- Extend shipment data with custody tracking and finalization fields

ALTER TABLE shipments
  ADD COLUMN IF NOT EXISTS final_outcome TEXT,
  ADD COLUMN IF NOT EXISTS finalized_by UUID REFERENCES personnel(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS finalized_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS finalization_reason TEXT,
  ADD COLUMN IF NOT EXISTS quality_score NUMERIC,
  ADD COLUMN IF NOT EXISTS compliance_snapshot JSONB,
  ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_shipments_final_outcome
  ON shipments (final_outcome);

CREATE TABLE IF NOT EXISTS shipment_custody_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  from_participant TEXT NOT NULL,
  to_participant TEXT NOT NULL,
  performed_by UUID REFERENCES personnel(id) ON DELETE SET NULL,
  performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  evidence_hash TEXT,
  noted_issues TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shipment_custody_transfers_shipment
  ON shipment_custody_transfers (shipment_id);

ALTER TABLE shipment_custody_transfers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users manage shipment custody transfers"
  ON shipment_custody_transfers
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');
