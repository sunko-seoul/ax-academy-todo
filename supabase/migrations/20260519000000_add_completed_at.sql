-- Add completed_at column to todos table
-- NULL = not completed, or completed before this migration
-- Set to NOW() when done = true, NULL when done = false

ALTER TABLE todos
  ADD COLUMN completed_at TIMESTAMPTZ NULL;
