INSERT INTO permission (name, description) VALUES
  ('proposal.manage', 'Create, edit, and delete client proposals');

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'director'
  AND p.name = 'proposal.manage';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'executive'
  AND p.name = 'proposal.manage';
