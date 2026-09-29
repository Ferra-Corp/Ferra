export type LoginDto = {
  email: string;
  password: string;
};

export type StaffAuthRecord = {
  id: string;
  email: string;
  password_hash: string;
  is_active: boolean;
  first_name: string;
  last_name: string;
  job_title: string | null;
  auth_secret: string | null;
  two_factor_configured: boolean;
  token_version: number;
};

export type ClientAuthRecord = {
  id: string;
  email: string;
  password_hash: string;
  is_active: boolean;
  company_name: string;
  contact_name: string;
  phone_number: string | null;
  auth_secret: string | null;
  two_factor_configured: boolean;
  token_version: number;
};

export type CreateStaffAccountDetails = {
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  role_id: string;
};

export type CreateClientAccountDetails = {
  email: string;
  password_hash: string;
  company_name: string;
  contact_name: string;
};

export type AuthResponse = {
  access_token: string;
  refresh_token: string;
  type: "staff" | "client";
  profile: Record<string, unknown>;
};

export type TwoFactorSetupRequired = {
  requires_2fa_setup: true;
  setup_token: string;
};

export type TwoFactorChallengeRequired = {
  requires_2fa_challenge: true;
  challenge_token: string;
};

export type LoginResult =
  | AuthResponse
  | TwoFactorSetupRequired
  | TwoFactorChallengeRequired;

export type TwoFactorActor = { sub: string; type: "staff" | "client" };

export type EnrollTwoFactorResult = {
  secret: string;
  otpauth_url: string;
  qr_code_data_url: string;
};

export type ConfirmTwoFactorResult = AuthResponse & {
  recovery_codes: string[];
};

export type DisableTwoFactorResult = AuthResponse & { disabled: true };

// Distinct from DisableTwoFactorResult: an admin disabling someone ELSE's
// 2FA doesn't reissue tokens for their own session, and the target isn't
// the one making the request, so there's no session to hand fresh tokens to.
export type AdminDisableTwoFactorResult = { disabled: true };

export type InviteResult = {
  invite_link: string;
  email_sent: boolean;
};

export type RequestPasswordResetResult = { message: string };

export type ResetPasswordDTO = {
  token: string;
  new_password: string;
  code?: string;
};

export type ChangePasswordDTO = {
  current_password: string;
  new_password: string;
  code?: string;
};

export type LogoutResult = { logged_out: true };

export interface AuthenticationRepository {
  findStaffByEmail: (email: string) => Promise<StaffAuthRecord | null>;
  findClientByEmail: (email: string) => Promise<ClientAuthRecord | null>;
  findStaffById: (id: string) => Promise<StaffAuthRecord | null>;
  findClientById: (id: string) => Promise<ClientAuthRecord | null>;
  getStaffRoles: (userId: string) => Promise<string[]>;
  getStaffPermissions: (userId: string) => Promise<string[]>;
  createStaffAccount: (
    details: CreateStaffAccountDetails,
  ) => Promise<StaffAuthRecord>;
  createClientAccount: (
    details: CreateClientAccountDetails,
  ) => Promise<ClientAuthRecord>;
  setStaffTwoFactorSecret: (userId: string, secret: string) => Promise<void>;
  confirmStaffTwoFactor: (userId: string) => Promise<void>;
  disableStaffTwoFactor: (userId: string) => Promise<void>;
  setClientTwoFactorSecret: (
    clientId: string,
    secret: string,
  ) => Promise<void>;
  confirmClientTwoFactor: (clientId: string) => Promise<void>;
  disableClientTwoFactor: (clientId: string) => Promise<void>;
  createRecoveryCodes: (
    ownerType: "staff" | "client",
    ownerId: string,
    hashedCodes: string[],
  ) => Promise<void>;
  getUnusedRecoveryCodes: (
    ownerType: "staff" | "client",
    ownerId: string,
  ) => Promise<{ id: string; code_hash: string }[]>;
  markRecoveryCodeUsed: (id: string) => Promise<void>;
  deleteRecoveryCodes: (
    ownerType: "staff" | "client",
    ownerId: string,
  ) => Promise<void>;
  setStaffPasswordHash: (userId: string, passwordHash: string) => Promise<void>;
  setClientPasswordHash: (
    clientId: string,
    passwordHash: string,
  ) => Promise<void>;
  bumpStaffTokenVersion: (userId: string) => Promise<void>;
  bumpClientTokenVersion: (clientId: string) => Promise<void>;
}

export interface AuthenticationService {
  loginStaff: (dto: LoginDto) => Promise<LoginResult>;
  loginClient: (dto: LoginDto) => Promise<LoginResult>;
  refresh: (refreshToken: string) => Promise<{ access_token: string }>;
  inviteStaff: (
    email: string,
    roleId: string,
    invitedByUserId: string,
  ) => Promise<InviteResult>;
  inviteClient: (
    email: string,
    invitedByUserId: string,
  ) => Promise<InviteResult>;
  acceptStaffInvite: (
    token: string,
    password: string,
    firstName: string,
    lastName: string,
  ) => Promise<LoginResult>;
  acceptClientInvite: (
    token: string,
    password: string,
    companyName: string,
    contactName: string,
  ) => Promise<LoginResult>;
  enrollTwoFactor: (actor: TwoFactorActor) => Promise<EnrollTwoFactorResult>;
  confirmTwoFactor: (
    actor: TwoFactorActor,
    code: string,
    source: "session" | "setup",
  ) => Promise<ConfirmTwoFactorResult>;
  skipTwoFactorSetup: (setupToken: string) => Promise<AuthResponse>;
  verifyTwoFactorChallenge: (
    challengeToken: string,
    code: string,
  ) => Promise<AuthResponse>;
  disableTwoFactor: (
    actor: TwoFactorActor,
    code: string,
  ) => Promise<DisableTwoFactorResult>;
  adminDisableTwoFactor: (
    target: TwoFactorActor,
    actingStaffId: string,
  ) => Promise<AdminDisableTwoFactorResult>;
  requestStaffPasswordReset: (
    email: string,
  ) => Promise<RequestPasswordResetResult>;
  requestClientPasswordReset: (
    email: string,
  ) => Promise<RequestPasswordResetResult>;
  resetPassword: (dto: ResetPasswordDTO) => Promise<AuthResponse>;
  logout: (actor: TwoFactorActor) => Promise<LogoutResult>;
  changePassword: (
    actor: TwoFactorActor,
    dto: ChangePasswordDTO,
  ) => Promise<AuthResponse>;
}
