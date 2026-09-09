CREATE TABLE IF NOT EXISTS pending_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
  product_id UUID REFERENCES fd_products(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  customer_type TEXT NOT NULL,
  tenure INTEGER NOT NULL,
  tenure_unit TEXT NOT NULL,
  previous_interest_rate NUMERIC,
  new_interest_rate NUMERIC NOT NULL,
  payment_frequency TEXT NOT NULL,
  minimum_deposit NUMERIC NOT NULL DEFAULT 0,
  source_type TEXT NOT NULL,
  source_url TEXT,
  source_priority INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id)
);

ALTER TABLE pending_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Secure Admin access for pending_reviews" ON pending_reviews;
CREATE POLICY "Secure Admin access for pending_reviews" ON pending_reviews
   FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));
