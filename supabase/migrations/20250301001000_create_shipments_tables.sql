-- Wave 1 shipment lifecycle tables

CREATE TABLE IF NOT EXISTS shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  origin_branch_id UUID NOT NULL REFERENCES company_branches(id) ON DELETE RESTRICT,
  created_by UUID REFERENCES personnel(id) ON DELETE SET NULL,
  sku TEXT NOT NULL,
  lot TEXT NOT NULL,
  route JSONB NOT NULL,
  sla JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'planning',
  planned_departure TIMESTAMPTZ,
  planned_arrival TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shipments_company
  ON shipments (company_id);

CREATE INDEX IF NOT EXISTS idx_shipments_origin_branch
  ON shipments (origin_branch_id);

CREATE INDEX IF NOT EXISTS idx_shipments_status
  ON shipments (status);

CREATE TABLE IF NOT EXISTS shipment_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  participant_key TEXT NOT NULL,
  user_chain_id TEXT NOT NULL,
  role TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES company_branches(id) ON DELETE SET NULL,
  personnel_id UUID REFERENCES personnel(id) ON DELETE SET NULL,
  display_name TEXT,
  granted_by UUID REFERENCES personnel(id) ON DELETE SET NULL,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (shipment_id, participant_key)
);

CREATE INDEX IF NOT EXISTS idx_shipment_participants_shipment
  ON shipment_participants (shipment_id);

CREATE INDEX IF NOT EXISTS idx_shipment_participants_role
  ON shipment_participants (role);

CREATE TABLE IF NOT EXISTS shipment_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  device_type TEXT NOT NULL,
  telemetry_chain_id TEXT,
  calibration_hash TEXT,
  label TEXT,
  bound_at TIMESTAMPTZ NOT NULL,
  bound_by UUID REFERENCES personnel(id) ON DELETE SET NULL,
  branch_id UUID REFERENCES company_branches(id) ON DELETE SET NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (shipment_id, device_id)
);

CREATE INDEX IF NOT EXISTS idx_shipment_devices_shipment
  ON shipment_devices (shipment_id);

CREATE OR REPLACE FUNCTION set_updated_at_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_shipments_set_updated_at
BEFORE UPDATE ON shipments
FOR EACH ROW
EXECUTE FUNCTION set_updated_at_timestamp();

ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipment_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipment_devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users manage shipments"
  ON shipments
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users manage shipment participants"
  ON shipment_participants
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users manage shipment devices"
  ON shipment_devices
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');
