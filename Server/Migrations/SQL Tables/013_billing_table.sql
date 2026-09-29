CREATE TYPE BillingType AS ENUM('revenue','expenditure');
CREATE TYPE BillingRecurrence AS ENUM('one_off','recurring');

CREATE TABLE billing(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type BillingType NOT NULL,
    client_id UUID REFERENCES client(id),
    recurrence BillingRecurrence NOT NULL,
    amount DECIMAL(14,2),
    currency TEXT REFERENCES currency(code),
    project_id UUID REFERENCES project(id),
    entry_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);
