-- Create newsletter_subscribers table for email subscriptions
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  subscribed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_email ON newsletter_subscribers(email);

-- Create index on subscribed_at for date-based queries
CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_subscribed_at ON newsletter_subscribers(subscribed_at DESC);

-- Add comment to table
COMMENT ON TABLE newsletter_subscribers IS 'Stores email subscriptions for newsletter';

-- Enable Row Level Security
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert (for public newsletter signups)
CREATE POLICY "Anyone can insert newsletter subscriptions" ON newsletter_subscribers
  FOR INSERT
  WITH CHECK (true);

-- Policy: Only authenticated users can read (for admin dashboard)
CREATE POLICY "Authenticated users can read newsletter subscriptions" ON newsletter_subscribers
  FOR SELECT
  USING (auth.role() = 'authenticated');

