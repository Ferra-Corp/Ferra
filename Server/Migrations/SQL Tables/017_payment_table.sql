CREATE TYPE PaymentStatus AS ENUM('pending','success','failed','abandoned');

CREATE TABLE payment(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference TEXT UNIQUE NOT NULL,
    client_id UUID NOT NULL REFERENCES client(id),
    invoice_id UUID REFERENCES client_invoice(id),
    amount DECIMAL(14,2) NOT NULL,
    currency TEXT NOT NULL REFERENCES currency(code),
    status PaymentStatus NOT NULL DEFAULT 'pending',
    authorization_url TEXT,
    channel TEXT,
    gateway_response TEXT,
    paid_at TIMESTAMP,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);
