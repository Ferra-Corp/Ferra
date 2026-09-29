CREATE TABLE maintenance_document(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    maintenance_id UUID NOT NULL REFERENCES maintenance(id),
    title TEXT NOT NULL,
    category TEXT,
    document_url TEXT NOT NULL,
    amount DECIMAL(14,2),
    currency TEXT REFERENCES currency(code),
    document_date DATE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);
