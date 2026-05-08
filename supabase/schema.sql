-- Run this against your Leash-provisioned Supabase via:
--   psql $SUPABASE_URL < supabase/schema.sql
-- or your preferred migration tool.
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_user_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS notes_created_idx ON notes (created_at DESC);
