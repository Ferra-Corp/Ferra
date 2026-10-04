export type Role = {
  id: string
  name: string
  group_name: string
  description: string
  created_at: string
  updated_at: string | null
}

export type RoleWithPermissions = Role & { permissions: string[] }

export type createRoleDTO = Pick<Role, "name" | "group_name" | "description">
export type updateRoleDTO = Partial<createRoleDTO>

export type RoleUser = {
  id: string
  email: string | null
  first_name: string
  last_name: string
}
