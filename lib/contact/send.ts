import "server-only";
import { z } from "zod";

/**
 * Contact messages. Every message is saved (admin → Messages) and emailed to
 * hello@johnokyere.xyz. The sender is chosen in admin:
 *   resend      our own template, sent from your domain (RESEND_API_KEY)
 *   web3forms   the previous service, kept as a backup (NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY)
 */

export const CONTACT_PROVIDERS = ["resend", "web3forms"] as const;
export type ContactProvider = (typeof CONTACT_PROVIDERS)[number];

export const CONTACT_TO = "hello@johnokyere.xyz";

export const contactInputSchema = z.object({
  name: z.string().trim().min(1, "Please add your name.").max(100),
  email: z.email("Please add a valid email address.").max(200),
  message: z.string().trim().min(10, "Please write a little more.").max(5_000),
  /** Optional company or project name */
  company: z.string().trim().max(200).optional().default(""),
  /** Honeypot: real visitors leave this empty */
  website: z.string().max(0).optional().default(""),
});
export type ContactInput = z.infer<typeof contactInputSchema>;

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** The email you receive. Plain, readable, with a button to reply. */
export function contactEmail(
  input: ContactInput & { lang: string; siteUrl: string },
): {
  subject: string;
  html: string;
  text: string;
} {
  const name = escapeHtml(input.name);
  const email = escapeHtml(input.email);
  const message = escapeHtml(input.message).replace(/\n/g, "<br>");
  const subject = `New message from ${input.name} (${input.lang.toUpperCase()})`;
  const html = `<!DOCTYPE html>
<html><body style="margin:0;background:#f7f5f0;font-family:Inter,Arial,sans-serif;color:#1d1c1a">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px">
<tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e6e2d9;border-radius:16px;padding:32px">
<tr><td>
<p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#7a766d">johnokyere.xyz · contact form</p>
<h1 style="margin:0 0 24px;font:300 28px/1.2 Georgia,serif">New message from ${name}</h1>
<p style="margin:0 0 6px;font-size:14px;color:#7a766d">From</p>
<p style="margin:0 0 20px;font-size:16px"><a href="mailto:${email}" style="color:#1d1c1a">${email}</a> · ${name}</p>
<p style="margin:0 0 6px;font-size:14px;color:#7a766d">Message</p>
<div style="margin:0 0 28px;font-size:16px;line-height:1.6;white-space:normal">${message}</div>
<a href="mailto:${email}?subject=${encodeURIComponent("Re: your message on johnokyere.xyz")}" style="display:inline-block;background:#1d1c1a;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:999px;font-size:15px">Reply to ${name}</a>
<p style="margin:28px 0 0;font-size:12px;color:#9a968d">Sent from the contact form at ${escapeHtml(input.siteUrl)}. Also saved under Messages in the admin.</p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
  const text = `New message from ${input.name} <${input.email}>\n\n${input.message}\n\nReply to ${input.email}\nSent from the contact form (${input.lang}).`;
  return { subject, html, text };
}

export async function sendViaResend(
  input: ContactInput & { lang: string; siteUrl: string },
  apiKey: string,
  from: string,
): Promise<boolean> {
  const mail = contactEmail(input);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [CONTACT_TO],
      reply_to: input.email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  return response.ok;
}

export async function sendViaWeb3Forms(
  input: ContactInput & { lang: string },
  accessKey: string,
): Promise<boolean> {
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      access_key: accessKey,
      subject: `New message from ${input.name} via johnokyere.xyz`,
      from_name: "johnokyere.xyz contact form",
      name: input.name,
      email: input.email,
      message: input.message,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await response.json().catch(() => ({}))) as {
    success?: boolean;
  };
  return Boolean(data.success);
}
