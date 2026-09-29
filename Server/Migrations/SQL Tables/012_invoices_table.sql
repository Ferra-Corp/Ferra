CREATE TYPE InvoiceStatus AS ENUM('draft','sent','paid','overdue','void');
CREATE SEQUENCE invoice_number_seq;

CREATE TABLE client_invoice(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number TEXT UNIQUE NOT NULL DEFAULT ('INV-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('invoice_number_seq')::text, 5, '0')),
    client_id UUID NOT NULL REFERENCES client(id),
    project_id UUID REFERENCES project(id),
    amount DECIMAL(14,2) NOT NULL,
    currency TEXT NOT NULL REFERENCES currency(code),
    status InvoiceStatus NOT NULL DEFAULT 'draft',
    payment_url TEXT,
    document_url TEXT,
    issued_date DATE,
    due_date DATE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);
