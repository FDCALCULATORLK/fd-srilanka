-- 1. Add new columns to banks
ALTER TABLE banks ADD COLUMN status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive'));

-- 2. Add new columns to fd_products
ALTER TABLE fd_products ADD COLUMN effective_until TIMESTAMPTZ;
ALTER TABLE fd_products ADD COLUMN source_url TEXT;
ALTER TABLE fd_products ADD COLUMN last_verified TIMESTAMPTZ;

-- 3. Add new columns to rate_history
ALTER TABLE rate_history ADD COLUMN source TEXT;

-- 4. Create RLS policies for authenticated users
-- (Assumes any authenticated user is an admin for this simple app)
CREATE POLICY "Admin full access for banks" ON banks FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for fd_products" ON fd_products FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for rate_history" ON rate_history FOR ALL USING (auth.role() = 'authenticated');
