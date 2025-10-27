-- Create demo_requests table for demo form submissions
CREATE TABLE IF NOT EXISTS demo_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  role TEXT,
  industry TEXT,
  country TEXT,
  timezone TEXT,
  use_case TEXT,
  notes TEXT,
  locale TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_demo_requests_email ON demo_requests(email);

-- Create index on created_at for date-based queries
CREATE INDEX IF NOT EXISTS idx_demo_requests_created_at ON demo_requests(created_at DESC);

-- Create index on use_case for filtering
CREATE INDEX IF NOT EXISTS idx_demo_requests_use_case ON demo_requests(use_case);

-- Add comment to table
COMMENT ON TABLE demo_requests IS 'Stores demo request submissions with use case information';

-- Enable Row Level Security
ALTER TABLE demo_requests ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert (for public demo requests)
CREATE POLICY "Anyone can insert demo requests" ON demo_requests
  FOR INSERT
  WITH CHECK (true);

-- Policy: Only authenticated users can read (for admin dashboard)
CREATE POLICY "Authenticated users can read demo requests" ON demo_requests
  FOR SELECT
  USING (auth.role() = 'authenticated');

