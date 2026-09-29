import crypto from "node:crypto";
import { generateSecret, generateURI, verify as verifyOtp } from "otplib";
import QRCode from "qrcode";
import { REDIRECT_LINK } from "../../Config/Env";
import { ServiceError } from "../../Utilities/Http";
import {
  signAccessToken,
  signInviteToken,
  signPasswordResetToken,
  signRefreshToken,
  signTwoFactorToken,
  verifyInviteToken,
  verifyPasswordResetToken,
  verifyRefreshToken,
  verifyTwoFactorToken,
} from "../../Utilities/Jwt";
import { sendMail } from "../../Utilities/Mail";
import { hashPassword, verifyPassword } from "../../Utilities/Password";
import { recordAudit } from "../Audit/audit.instance";
import {
  AdminDisableTwoFactorResult,
  AuthResponse,
  AuthenticationRepository,
  AuthenticationService,
  ChangePasswordDTO,
  ClientAuthRecord,
  ConfirmTwoFactorResult,
  DisableTwoFactorResult,
  EnrollTwoFactorResult,
  InviteResult,
  LoginDto,
  LoginResult,
  LogoutResult,
  RequestPasswordResetResult,
  ResetPasswordDTO,
  StaffAuthRecord,
  TwoFactorActor,
} from "./authentication.types";

const INVALID_CREDENTIALS = "Invalid email or password";

function generateRecoveryCodes(count: number = 10): string[] {
  const codes: string[] = [];

  for (let i = 0; i < count; i++) {
    const raw = crypto.randomBytes(5).toString("hex");

    codes.push(`${raw.slice(0, 5)}-${raw.slice(5)}`);
  }

  return codes;
}

export class AuthenticationServ implements AuthenticationService {
  constructor(private repo: AuthenticationRepository) {}

  async loginStaff(dto: LoginDto): Promise<LoginResult> {
    try {
      if (!dto?.email || !dto?.password)
        throw new ServiceError(INVALID_CREDENTIALS, 401);

      const staff = await this.repo.findStaffByEmail(dto.email);

      if (!staff || !staff.is_active)
        throw new ServiceError(INVALID_CREDENTIALS, 401);

      const passwordMatches = await verifyPassword(
        dto.password,
        staff.password_hash,
      );

      if (!passwordMatches) throw new ServiceError(INVALID_CREDENTIALS, 401);

      if (!staff.two_factor_configured)
        return {
          requires_2fa_setup: true,
          setup_token: signTwoFactorToken({
            sub: staff.id,
            type: "staff",
            purpose: "setup",
          }),
        };

      return {
        requires_2fa_challenge: true,
        challenge_token: signTwoFactorToken({
          sub: staff.id,
          type: "staff",
          purpose: "challenge",
        }),
      };
    } catch (error) {
      throw error;
    }
  }

  async loginClient(dto: LoginDto): Promise<LoginResult> {
    try {
      if (!dto?.email || !dto?.password)
        throw new ServiceError(INVALID_CREDENTIALS, 401);

      const client = await this.repo.findClientByEmail(dto.email);

      if (!client || !client.is_active)
        throw new ServiceError(INVALID_CREDENTIALS, 401);

      const passwordMatches = await verifyPassword(
        dto.password,
        client.password_hash,
      );

      if (!passwordMatches) throw new ServiceError(INVALID_CREDENTIALS, 401);

      if (!client.two_factor_configured)
        return {
          requires_2fa_setup: true,
          setup_token: signTwoFactorToken({
            sub: client.id,
            type: "client",
            purpose: "setup",
          }),
        };

      return {
        requires_2fa_challenge: true,
        challenge_token: signTwoFactorToken({
          sub: client.id,
          type: "client",
          purpose: "challenge",
        }),
      };
    } catch (error) {
      throw error;
    }
  }

  async refresh(refreshToken: string): Promise<{ access_token: string }> {
    try {
      if (!refreshToken)
        throw new ServiceError("Refresh token must be provided", 401);

      let decoded;

      try {
        decoded = verifyRefreshToken(refreshToken);
      } catch {
        throw new ServiceError("Invalid or expired refresh token", 401);
      }

      if (decoded.type == "staff") {
        const staff = await this.repo.findStaffById(decoded.sub);

        if (!staff || !staff.is_active)
          throw new ServiceError("Invalid or expired refresh token", 401);

        if (decoded.token_version != staff.token_version)
          throw new ServiceError("Invalid or expired refresh token", 401);

        const [roles, permissions] = await Promise.all([
          this.repo.getStaffRoles(staff.id),
          this.repo.getStaffPermissions(staff.id),
        ]);

        return {
          access_token: signAccessToken({
            sub: staff.id,
            type: "staff",
            email: staff.email,
            first_name: staff.first_name,
            last_name: staff.last_name,
            job_title: staff.job_title,
            roles,
            permissions,
            two_factor_configured: staff.two_factor_configured,
            token_version: staff.token_version,
          }),
        };
      }

      const client = await this.repo.findClientById(decoded.sub);

      if (!client || !client.is_active)
        throw new ServiceError("Invalid or expired refresh token", 401);

      if (decoded.token_version != client.token_version)
        throw new ServiceError("Invalid or expired refresh token", 401);

      return {
        access_token: signAccessToken({
          sub: client.id,
          type: "client",
          email: client.email,
          company_name: client.company_name,
          contact_name: client.contact_name,
          phone_number: client.phone_number,
          two_factor_configured: client.two_factor_configured,
          token_version: client.token_version,
        }),
      };
    } catch (error) {
      throw error;
    }
  }

  async inviteStaff(
    email: string,
    roleId: string,
    invitedByUserId: string,
  ): Promise<InviteResult> {
    try {
      if (!email || !roleId)
        throw new ServiceError("email and role_id must be provided", 400);

      const existing = await this.repo.findStaffByEmail(email);

      if (existing)
        throw new ServiceError("An account already exists for this email", 409);

      const token = signInviteToken({
          account_type: "staff",
          email,
          role_id: roleId,
          invited_by: invitedByUserId,
        }),
        inviteLink = `${REDIRECT_LINK}/auth/accept-invite?type=staff&token=${token}`;

      const mailResult = await sendMail(
        email,
        "You've been invited to Ferracorp Portal",
        `<p>You've been invited to join the Ferracorp Portal.</p><p><a href="${inviteLink}">Accept your invite</a></p>`,
      );

      return { invite_link: inviteLink, email_sent: mailResult.sent };
    } catch (error) {
      throw error;
    }
  }

  async inviteClient(
    email: string,
    invitedByUserId: string,
  ): Promise<InviteResult> {
    try {
      if (!email) throw new ServiceError("email must be provided", 400);

      const existing = await this.repo.findClientByEmail(email);

      if (existing)
        throw new ServiceError("An account already exists for this email", 409);

      const token = signInviteToken({
          account_type: "client",
          email,
          invited_by: invitedByUserId,
        }),
        inviteLink = `${REDIRECT_LINK}/auth/accept-invite?type=client&token=${token}`;

      const mailResult = await sendMail(
        email,
        "You've been invited to Ferracorp Client Portal",
        `<p>You've been invited to Ferracorp's Client Portal.</p><p><a href="${inviteLink}">Accept your invite</a></p>`,
      );

      return { invite_link: inviteLink, email_sent: mailResult.sent };
    } catch (error) {
      throw error;
    }
  }

  async acceptStaffInvite(
    token: string,
    password: string,
    firstName: string,
    lastName: string,
  ): Promise<AuthResponse> {
    try {
      if (!token || !password || !firstName || !lastName)
        throw new ServiceError(
          "token, password, first_name and last_name must be provided",
          400,
        );

      let decoded;

      try {
        decoded = verifyInviteToken(token);
      } catch {
        throw new ServiceError("Invalid or expired invite", 401);
      }

      if (decoded.account_type != "staff")
        throw new ServiceError("Invalid invite type", 400);

      const existing = await this.repo.findStaffByEmail(decoded.email);

      if (existing)
        throw new ServiceError(
          "This invite has already been used or an account already exists",
          409,
        );

      const passwordHash = await hashPassword(password);

      await this.repo.createStaffAccount({
        email: decoded.email,
        password_hash: passwordHash,
        first_name: firstName,
        last_name: lastName,
        role_id: decoded.role_id,
      });

      return await this.loginStaff({ email: decoded.email, password });
    } catch (error) {
      throw error;
    }
  }

  async acceptClientInvite(
    token: string,
    password: string,
    companyName: string,
    contactName: string,
  ): Promise<AuthResponse> {
    try {
      if (!token || !password || !companyName || !contactName)
        throw new ServiceError(
          "token, password, company_name and contact_name must be provided",
          400,
        );

      let decoded;

      try {
        decoded = verifyInviteToken(token);
      } catch {
        throw new ServiceError("Invalid or expired invite", 401);
      }

      if (decoded.account_type != "client")
        throw new ServiceError("Invalid invite type", 400);

      const existing = await this.repo.findClientByEmail(decoded.email);

      if (existing)
        throw new ServiceError(
          "This invite has already been used or an account already exists",
          409,
        );

      const passwordHash = await hashPassword(password);

      await this.repo.createClientAccount({
        email: decoded.email,
        password_hash: passwordHash,
        company_name: companyName,
        contact_name: contactName,
      });

      return await this.loginClient({ email: decoded.email, password });
    } catch (error) {
      throw error;
    }
  }

  private async buildStaffAuthResponse(
    staff: StaffAuthRecord,
  ): Promise<AuthResponse> {
    const [roles, permissions] = await Promise.all([
      this.repo.getStaffRoles(staff.id),
      this.repo.getStaffPermissions(staff.id),
    ]);

    const tokenPayload = {
      sub: staff.id,
      type: "staff" as const,
      email: staff.email,
      first_name: staff.first_name,
      last_name: staff.last_name,
      job_title: staff.job_title,
      roles,
      permissions,
      two_factor_configured: staff.two_factor_configured,
      token_version: staff.token_version,
    };

    return {
      access_token: signAccessToken(tokenPayload),
      refresh_token: signRefreshToken(tokenPayload),
      type: "staff",
      profile: {
        id: staff.id,
        email: staff.email,
        first_name: staff.first_name,
        last_name: staff.last_name,
        job_title: staff.job_title,
        roles,
        permissions,
        two_factor_configured: staff.two_factor_configured,
      },
    };
  }

  private buildClientAuthResponse(client: ClientAuthRecord): AuthResponse {
    const tokenPayload = {
      sub: client.id,
      type: "client" as const,
      email: client.email,
      company_name: client.company_name,
      contact_name: client.contact_name,
      phone_number: client.phone_number,
      two_factor_configured: client.two_factor_configured,
      token_version: client.token_version,
    };

    return {
      access_token: signAccessToken(tokenPayload),
      refresh_token: signRefreshToken(tokenPayload),
      type: "client",
      profile: {
        id: client.id,
        email: client.email,
        company_name: client.company_name,
        contact_name: client.contact_name,
        phone_number: client.phone_number,
        two_factor_configured: client.two_factor_configured,
      },
    };
  }

  private async verifyCodeOrRecoveryCode(
    ownerType: "staff" | "client",
    ownerId: string,
    email: string,
    secret: string,
    code: string,
  ): Promise<boolean> {
    const otpResult = await verifyOtp({ secret, token: code }).catch(
      () => ({ valid: false }) as const,
    );

    if (otpResult.valid) return true;

    const unusedCodes = await this.repo.getUnusedRecoveryCodes(
      ownerType,
      ownerId,
    );

    for (let recoveryCode of unusedCodes) {
      const matches = await verifyPassword(code, recoveryCode.code_hash);

      if (!matches) continue;

      await this.repo.markRecoveryCodeUsed(recoveryCode.id);

      await recordAudit({
        entity_type: "two_factor",
        entity_id: ownerId,
        action: "recovery_code_used",
        actor_type: ownerType,
        user_id: ownerId,
      });

      await sendMail(
        email,
        "A recovery code was used on your account",
        "<p>A two-factor recovery code was just used to sign in to your Ferracorp account. If this wasn't you, contact us immediately.</p>",
      );

      return true;
    }

    return false;
  }

  async enrollTwoFactor(actor: TwoFactorActor): Promise<EnrollTwoFactorResult> {
    try {
      const record =
        actor.type == "staff"
          ? await this.repo.findStaffById(actor.sub)
          : await this.repo.findClientById(actor.sub);

      if (!record) throw new ServiceError("Account not found", 404);

      if (record.two_factor_configured)
        throw new ServiceError(
          "Two-factor authentication is already configured — disable it first to reconfigure",
          400,
        );

      const secret = generateSecret(),
        otpauthUrl = generateURI({
          issuer: "Ferra",
          label: record.email,
          secret,
        }),
        qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

      if (actor.type == "staff")
        await this.repo.setStaffTwoFactorSecret(actor.sub, secret);
      else await this.repo.setClientTwoFactorSecret(actor.sub, secret);

      return {
        secret,
        otpauth_url: otpauthUrl,
        qr_code_data_url: qrCodeDataUrl,
      };
    } catch (error) {
      throw error;
    }
  }

  async confirmTwoFactor(
    actor: TwoFactorActor,
    code: string,
    source: "session" | "setup",
  ): Promise<ConfirmTwoFactorResult> {
    try {
      if (!code) throw new ServiceError("code must be provided", 400);

      const record =
        actor.type == "staff"
          ? await this.repo.findStaffById(actor.sub)
          : await this.repo.findClientById(actor.sub);

      if (!record) throw new ServiceError("Account not found", 404);

      if (!record.auth_secret)
        throw new ServiceError(
          "No pending two-factor setup for this account",
          400,
        );

      const verifyResult = await verifyOtp({
        secret: record.auth_secret,
        token: code,
      }).catch(() => ({ valid: false }) as const);

      if (!verifyResult.valid) throw new ServiceError("Invalid code", 401);

      if (actor.type == "staff")
        await this.repo.confirmStaffTwoFactor(actor.sub);
      else await this.repo.confirmClientTwoFactor(actor.sub);

      const recoveryCodes = generateRecoveryCodes(),
        hashedCodes = await Promise.all(
          recoveryCodes.map((recoveryCode) => hashPassword(recoveryCode)),
        );

      await this.repo.createRecoveryCodes(actor.type, actor.sub, hashedCodes);

      await recordAudit({
        entity_type: "two_factor",
        entity_id: actor.sub,
        action: "enable",
        actor_type: actor.type,
        user_id: actor.sub,
      });

      await sendMail(
        record.email,
        "Two-factor authentication enabled",
        "<p>Two-factor authentication has been enabled on your Ferracorp account.</p>",
      );

      // record was fetched before confirmStaffTwoFactor/confirmClientTwoFactor
      // updated the DB, so it still reads as not-yet-configured — override it
      // before minting a token, or the fresh token would carry a stale flag.
      const updatedRecord = { ...record, two_factor_configured: true };

      const authResponse =
        actor.type == "staff"
          ? await this.buildStaffAuthResponse(updatedRecord as StaffAuthRecord)
          : this.buildClientAuthResponse(updatedRecord as ClientAuthRecord);

      return { ...authResponse, recovery_codes: recoveryCodes };
    } catch (error) {
      throw error;
    }
  }

  // Clients may defer 2FA setup and log in anyway; staff may not — enforced
  // here, not just in the UI, since setup_token alone would otherwise let
  // anyone skip regardless of type.
  async skipTwoFactorSetup(setupToken: string): Promise<AuthResponse> {
    try {
      if (!setupToken)
        throw new ServiceError("setup_token must be provided", 400);

      let decoded;

      try {
        decoded = verifyTwoFactorToken(setupToken);
      } catch {
        throw new ServiceError("Invalid or expired setup session", 401);
      }

      if (decoded.purpose != "setup")
        throw new ServiceError("Invalid or expired setup session", 401);

      if (decoded.type != "client")
        throw new ServiceError(
          "Two-factor setup cannot be skipped for staff accounts",
          403,
        );

      const client = await this.repo.findClientById(decoded.sub);

      if (!client || !client.is_active)
        throw new ServiceError("Account not found", 404);

      return this.buildClientAuthResponse(client);
    } catch (error) {
      throw error;
    }
  }

  async verifyTwoFactorChallenge(
    challengeToken: string,
    code: string,
  ): Promise<AuthResponse> {
    try {
      if (!challengeToken || !code)
        throw new ServiceError(
          "challenge_token and code must be provided",
          400,
        );

      let decoded;

      try {
        decoded = verifyTwoFactorToken(challengeToken);
      } catch {
        throw new ServiceError("Invalid or expired two-factor challenge", 401);
      }

      if (decoded.purpose != "challenge")
        throw new ServiceError("Invalid or expired two-factor challenge", 401);

      if (decoded.type == "staff") {
        const staff = await this.repo.findStaffById(decoded.sub);

        if (!staff || !staff.is_active || !staff.auth_secret)
          throw new ServiceError("Account not found", 404);

        const isValidCode = await this.verifyCodeOrRecoveryCode(
          "staff",
          staff.id,
          staff.email,
          staff.auth_secret,
          code,
        );

        if (!isValidCode) throw new ServiceError("Invalid code", 401);

        return await this.buildStaffAuthResponse(staff);
      }

      const client = await this.repo.findClientById(decoded.sub);

      if (!client || !client.is_active || !client.auth_secret)
        throw new ServiceError("Account not found", 404);

      const isValidCode = await this.verifyCodeOrRecoveryCode(
        "client",
        client.id,
        client.email,
        client.auth_secret,
        code,
      );

      if (!isValidCode) throw new ServiceError("Invalid code", 401);

      return this.buildClientAuthResponse(client);
    } catch (error) {
      throw error;
    }
  }

  async disableTwoFactor(
    actor: TwoFactorActor,
    code: string,
  ): Promise<DisableTwoFactorResult> {
    try {
      if (!code) throw new ServiceError("code must be provided", 400);

      const record =
        actor.type == "staff"
          ? await this.repo.findStaffById(actor.sub)
          : await this.repo.findClientById(actor.sub);

      if (!record) throw new ServiceError("Account not found", 404);

      if (!record.two_factor_configured || !record.auth_secret)
        throw new ServiceError(
          "Two-factor authentication is not configured",
          400,
        );

      const isValidCode = await this.verifyCodeOrRecoveryCode(
        actor.type,
        actor.sub,
        record.email,
        record.auth_secret,
        code,
      );

      if (!isValidCode) throw new ServiceError("Invalid code", 401);

      if (actor.type == "staff") {
        await this.repo.disableStaffTwoFactor(actor.sub);
      } else {
        await this.repo.disableClientTwoFactor(actor.sub);
      }

      await this.repo.deleteRecoveryCodes(actor.type, actor.sub);

      await recordAudit({
        entity_type: "two_factor",
        entity_id: actor.sub,
        action: "disable",
        actor_type: actor.type,
        user_id: actor.sub,
      });

      await sendMail(
        record.email,
        "Two-factor authentication disabled",
        "<p>Two-factor authentication has been disabled on your Ferracorp account. If you didn't do this, contact us immediately.</p>",
      );

      // record was fetched before disableStaffTwoFactor/disableClientTwoFactor
      // cleared the DB flag, so override it before minting a fresh token.
      const updatedRecord = { ...record, two_factor_configured: false };

      const authResponse =
        actor.type == "staff"
          ? await this.buildStaffAuthResponse(updatedRecord as StaffAuthRecord)
          : this.buildClientAuthResponse(updatedRecord as ClientAuthRecord);

      return { ...authResponse, disabled: true };
    } catch (error) {
      throw error;
    }
  }

  async adminDisableTwoFactor(
    target: TwoFactorActor,
    actingStaffId: string,
  ): Promise<AdminDisableTwoFactorResult> {
    try {
      if (!target?.sub || !target?.type)
        throw new ServiceError("id and type must be provided", 400);

      const record =
        target.type == "staff"
          ? await this.repo.findStaffById(target.sub)
          : await this.repo.findClientById(target.sub);

      if (!record) throw new ServiceError("Account not found", 404);

      if (!record.two_factor_configured)
        throw new ServiceError(
          "Two-factor authentication is not configured",
          400,
        );

      if (target.type == "staff") {
        await this.repo.disableStaffTwoFactor(target.sub);
        await this.repo.bumpStaffTokenVersion(target.sub);
      } else {
        await this.repo.disableClientTwoFactor(target.sub);
        await this.repo.bumpClientTokenVersion(target.sub);
      }

      await this.repo.deleteRecoveryCodes(target.type, target.sub);

      await recordAudit({
        entity_type: "two_factor",
        entity_id: target.sub,
        action: "admin_disable_2fa",
        actor_type: "staff",
        user_id: actingStaffId,
      });

      await sendMail(
        record.email,
        "Two-factor authentication disabled",
        "<p>Two-factor authentication has been disabled on your Ferracorp account by an administrator. If you didn't request this, contact us immediately.</p>",
      );

      return { disabled: true };
    } catch (error) {
      throw error;
    }
  }

  async requestStaffPasswordReset(
    email: string,
  ): Promise<RequestPasswordResetResult> {
    try {
      const genericResult: RequestPasswordResetResult = {
        message:
          "If an account exists for this email, a reset link has been sent.",
      };

      if (!email) return genericResult;

      const staff = await this.repo.findStaffByEmail(email);

      if (!staff || !staff.is_active) return genericResult;

      const token = signPasswordResetToken({
          sub: staff.id,
          type: "staff",
          purpose: "password_reset",
        }),
        resetLink = `${REDIRECT_LINK}/auth/reset-password?type=staff&token=${token}`;

      await sendMail(
        staff.email,
        "Reset your Ferracorp password",
        `<p>Click the link below to reset your Ferracorp password.</p><p><a href="${resetLink}">Reset your password</a></p>`,
      );

      return genericResult;
    } catch (error) {
      throw error;
    }
  }

  async requestClientPasswordReset(
    email: string,
  ): Promise<RequestPasswordResetResult> {
    try {
      const genericResult: RequestPasswordResetResult = {
        message:
          "If an account exists for this email, a reset link has been sent.",
      };

      if (!email) return genericResult;

      const client = await this.repo.findClientByEmail(email);

      if (!client || !client.is_active) return genericResult;

      const token = signPasswordResetToken({
          sub: client.id,
          type: "client",
          purpose: "password_reset",
        }),
        resetLink = `${REDIRECT_LINK}/auth/reset-password?type=client&token=${token}`;

      await sendMail(
        client.email,
        "Reset your Ferracorp password",
        `<p>Click the link below to reset your Ferracorp password.</p><p><a href="${resetLink}">Reset your password</a></p>`,
      );

      return genericResult;
    } catch (error) {
      throw error;
    }
  }

  async resetPassword(dto: ResetPasswordDTO): Promise<AuthResponse> {
    try {
      if (!dto?.token || !dto?.new_password)
        throw new ServiceError("token and new_password must be provided", 400);

      let decoded;

      try {
        decoded = verifyPasswordResetToken(dto.token);
      } catch {
        throw new ServiceError("Invalid or expired reset link", 401);
      }

      if (decoded.purpose != "password_reset")
        throw new ServiceError("Invalid or expired reset link", 401);

      if (decoded.type == "staff") {
        const staff = await this.repo.findStaffById(decoded.sub);

        if (!staff || !staff.is_active)
          throw new ServiceError("Account not found", 404);

        if (staff.two_factor_configured) {
          if (!dto.code)
            throw new ServiceError("Two-factor code required", 400);

          const isValidCode = await this.verifyCodeOrRecoveryCode(
            "staff",
            staff.id,
            staff.email,
            staff.auth_secret ?? "",
            dto.code,
          );

          if (!isValidCode) throw new ServiceError("Invalid code", 401);
        }

        const passwordHash = await hashPassword(dto.new_password);

        await this.repo.setStaffPasswordHash(staff.id, passwordHash);
        await this.repo.bumpStaffTokenVersion(staff.id);
        staff.token_version += 1;

        await recordAudit({
          entity_type: "user",
          entity_id: staff.id,
          action: "password_reset",
          actor_type: "staff",
          user_id: staff.id,
        });

        await sendMail(
          staff.email,
          "Your password was changed",
          "<p>Your Ferracorp account password was just changed. If you didn't do this, contact us immediately.</p>",
        );

        return await this.buildStaffAuthResponse(staff);
      }

      const client = await this.repo.findClientById(decoded.sub);

      if (!client || !client.is_active)
        throw new ServiceError("Account not found", 404);

      if (client.two_factor_configured) {
        if (!dto.code) throw new ServiceError("Two-factor code required", 400);

        const isValidCode = await this.verifyCodeOrRecoveryCode(
          "client",
          client.id,
          client.email,
          client.auth_secret ?? "",
          dto.code,
        );

        if (!isValidCode) throw new ServiceError("Invalid code", 401);
      }

      const passwordHash = await hashPassword(dto.new_password);

      await this.repo.setClientPasswordHash(client.id, passwordHash);
      await this.repo.bumpClientTokenVersion(client.id);
      client.token_version += 1;

      await recordAudit({
        entity_type: "client",
        entity_id: client.id,
        action: "password_reset",
        actor_type: "client",
        user_id: client.id,
      });

      await sendMail(
        client.email,
        "Your password was changed",
        "<p>Your Ferracorp account password was just changed. If you didn't do this, contact us immediately.</p>",
      );

      return this.buildClientAuthResponse(client);
    } catch (error) {
      throw error;
    }
  }

  async logout(actor: TwoFactorActor): Promise<LogoutResult> {
    try {
      if (actor.type == "staff")
        await this.repo.bumpStaffTokenVersion(actor.sub);
      else await this.repo.bumpClientTokenVersion(actor.sub);

      await recordAudit({
        entity_type: actor.type == "staff" ? "user" : "client",
        entity_id: actor.sub,
        action: "logout",
        actor_type: actor.type,
        user_id: actor.sub,
      });

      return { logged_out: true };
    } catch (error) {
      throw error;
    }
  }

  async changePassword(
    actor: TwoFactorActor,
    dto: ChangePasswordDTO,
  ): Promise<AuthResponse> {
    try {
      if (!dto?.current_password || !dto?.new_password)
        throw new ServiceError(
          "current_password and new_password must be provided",
          400,
        );

      const record =
        actor.type == "staff"
          ? await this.repo.findStaffById(actor.sub)
          : await this.repo.findClientById(actor.sub);

      if (!record) throw new ServiceError("Account not found", 404);

      const passwordMatches = await verifyPassword(
        dto.current_password,
        record.password_hash,
      );

      if (!passwordMatches)
        throw new ServiceError("Current password is incorrect", 401);

      if (record.two_factor_configured) {
        if (!dto.code) throw new ServiceError("Two-factor code required", 400);

        const isValidCode = await this.verifyCodeOrRecoveryCode(
          actor.type,
          actor.sub,
          record.email,
          record.auth_secret ?? "",
          dto.code,
        );

        if (!isValidCode) throw new ServiceError("Invalid code", 401);
      }

      const passwordHash = await hashPassword(dto.new_password);

      if (actor.type == "staff") {
        await this.repo.setStaffPasswordHash(actor.sub, passwordHash);
        await this.repo.bumpStaffTokenVersion(actor.sub);
      } else {
        await this.repo.setClientPasswordHash(actor.sub, passwordHash);
        await this.repo.bumpClientTokenVersion(actor.sub);
      }

      record.token_version += 1;

      await recordAudit({
        entity_type: actor.type == "staff" ? "user" : "client",
        entity_id: actor.sub,
        action: "password_change",
        actor_type: actor.type,
        user_id: actor.sub,
      });

      await sendMail(
        record.email,
        "Your password was changed",
        "<p>Your Ferracorp account password was just changed. If you didn't do this, contact us immediately.</p>",
      );

      return actor.type == "staff"
        ? await this.buildStaffAuthResponse(record as StaffAuthRecord)
        : this.buildClientAuthResponse(record as ClientAuthRecord);
    } catch (error) {
      throw error;
    }
  }
}
