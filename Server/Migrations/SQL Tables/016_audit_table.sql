CREATE TABLE audit(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id TEXT,
    entity_type TEXT,
    action TEXT,
    actor_type TEXT,
    user_id UUID,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
