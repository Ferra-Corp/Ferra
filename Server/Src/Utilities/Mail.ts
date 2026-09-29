import { Resend } from "resend";
import { MAIL_FROM, RESEND_API_KEY } from "../Config/Env";
import { Warning } from "./Logger";

export type MailResult = { sent: boolean; error?: string };

export async function sendMail(
  to: string,
  subject: string,
  html: string,
): Promise<MailResult> {
  if (!RESEND_API_KEY) {
    Warning(`Mail not sent (RESEND_API_KEY not configured): ${subject} -> ${to}`);

    return { sent: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    const resend = new Resend(RESEND_API_KEY),
      result = await resend.emails.send({
        from: MAIL_FROM || "onboarding@resend.dev",
        to,
        subject,
        html,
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
