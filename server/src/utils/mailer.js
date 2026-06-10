import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

let transporter = null;

if (env.SMTP_HOST) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: env.SMTP_PORT === 465,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  });
}

/**
 * Send an email. In dev (no SMTP configured) the message — including any
 * action link — is logged so flows are testable without a mail server.
 */
export async function sendMail({ to, subject, html, text }) {
  if (!transporter) {
    logger.info({ to, subject, text: text ?? html }, '📧 [DEV mail — not sent] ');
    return { dev: true };
  }
  return transporter.sendMail({ from: env.MAIL_FROM, to, subject, html, text });
}
