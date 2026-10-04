-- `featured` was added to the base 008_projects_table.sql file directly, but
-- that migration had already run in every existing environment — editing an
-- already-applied file has no effect on a live database, so the column was
-- never actually created. Adding it for real here.
ALTER TABLE project
  ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT FALSE;

UPDATE project SET featured = FALSE WHERE featured IS NULL;

ALTER TABLE project
  ALTER COLUMN featured SET NOT NULL;

-- Only one project may be featured at a time — the marketing homepage's
-- "Featured product" section only has room for one. A partial unique index
-- only constrains rows where featured = TRUE, so any number of non-featured
-- rows remain unconstrained.
CREATE UNIQUE INDEX IF NOT EXISTS project_featured_unique_idx ON project (featured) WHERE featured = TRUE;
