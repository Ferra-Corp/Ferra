CREATE TYPE ProjectScope AS ENUM('internal','external');
CREATE TYPE ProjectStatus AS ENUM('active','on_hold','completed');

CREATE TABLE project(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    photo_url TEXT,
    scope ProjectScope NOT NULL,
    status ProjectStatus NOT NULL DEFAULT 'active',
    client_id UUID REFERENCES client(id) ON DELETE CASCADE,
    budget DECIMAL(14,2),
    compute_cost_to_date DECIMAL(14,6),
    railway_project_id TEXT,
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    deleted_at TIMESTAMP
);
