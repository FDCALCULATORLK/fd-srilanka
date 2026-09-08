-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create banks table
CREATE TABLE banks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  logo TEXT,
  website TEXT,
  phone TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create fd_products table
CREATE TABLE fd_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  customer_type TEXT NOT NULL CHECK (customer_type IN ('individual', 'senior_citizen', 'corporate')),
  tenure INTEGER NOT NULL,
  tenure_unit TEXT NOT NULL CHECK (tenure_unit IN ('days', 'months', 'years')),
  interest_rate NUMERIC NOT NULL,
  payment_frequency TEXT NOT NULL CHECK (payment_frequency IN ('at_maturity', 'monthly', 'quarterly', 'annually')),
  minimum_deposit NUMERIC NOT NULL DEFAULT 0,
  maximum_deposit NUMERIC,
  effective_from TIMESTAMPTZ DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  is_demo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create rate_history table
CREATE TABLE rate_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES fd_products(id) ON DELETE CASCADE,
  previous_interest_rate NUMERIC NOT NULL,
  new_interest_rate NUMERIC NOT NULL,
  changed_at TIMESTAMPTZ DEFAULT NOW(),
  changed_by TEXT
);

-- Enable Row Level Security (RLS)
ALTER TABLE banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE fd_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_history ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies

-- Public users can read all banks
CREATE POLICY "Public read access for banks" ON banks
  FOR SELECT USING (true);

-- Public users can read active FD products
CREATE POLICY "Public read access for active fd_products" ON fd_products
  FOR SELECT USING (status = 'active');

-- Public users can read rate history (optional, if needed)
CREATE POLICY "Public read access for rate history" ON rate_history
  FOR SELECT USING (true);

-- Ensure NO insert/update/delete access for public (anon) users
-- By not creating policies for INSERT/UPDATE/DELETE, Supabase defaults to deny.
