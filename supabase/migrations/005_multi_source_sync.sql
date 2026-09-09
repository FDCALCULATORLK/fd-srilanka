-- 1. Add source metadata to fd_products safely
ALTER TABLE fd_products ADD COLUMN IF NOT EXISTS source_type TEXT NOT NULL DEFAULT 'manual' CHECK (source_type IN ('official_api', 'official_html', 'official_pdf', 'trusted_aggregator', 'manual'));
ALTER TABLE fd_products ADD COLUMN IF NOT EXISTS source_priority INTEGER NOT NULL DEFAULT 5;
ALTER TABLE fd_products ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('verified', 'pending_review', 'failed', 'stale'));

-- 2. Create pending_reviews table (if we want to store pending rates without polluting fd_products)
-- Actually, the user says "mark: pending_review and show it to the admin", so we can just store it in fd_products with status 'pending_review' or we can make a dedicated table. Let's just use fd_products with verification_status = 'pending_review'.

-- 3. Add source_type to rate_history
ALTER TABLE rate_history ADD COLUMN IF NOT EXISTS source_type TEXT;
