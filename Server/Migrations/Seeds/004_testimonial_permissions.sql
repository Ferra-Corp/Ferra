INSERT INTO permission (name, description) VALUES
  ('testimonial.manage', 'Create, edit, delete, and publish client testimonials')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'Director'
  AND p.name = 'testimonial.manage'
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );

-- Operations doesn't exist in these seed files (it was created live through
-- the Roles UI, same as the permission above) — this is a harmless no-op on
-- a fresh database and only takes effect once/if that role is seeded too.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.name = 'Operations'
  AND p.name = 'testimonial.manage'
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp WHERE rp.role_id = r.id AND rp.permission_id = p.id
  );
