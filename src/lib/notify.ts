import twilio from "twilio";
import { Resend } from "resend";

// Resend's shared test domain — works with no setup, but only delivers to the
// account owner's own verified email until a custom sending domain is verified.
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "Vigil <onboarding@resend.dev>";

const whatsappConfigured = Boolean(
  process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_WHATSAPP_FROM &&
    process.env.NOTIFY_WHATSAPP_TO
);

function getTwilio() {
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendWhatsApp(message: string): Promise<void> {
  if (!whatsappConfigured) return;
  await getTwilio().messages.create({
    from: process.env.TWILIO_WHATSAPP_FROM!,
    to: process.env.NOTIFY_WHATSAPP_TO!,
    body: message,
  });
}

export async function sendEmail(subject: string, body: string): Promise<void> {
  await getResend().emails.send({
    from: FROM_EMAIL,
    to: process.env.NOTIFY_EMAIL_TO!,
    subject,
    text: body,
  });
}

export async function notifyDown(
  clientName: string,
  url: string,
  diagnosis: string,
  redeployed: boolean
): Promise<void> {
  const action = redeployed ? " Redeploy triggered." : "";
  const message = `⚠️ *${clientName}* is down.\n${url}\n\n${diagnosis}${action}`;
  await Promise.allSettled([
    sendWhatsApp(message),
    sendEmail(`[Vigil] ${clientName} is down`, message),
  ]);
}

export async function notifyUp(
  clientName: string,
  url: string,
  durationMinutes: number
): Promise<void> {
  const duration =
    durationMinutes < 60
      ? `${durationMinutes}m`
      : `${Math.round(durationMinutes / 60)}h`;
  const message = `✅ *${clientName}* is back up. (Down for ${duration})\n${url}`;
  await Promise.allSettled([
    sendWhatsApp(message),
    sendEmail(`[Vigil] ${clientName} is back up`, message),
  ]);
}
