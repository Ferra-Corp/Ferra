-- Baseline currency set — editable afterward via the portal's Currencies
-- page. KES is Ferra's home currency (also the only Paystack-enabled
-- currency on the current account); the rest sync their rate to KES from
-- exchangerate-api.com.
INSERT INTO currency (code, symbol, name, decimal_places, is_active, sort_order) VALUES
  ('KES', 'KSh', 'Kenyan Shilling', 2, TRUE, 0),
  ('USD', '$',   'US Dollar',       2, TRUE, 1),
  ('EUR', '€',   'Euro',            2, TRUE, 2),
  ('GBP', '£',   'British Pound',   2, TRUE, 3),
  ('TZS', 'TSh', 'Tanzanian Shilling', 2, TRUE, 4),
  ('UGX', 'USh', 'Ugandan Shilling',   0, TRUE, 5),
  ('NGN', '₦',   'Nigerian Naira',  2, TRUE, 6),
  ('ZAR', 'R',   'South African Rand', 2, TRUE, 7)
ON CONFLICT (code) DO NOTHING;
