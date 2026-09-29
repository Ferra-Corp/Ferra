export type LoginDTO = {
  email: string
  password: string
}

export type StaffProfile = {
  id: string
  email: string
  first_name: string
  last_name: string
  job_title: string | null
  roles: string[]
  permissions: string[]
  two_factor_configured: boolean
}

export type ClientProfile = {
  id: string
  email: string
  company_name: string
  contact_name: string
  phone_number: string | null
  two_factor_configured: boolean
}

export type Session =
  | { type: "staff"; profile: StaffProfile }
  | { type: "client"; profile: ClientProfile }

export type TwoFactorSetupRequired = {
  requires_2fa_setup: true
  setup_token: string
}

export type TwoFactorChallengeRequired = {
  requires_2fa_challenge: true
  challenge_token: string
}

export type LoginResult =
  Session | TwoFactorSetupRequired | TwoFactorChallengeRequired

export type EnrollTwoFactorResult = {
  secret: string
  otpauth_url: string
  qr_code_data_url: string
}

export type ConfirmTwoFactorResult = Session & { recovery_codes: string[] }

export type DisableTwoFactorResult = Session & { disabled: true }

export type RequestPasswordResetResult = { message: string }

export type ResetPasswordDTO = {
  token: string
  new_password: string
  code?: string
}

export type ChangePasswordDTO = {
  current_password: string
  new_password: string
  code?: string
}

export type LogoutResult = { logged_out: true }

export type AcceptStaffInviteDTO = {
  token: string
  password: string
  first_name: string
  last_name: string
}

export type AcceptClientInviteDTO = {
  token: string
  password: string
  company_name: string
  contact_name: string
}
