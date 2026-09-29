INSERT INTO role (name, group_name, description) VALUES
  ('Finance', 'staff', 'Manages billing, invoicing, payments, currencies, and exchange rates'),
  ('Operations', 'staff', 'Manages clients, proposals, maintenance, projects, tasks, team profiles, contact submissions, and testimonials')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'Finance'
  AND p.name IN ('billing.manage', 'invoice.manage', 'payment.manage', 'currency.manage', 'exchange_rate.manage')
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );

-- testimonial.manage is included here (not just relying on 004's Operations
-- grant) because 004 runs before this file creates the Operations role in
-- the first place — on a fresh database that grant would otherwise be a
-- permanent no-op, never retried once Operations actually exists.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'Operations'
  AND p.name IN ('client.manage', 'client.invite', 'proposal.manage', 'maintenance.manage', 'project.manage', 'task.manage', 'team.manage', 'contact.view', 'testimonial.manage')
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );
