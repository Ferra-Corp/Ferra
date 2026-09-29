INSERT INTO permission (name, description) VALUES
  ('billing.manage', 'Create, edit, and delete billing entries'),
  ('project.manage', 'Create and edit projects'),
  ('project.delete', 'Delete (soft-delete) projects'),
  ('task.manage', 'Create, edit, and delete tasks'),
  ('staff.invite', 'Invite new staff members'),
  ('client.invite', 'Invite new clients'),
  ('rbac.manage', 'Create and edit roles and permissions, and assign roles to users'),
  ('staff.manage', 'Edit, deactivate, and delete staff accounts'),
  ('client.manage', 'Edit, deactivate, and delete client accounts'),
  ('staff.title.manage', 'Set or change a staff member''s job title'),
  ('audit.view', 'View the audit log'),
  ('invoice.manage', 'Create, edit, and delete client invoices'),
  ('team.manage', 'Create, edit, and delete public team-page profiles'),
  ('contact.view', 'View public contact-form submissions'),
  ('settings.manage', 'Create, edit, and delete site-wide settings'),
  ('currency.manage', 'Create, edit, and delete supported currencies'),
  ('exchange_rate.manage', 'Create, edit, and delete exchange rate records'),
  ('payment.manage', 'Initialize payment requests against clients and invoices'),
  ('maintenance.manage', 'Create, edit, and delete maintenance periods and their proof documents'),
  ('two_factor.override', 'Force-disable a staff or client account''s two-factor authentication when they are locked out')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role (name, group_name, description) VALUES
  ('Director', 'staff', 'Full access across billing, projects, tasks, and staff/client invitations'),
  ('Executive', 'staff', 'Manages billing, projects, and tasks; can invite clients but not staff, and cannot delete projects'),
  ('Subordinate', 'staff', 'Manages assigned tasks only')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'Director'
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'Executive'
  AND p.name IN ('billing.manage', 'project.manage', 'task.manage', 'client.invite', 'client.manage', 'invoice.manage', 'team.manage', 'contact.view', 'settings.manage', 'currency.manage', 'exchange_rate.manage', 'payment.manage', 'maintenance.manage', 'two_factor.override')
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'Subordinate'
  AND p.name = 'task.manage'
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );
