import nodemailer from 'nodemailer';

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transporter = null;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export function appBase() {
  return (process.env.APP_BASE || process.env.CLIENT_URL || 'https://studydocs-ai.vercel.app').replace(/\/$/, '');
}

export async function sendMail({ to, subject, text, logLabel }) {
  if (!smtpConfigured()) {
    console.log(`[mailer] SMTP not configured — email NOT sent. ${logLabel || subject} -> ${to}: ${text}`);
    return { sent: false, logged: true };
  }
  try {
    await getTransporter().sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
    return { sent: true, logged: false };
  } catch (err) {
    console.error('[mailer] Failed to send email:', err.message);
    console.log(`[mailer] Fallback log. ${logLabel || subject} -> ${to}: ${text}`);
    return { sent: false, logged: true };
  }
}

export async function sendOtpEmail(email, otp) {
  return sendMail({
    to: email,
    subject: 'Your StudyDocs AI password reset code',
    text: `Your StudyDocs AI password reset code is ${otp}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
    logLabel: `Password reset OTP for ${email} is ${otp}`,
  });
}

export async function sendVerificationEmail(email, rawToken) {
  const link = `${appBase()}/verify-email?token=${rawToken}`;
  return sendMail({
    to: email,
    subject: 'Verify your StudyDocs AI email address',
    text: `Welcome to StudyDocs AI. Please verify your email address by opening this link within 24 hours: ${link}`,
    logLabel: `Email verification link for ${email}: ${link}`,
  });
}
