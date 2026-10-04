export type Staff = {
  id: string
  email: string | null
  first_name: string
  last_name: string
  job_title: string | null
  is_active: boolean
  created_at: string
  updated_at: string | null
  deleted_at: string | null
}

export type StaffWithRoles = Staff & { roles: string[] }

export type updateStaffDTO = Partial<{
  first_name: string
  last_name: string
  email: string
  job_title: string
}>

export type StaffFilters = {
  is_active?: boolean
}
