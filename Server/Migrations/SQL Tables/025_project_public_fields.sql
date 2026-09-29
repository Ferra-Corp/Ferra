ALTER TABLE project
  ADD COLUMN is_published BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN public_tagline TEXT,
  ADD COLUMN public_url TEXT,
  ADD COLUMN public_category TEXT,
  ADD COLUMN display_order INT;
