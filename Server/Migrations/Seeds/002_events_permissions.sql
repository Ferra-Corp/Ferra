INSERT INTO permission (name, description) VALUES
  ('event.create', 'Create company events'),
  ('event.edit', 'Edit company events'),
  ('event.delete', 'Delete company events');

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'director'
  AND p.name IN ('event.create', 'event.edit', 'event.delete');
