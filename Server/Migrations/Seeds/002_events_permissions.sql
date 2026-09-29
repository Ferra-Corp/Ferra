INSERT INTO permission (name, description) VALUES
  ('event.create', 'Create company events'),
  ('event.edit', 'Edit company events'),
  ('event.delete', 'Delete company events')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'Director'
  AND p.name IN ('event.create', 'event.edit', 'event.delete')
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );
