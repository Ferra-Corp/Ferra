export type Client = {
  id: string
  company_name: string
  contact_name: string
  email: string
  phone_number: string | null
  is_active: boolean
  created_at: string
  updated_at: string | null
  deleted_at: string | null
}

export type updateClientDTO = Partial<{
  company_name: string
  contact_name: string
  email: string
  phone_number: string
}>

export type ClientFilters = {
  is_active?: boolean
}
