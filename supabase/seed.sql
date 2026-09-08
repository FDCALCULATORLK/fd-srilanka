-- Insert sample banks
INSERT INTO banks (id, slug, name, logo, website, phone, description) VALUES
('10000000-0000-4000-8000-000000000001', 'boc', 'Bank of Ceylon', 'BOC', 'https://boc.lk', '1975', 'Bank of Ceylon is a state-owned, major commercial bank in Sri Lanka.'),
('20000000-0000-4000-8000-000000000002', 'commercial-bank', 'Commercial Bank of Sri Lanka', 'COM', 'https://www.combank.lk', '+94 11 2353353', 'Commercial Bank is the largest private bank in Sri Lanka.'),
('30000000-0000-4000-8000-000000000003', 'nsb', 'National Savings Bank', 'NSB', 'https://www.nsb.lk', '+94 11 2379379', 'NSB is a specialized state-owned savings bank.'),
('40000000-0000-4000-8000-000000000004', 'sampath-bank', 'Sampath Bank', 'SAM', 'https://www.sampath.lk', '+94 11 2303050', 'Sampath Bank is a prominent private commercial bank.'),
('50000000-0000-4000-8000-000000000005', 'hnb', 'HNB', 'HNB', 'https://www.hnb.net', '+94 11 2462462', 'Hatton National Bank is a premier private sector commercial bank.'),
('60000000-0000-4000-8000-000000000006', 'peoples-bank', 'People''s Bank', 'PEO', 'https://www.peoplesbank.lk', '1961', 'People''s Bank is a major state-owned commercial bank.'),
('70000000-0000-4000-8000-000000000007', 'ndb', 'NDB', 'NDB', 'https://www.ndbbank.com', '+94 11 2448888', 'National Development Bank is a licensed commercial bank.'),
('80000000-0000-4000-8000-000000000008', 'dfcc', 'DFCC', 'DFCC', 'https://www.dfcc.lk', '+94 11 2350000', 'DFCC Bank is a fully fledged commercial bank offering a range of services.'),
('90000000-0000-4000-8000-000000000009', 'ntb', 'Nations Trust Bank', 'NTB', 'https://www.nationstrust.com', '+94 11 4711411', 'NTB is a strong player in the Sri Lankan banking sector.'),
('a0000000-0000-4000-8000-000000000010', 'seylan', 'Seylan Bank', 'SEY', 'https://www.seylan.lk', '+94 11 2008888', 'Seylan Bank is a privately owned commercial bank in Sri Lanka.')
ON CONFLICT (id) DO NOTHING;

-- Insert sample FD rates (demo data)
-- For each bank, we'll insert a few standard tenures: 3, 6, 12, 18, 24, 36 months for individuals and seniors.
-- We also add a corporate rate for 12 months.

DO $$
DECLARE
  bank RECORD;
  t INTEGER;
  base_rate NUMERIC;
  bank_mod NUMERIC;
  tenure_mod NUMERIC;
  final_rate NUMERIC;
BEGIN
  FOR bank IN SELECT * FROM banks LOOP
    FOREACH t IN ARRAY ARRAY[3, 6, 12, 18, 24, 36] LOOP
      base_rate := 8.5;
      bank_mod := (length(bank.name) % 3) * 0.25;
      tenure_mod := t * 0.05;
      final_rate := round(base_rate + bank_mod + tenure_mod, 2);

      -- Individual Rate
      INSERT INTO fd_products (bank_id, product_name, customer_type, tenure, tenure_unit, interest_rate, payment_frequency, minimum_deposit, status, is_demo)
      VALUES (bank.id, t || ' Month Fixed Deposit', 'individual', t, 'months', final_rate, 'at_maturity', 10000, 'active', true);

      -- Senior Citizen Rate (+0.5%)
      INSERT INTO fd_products (bank_id, product_name, customer_type, tenure, tenure_unit, interest_rate, payment_frequency, minimum_deposit, status, is_demo)
      VALUES (bank.id, t || ' Month Senior Citizen FD', 'senior_citizen', t, 'months', final_rate + 0.5, 'monthly', 50000, 'active', true);

      -- Corporate Rate (only for 12 months, +0.25%)
      IF t = 12 THEN
        INSERT INTO fd_products (bank_id, product_name, customer_type, tenure, tenure_unit, interest_rate, payment_frequency, minimum_deposit, status, is_demo)
        VALUES (bank.id, 'Corporate ' || t || ' Month FD', 'corporate', t, 'months', final_rate + 0.25, 'at_maturity', 500000, 'active', true);
      END IF;
    END LOOP;
  END LOOP;
END $$;
