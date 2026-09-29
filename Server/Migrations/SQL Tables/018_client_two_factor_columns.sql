ALTER TABLE client
    ADD COLUMN auth_secret TEXT,
    ADD COLUMN two_factor_configured BOOLEAN DEFAULT FALSE;
