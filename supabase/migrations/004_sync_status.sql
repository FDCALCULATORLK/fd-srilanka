-- 1. Add sync tracking to banks safely
ALTER TABLE banks ADD COLUMN IF NOT EXISTS sync_mode TEXT NOT NULL DEFAULT 'manual' CHECK (sync_mode IN ('automatic', 'manual'));
ALTER TABLE banks ADD COLUMN IF NOT EXISTS last_sync_at TIMESTAMPTZ;
ALTER TABLE banks ADD COLUMN IF NOT EXISTS last_sync_status TEXT CHECK (last_sync_status IN ('success', 'failed', 'partial'));
ALTER TABLE banks ADD COLUMN IF NOT EXISTS last_sync_error TEXT;

-- 2. Add sync mode to fd_products safely
-- (Defaults to manual to ensure no existing products are accidentally overwritten)
ALTER TABLE fd_products ADD COLUMN IF NOT EXISTS sync_mode TEXT NOT NULL DEFAULT 'manual' CHECK (sync_mode IN ('automatic', 'manual'));

-- 3. Create sync_logs table for historical tracking
CREATE TABLE IF NOT EXISTS sync_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bank_id UUID REFERENCES banks(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  status TEXT CHECK (status IN ('success', 'failed', 'partial')),
  records_extracted INTEGER DEFAULT 0,
  records_updated INTEGER DEFAULT 0,
  error_message TEXT
);

-- Secure sync_logs
ALTER TABLE sync_logs ENABLE ROW LEVEL SECURITY;

-- Allow admin to see and manage sync_logs safely
DROP POLICY IF EXISTS "Secure Admin access for sync_logs" ON sync_logs;
CREATE POLICY "Secure Admin access for sync_logs" ON sync_logs 
  FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));
