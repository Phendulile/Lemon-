/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IncomingMessage, ServerResponse } from 'http';
import nodemailer from 'nodemailer';

const DEFAULT_RECIPIENT = 'info@lemon-marketing.de';
const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

const STRICT_EMAIL_REGEX =
  /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']+$/;

const rateLimitBuckets = new Map<string, number[]>();

interface ContactPayload {
  email: string;
  phone: string;
  websiteType: string;
  purpose: string;
  service: string;
  features: string[];
  message: string;
  websiteTrap: string;
}

type RequestWithBody = IncomingMessage & {
  body?: unknown;
  ip?: string;
};

function sendJson(res: ServerResponse, statusCode: number, body: Record<string, unknown>): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function stripHeaderControl(value: string): string {
  return value.replace(/[\r\n\0]+/g, ' ').trim();
}

function sanitizeSingleLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return stripHeaderControl(value).slice(0, maxLen);
}

function sanitizeMultiline(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLen);
}

function cleanEnvValue(value: string | undefined): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\0]+/g, '')
    .trim()
    .replace(/^[\s"'`\u2018\u2019\u201C\u201D]+|[\s"'`\u2018\u2019\u201C\u201D]+$/g, '');
}

function parseResendApiKey(raw: string | undefined): string {
  const cleaned = cleanEnvValue(raw).replace(/^bearer\s+/i, '').trim();
  // Resend API keys always start with "re_"; ignore empty values or short placeholders like "none"/"test"
  return /^re_[A-Za-z0-9_-]{12,}$/.test(cleaned) ? cleaned : '';
}

function resolveValidFromAddress(candidates: Array<string | undefined>, fallbackEmail: string): string {
  for (const candidate of candidates) {
    const cleaned = sanitizeSingleLine(cleanEnvValue(candidate), 254);
    if (!cleaned) continue;
    const angleMatch = cleaned.match(/<([^<>]+)>/);
    const emailPart = (angleMatch ? angleMatch[1] : cleaned).trim();
    if (STRICT_EMAIL_REGEX.test(emailPart)) {
      return angleMatch ? cleaned : emailPart;
    }
  }
  return fallbackEmail;
}

function isValidSmtpHostname(host: string): boolean {
  return (
    host.length > 0 &&
    host.length <= 253 &&
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(host)
  );
}

function parseSmtpSecure(raw: string | undefined, port: number): boolean {
  const normalized = cleanEnvValue(raw).toLowerCase();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  return port === 465;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getClientIp(req: RequestWithBody): string {
  const forwarded = req.headers['x-forwarded-for'];
  const firstForwarded = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof firstForwarded === 'string' && firstForwarded.trim()) {
    return firstForwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  if (rateLimitBuckets.size > 1000) {
    for (const [key, timestamps] of rateLimitBuckets.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) rateLimitBuckets.delete(key);
      else rateLimitBuckets.set(key, fresh);
    }
  }

  const recent = (rateLimitBuckets.get(ip) || []).filter((t) => t > cutoff);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateLimitBuckets.set(ip, recent);
  return false;
}

async function readJsonBody(req: RequestWithBody): Promise<Record<string, unknown> | null> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    const parsed = JSON.parse(req.body);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }

  if (chunks.length === 0) return null;
  const rawText = Buffer.concat(chunks).toString('utf8');
  const parsed = JSON.parse(rawText);
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>)
    : null;
}

function validateAndParsePayload(raw: Record<string, unknown>): ContactPayload | string {
  const email = sanitizeSingleLine(raw.email, 254);
  if (!email || !STRICT_EMAIL_REGEX.test(email)) {
    return 'Please enter a valid email address (for example, name@company.com).';
  }

  const rawFeatures = Array.isArray(raw.features) ? raw.features : [];
  const features = rawFeatures
    .slice(0, 6)
    .map((item) => sanitizeSingleLine(item, 80))
    .filter(Boolean);

  return {
    email,
    phone: sanitizeSingleLine(raw.phone, 40),
    websiteType: sanitizeSingleLine(raw.websiteType, 100),
    purpose: sanitizeSingleLine(raw.purpose, 120),
    service: sanitizeSingleLine(raw.service, 120),
    features,
    message: sanitizeMultiline(raw.message, 2000),
    websiteTrap: sanitizeSingleLine(raw.websiteTrap, 200),
  };
}

function buildEmailContent(payload: ContactPayload) {
  const topic = payload.websiteType || payload.service || 'Website Enquiry';
  const subject = stripHeaderControl(`New Project Brief (${topic}) — ${payload.email}`).slice(
    0,
    180
  );

  const textLines = [
    'New enquiry submitted via lemon-marketing.de',
    '',
    `Email: ${payload.email}`,
  ];
  if (payload.phone) textLines.push(`Phone: ${payload.phone}`);
  if (payload.websiteType) textLines.push(`Website type: ${payload.websiteType}`);
  if (payload.purpose) textLines.push(`Main goal: ${payload.purpose}`);
  if (payload.features.length > 0) textLines.push(`Included: ${payload.features.join(', ')}`);
  if (payload.service && !payload.websiteType) textLines.push(`Service: ${payload.service}`);
  if (payload.message) {
    textLines.push('', 'Notes:', payload.message);
  }

  const rows: Array<[string, string]> = [['Email', payload.email]];
  if (payload.phone) rows.push(['Phone', payload.phone]);
  if (payload.websiteType) rows.push(['Website type', payload.websiteType]);
  if (payload.purpose) rows.push(['Main goal', payload.purpose]);
  if (payload.features.length > 0) rows.push(['What you need', payload.features.join(', ')]);
  if (payload.service && !payload.websiteType) rows.push(['Service', payload.service]);

  const rowsHtml = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #ececec;color:#666;font-size:13px;width:140px;vertical-align:top;">${escapeHtml(
          label
        )}</td><td style="padding:8px 12px;border-bottom:1px solid #ececec;color:#111;font-size:14px;font-weight:600;">${escapeHtml(
          val
        )}</td></tr>`
    )
    .join('');

  const notesHtml = payload.message
    ? `<div style="margin-top:16px;padding:12px 14px;background:#f7f7f7;border-radius:8px;font-size:14px;line-height:1.5;color:#222;white-space:pre-wrap;"><strong>Notes:</strong><br/>${escapeHtml(
        payload.message
      )}</div>`
    : '';

  const html = `<!doctype html>
<html>
  <body style="font-family:Arial,Helvetica,sans-serif;background:#fafafa;padding:24px;color:#111;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e5;border-radius:12px;padding:24px;">
      <h2 style="margin:0 0 6px 0;font-size:18px;color:#111;">New Project Brief</h2>
      <p style="margin:0 0 18px 0;font-size:13px;color:#666;">Sent directly from the Lemon Marketing website contact form.</p>
      <table style="width:100%;border-collapse:collapse;">${rowsHtml}</table>
      ${notesHtml}
    </div>
  </body>
</html>`;

  return { subject, text: textLines.join('\n'), html };
}

async function sendViaResend(
  apiKey: string,
  fromEmail: string,
  toEmail: string,
  replyTo: string,
  subject: string,
  text: string,
  html: string
): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: replyTo,
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Resend HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }
}

async function sendViaSmtp(
  toEmail: string,
  replyTo: string,
  subject: string,
  text: string,
  html: string
): Promise<void> {
  const host = cleanEnvValue(process.env.SMTP_HOST);
  const user = cleanEnvValue(process.env.SMTP_USER);
  const pass = (process.env.SMTP_PASS || '').replace(/[\r\n\0]+/g, '').trim();
  const parsedPort = Number(cleanEnvValue(process.env.SMTP_PORT) || 587);
  const port = Number.isInteger(parsedPort) && parsedPort >= 1 && parsedPort <= 65535 ? parsedPort : 587;
  const secure = parseSmtpSecure(process.env.SMTP_SECURE, port);

  const fromAddress = resolveValidFromAddress(
    [process.env.CONTACT_FROM_EMAIL, process.env.SMTP_FROM, user],
    user
  );

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 12000,
  });

  await transporter.sendMail({
    from: fromAddress.includes('<') ? fromAddress : `"Lemon Marketing Website" <${fromAddress}>`,
    to: toEmail,
    replyTo,
    subject,
    text,
    html,
  });
}

export default async function handler(req: RequestWithBody, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    sendJson(res, 429, {
      error: 'Too many enquiries sent recently. Please wait a few minutes before trying again.',
    });
    return;
  }

  let rawBody: Record<string, unknown> | null = null;
  try {
    rawBody = await readJsonBody(req);
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { error: 'Request payload is too large.' });
      return;
    }
    sendJson(res, 400, { error: 'Invalid JSON request body.' });
    return;
  }

  if (!rawBody) {
    sendJson(res, 400, { error: 'Missing contact form payload.' });
    return;
  }

  const validated = validateAndParsePayload(rawBody);
  if (typeof validated === 'string') {
    sendJson(res, 400, { error: validated });
    return;
  }

  const rawRecipient = sanitizeSingleLine(cleanEnvValue(process.env.CONTACT_TO_EMAIL) || DEFAULT_RECIPIENT, 254);
  const recipientEmail = STRICT_EMAIL_REGEX.test(rawRecipient) ? rawRecipient : DEFAULT_RECIPIENT;

  if (validated.websiteTrap) {
    sendJson(res, 200, { ok: true, deliveredTo: recipientEmail });
    return;
  }

  const resendApiKey = parseResendApiKey(process.env.RESEND_API_KEY);
  const rawResendPresent = Boolean(cleanEnvValue(process.env.RESEND_API_KEY));
  const smtpHost = cleanEnvValue(process.env.SMTP_HOST);
  const smtpUser = cleanEnvValue(process.env.SMTP_USER);
  const smtpPass = (process.env.SMTP_PASS || '').replace(/[\r\n\0]+/g, '').trim();
  const hasSmtp = Boolean(isValidSmtpHostname(smtpHost) && smtpUser && smtpPass);

  if (!resendApiKey && !hasSmtp) {
    sendJson(res, 503, {
      code: 'EMAIL_NOT_CONFIGURED',
      error: rawResendPresent
        ? 'Direct email delivery is not ready: RESEND_API_KEY must be a valid Resend key (starting with re_), or configure valid SMTP credentials (SMTP_HOST, SMTP_USER, SMTP_PASS).'
        : 'Direct email delivery requires server mail credentials (SMTP_HOST, SMTP_USER, SMTP_PASS or RESEND_API_KEY) to be configured in environment variables.',
    });
    return;
  }

  const { subject, text, html } = buildEmailContent(validated);

  try {
    if (resendApiKey) {
      const fromAddress = resolveValidFromAddress(
        [process.env.CONTACT_FROM_EMAIL, process.env.RESEND_FROM_EMAIL],
        recipientEmail
      );
      const fromEmail = fromAddress.includes('<')
        ? fromAddress
        : `Lemon Marketing Website <${fromAddress}>`;
      try {
        await sendViaResend(
          resendApiKey,
          fromEmail,
          recipientEmail,
          validated.email,
          subject,
          text,
          html
        );
      } catch (resendErr) {
        if (hasSmtp) {
          console.warn(
            'Resend delivery failed; falling back to configured SMTP server:',
            resendErr instanceof Error ? resendErr.message : 'Unknown error'
          );
          await sendViaSmtp(recipientEmail, validated.email, subject, text, html);
        } else {
          throw resendErr;
        }
      }
    } else {
      await sendViaSmtp(recipientEmail, validated.email, subject, text, html);
    }

    sendJson(res, 200, { ok: true, deliveredTo: recipientEmail });
  } catch (err) {
    console.error(
      'Direct contact email delivery failed:',
      err instanceof Error ? err.message : 'Unknown delivery error'
    );
    sendJson(res, 502, {
      code: 'DELIVERY_FAILED',
      error:
        'We could not deliver your enquiry right now. Please try again shortly or email info@lemon-marketing.de directly.',
    });
  }
}
