// Pure HTML helpers for the transactional emails (no imports, unit-tested).

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const OLIVE = "#64702F";
const INK = "#221F1F";
const PAPER = "#FCFDF8";

/** Table-based, inline-styled email body. Every caller-provided string is escaped here. */
export function layout(title: string, intro: string, rows: [string, string][], cta?: { href: string; label: string }, footer = ""): string {
  const e = escapeHtml;
  const lines = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px 8px 0;color:#5b5757;font-size:13px;vertical-align:top;white-space:nowrap">${e(k)}</td>` +
        `<td style="padding:8px 0;font-size:15px;font-weight:600;white-space:pre-line">${e(v)}</td></tr>`,
    )
    .join("");
  const button = cta
    ? `<p style="margin:28px 0 0"><a href="${e(cta.href)}" style="display:inline-block;background:${OLIVE};color:#fff;text-decoration:none;font-weight:600;padding:12px 24px;border-radius:999px">${e(cta.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:${PAPER};font-family:Montserrat,Arial,sans-serif;color:${INK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;padding:32px">
<tr><td>
<p style="margin:0 0 24px;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${OLIVE}">Harmonia Psihocenter</p>
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:${OLIVE}">${e(title)}</h1>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6">${e(intro)}</p>
${lines ? `<table role="presentation" cellpadding="0" cellspacing="0" style="border-top:1px solid #e5e5e0;width:100%">${lines}</table>` : ""}
${button}
</td></tr></table>
${footer ? `<p style="margin:16px 0 0;font-size:12px;color:#5b5757">${e(footer)}</p>` : ""}
</td></tr></table></body></html>`;
}

/** Plain-text twin of `layout`. */
export const plain = (title: string, intro: string, rows: [string, string][], cta?: { href: string; label: string }) =>
  [title, "", intro, "", ...rows.map(([k, v]) => `${k}: ${v}`), ...(cta ? ["", `${cta.label}: ${cta.href}`] : [])].join("\n");
