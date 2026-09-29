CREATE TYPE EVENT_PRIORITY AS ENUM('negligible','low','moderate','high','critical');

CREATE TABLE events(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    initiator UUID REFERENCES users(id),
    priority EVENT_PRIORITY NOT NULL,
    event_date TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);
