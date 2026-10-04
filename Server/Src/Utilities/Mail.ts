import { Resend } from "resend";
import { MAIL_FROM, RESEND_API_KEY } from "../Config/Env";
import { Warning } from "./Logger";

export type MailResult = { sent: boolean; error?: string };

// Resend template IDs — each one configured in the Resend dashboard with its
// own subject line and body; this file only ever passes variables into them.
export const MAIL_TEMPLATES = {
  CLIENT_PASSWORD_RESET: "4156871d-7109-422d-8dc8-a63048c49c1a",
  STAFF_PASSWORD_RESET: "91eae663-82d5-4553-a8c1-1c35fcbf81ee",
  STAFF_INVITE: "a713d60a-41f8-42d3-8986-1e0d689fd33a",
  CLIENT_INVITE: "bfbc2e6a-787b-4ef3-b8a8-bc840028de4a",
  PASSWORD_CHANGED: "4edf52a9-81d8-4a36-bb83-5b989b21d6c0",
  TWO_FACTOR_ENABLED: "5dc42649-b61d-472b-a346-1892242d72bc",
  TWO_FACTOR_DISABLED: "f4662c27-f647-4a6c-bcdc-c4ccd6be09fd",
  TWO_FACTOR_ADMIN_DISABLED: "bee26e63-0012-4cad-b5ae-fb65f38fa7cc",
  PAYMENT_REQUEST: "2ecee660-a344-4bb2-8242-428f71e6daa5",
  TWO_FACTOR_RECOVERY_CODE_USED: "b070fce9-2db3-4aca-a115-db3859d70f71",
} as const;

export async function sendTemplateMail(
  to: string,
  templateId: string,
  variables: Record<string, string>,
): Promise<MailResult> {
  if (!RESEND_API_KEY) {
    Warning(`Mail not sent (RESEND_API_KEY not configured): template ${templateId} -> ${to}`);

    return { sent: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    const resend = new Resend(RESEND_API_KEY),
      result = await resend.emails.send({
        from: MAIL_FROM || "onboarding@resend.dev",
        to,
        template: { id: templateId, variables },
      });

    if (result.error) {
      Warning(`Resend error sending to ${to}: ${result.error.message}`);

      return { sent: false, error: result.error.message };
    }

    return { sent: true };
  } catch (error) {
    Warning(`Mail send threw for ${to}: ${(error as Error).message}`);

    return { sent: false, error: (error as Error).message };
  }
}
