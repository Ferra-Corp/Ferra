CREATE TYPE TaskStatus AS ENUM('todo','in_progress','blocked','done');
CREATE TYPE TaskPriority AS ENUM('low','medium','high');

CREATE TABLE task(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES project(id) ON DELETE CASCADE,
    assignee_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    status TaskStatus NOT NULL DEFAULT 'todo',
    priority TaskPriority NOT NULL DEFAULT 'medium',
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);
