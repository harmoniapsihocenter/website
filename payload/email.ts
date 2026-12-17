import nodemailer from "nodemailer";

type LoggedMail = { to?: unknown; subject?: string; text?: unknown; headers?: unknown };

/**
 * One log entry per email. Production prints only the subject and request id: the recipient and the body
 * (name, phone, notes — possibly health data) must not end up in Vercel logs.
 */
export function formatEmailLog(mail: LoggedMail, production: boolean): string {
  const headers = (mail.headers ?? {}) as Record<string, unknown>;
  const id = headers["X-Request-Id"];
  const tail = `subject=${JSON.stringify(mail.subject ?? "")}${id ? ` id=${id}` : ""}`;
  return production ? `[email] ${tail}` : `[email] to=${JSON.stringify(mail.to)} ${tail}\n${String(mail.text ?? "")}`;
}

/** Error name + code only: DB and mail errors can carry the failing row (visitor data) in their message. */
export function errorSummary(err: unknown): string {
  if (!(err instanceof Error)) return "unknown error";
  const code = (err as { code?: unknown }).code;
  return `${err.name}${code ? ` code=${String(code)}` : ""}`;
}

// Log-only transport for local dev: used when RESEND_API_KEY is not set (see payload.config.ts).
export const logTransport = nodemailer.createTransport({
  name: "log",
  version: "1",
  send(mail, callback) {
    console.info(formatEmailLog(mail.data as LoggedMail, process.env.NODE_ENV === "production"));
    callback(null, { envelope: mail.message.getEnvelope(), messageId: mail.message.messageId() });
  },
});
