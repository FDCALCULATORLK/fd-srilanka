-- 1. Create admin_users table linked to Supabase Auth
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Secure the admin_users table
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Allow an admin to read their own record (needed for the API middleware check)
DROP POLICY IF EXISTS "Users can read their own admin status" ON admin_users;
CREATE POLICY "Users can read their own admin status" ON admin_users
  FOR SELECT USING (auth.uid() = id);

-- 3. Drop the dangerous policies from 002
DROP POLICY IF EXISTS "Admin full access for banks" ON banks;
DROP POLICY IF EXISTS "Admin full access for fd_products" ON fd_products;
DROP POLICY IF EXISTS "Admin full access for rate_history" ON rate_history;

-- 4. Create new secure RLS policies checking the admin_users table
DROP POLICY IF EXISTS "Secure Admin access for banks" ON banks;
CREATE POLICY "Secure Admin access for banks" ON banks 
  FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Secure Admin access for fd_products" ON fd_products;
CREATE POLICY "Secure Admin access for fd_products" ON fd_products 
  FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Secure Admin access for rate_history" ON rate_history;
CREATE POLICY "Secure Admin access for rate_history" ON rate_history 
  FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));
