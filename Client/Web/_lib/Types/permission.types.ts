export type Permission = {
  id: string
  name: string
  description: string
  created_at: string
}

export type updatePermissionDTO = Partial<Pick<Permission, "description">>
