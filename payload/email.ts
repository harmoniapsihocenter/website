import nodemailer from "nodemailer";

type LoggedMail = { to?: unknown; subject?: string; text?: unknown; headers?: unknown };

/**
 * One log entry per email. Production prints only the recipient, subject and request id: visitor
 * data (name, phone, notes — possibly health data) must not end up in Vercel logs.
 */
export function formatEmailLog(mail: LoggedMail, production: boolean): string {
  const headers = (mail.headers ?? {}) as Record<string, unknown>;
  const id = headers["X-Request-Id"];
  const head = `[email] to=${JSON.stringify(mail.to)} subject=${JSON.stringify(mail.subject ?? "")}${id ? ` id=${id}` : ""}`;
  return production ? head : `${head}\n${String(mail.text ?? "")}`;
}

// ponytail: log-only transport, nothing is delivered. Real delivery = swap the adapter in payload.config.ts
// for `resendAdapter` from @payloadcms/email-resend; callers use payload.sendEmail() and do not change.
export const logTransport = nodemailer.createTransport({
  name: "log",
  version: "1",
  send(mail, callback) {
    console.info(formatEmailLog(mail.data as LoggedMail, process.env.NODE_ENV === "production"));
    callback(null, { envelope: mail.message.getEnvelope(), messageId: mail.message.messageId() });
  },
});
