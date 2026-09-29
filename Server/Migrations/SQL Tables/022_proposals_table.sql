CREATE TYPE ProposalStatus AS ENUM('draft','sent','accepted','rejected');
CREATE SEQUENCE proposal_number_seq;

CREATE TABLE proposal(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    proposal_number TEXT UNIQUE NOT NULL DEFAULT ('PROP-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('proposal_number_seq')::text, 5, '0')),
    client_id UUID NOT NULL REFERENCES client(id),
    project_id UUID REFERENCES project(id),
    title TEXT NOT NULL,
    description TEXT,
    scope_of_work JSONB,
    investment JSONB,
    value DECIMAL(14,2),
    currency TEXT REFERENCES currency(code),
    valid_until DATE,
    status ProposalStatus NOT NULL DEFAULT 'draft',
    document_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);
