CREATE TABLE two_factor_recovery_code(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_type TEXT NOT NULL CHECK (owner_type IN ('staff','client')),
    owner_id UUID NOT NULL,
    code_hash TEXT NOT NULL,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_two_factor_recovery_code_owner ON two_factor_recovery_code(owner_type, owner_id);
