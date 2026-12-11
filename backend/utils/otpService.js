import crypto from "crypto";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const otpStore = new Map(); // key: `${purpose}:${email}` -> { otp, payload, expiresAt, attempts }

function getEmailConfig() {
  const user = (process.env.GMAIL_USER || process.env.EMAIL_USER || "").trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASS || "").trim();
  const senderName =
    (process.env.EMAIL_SENDER_NAME || "Barangay 415, Zone 42 Portal").trim();

  if (!user || !pass) {
    throw new Error(
      "Missing email credentials. Set GMAIL_USER and GMAIL_APP_PASSWORD (or EMAIL_USER and EMAIL_PASS).",
    );
  }

  return { user, pass, senderName };
}

export function createOtp(purpose, email, payload = null) {
  const key = `${purpose}:${email.toLowerCase().trim()}`;
  const otp = String(crypto.randomInt(100000, 999999));
  otpStore.set(key, {
    otp,
    payload,
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    attempts: 0,
  });
  return otp;
}

export function verifyOtp(purpose, email, inputOtp) {
  const key = `${purpose}:${email.toLowerCase().trim()}`;
  const record = otpStore.get(key);

  if (!record) return { valid: false, message: "No OTP found. Please request a new code." };
  if (Date.now() > record.expiresAt) {
    otpStore.delete(key);
    return { valid: false, message: "OTP has expired. Please request a new code." };
  }

  record.attempts += 1;
  if (record.attempts > 5) {
    otpStore.delete(key);
    return { valid: false, message: "Too many failed attempts. Please request a new code." };
  }

  if (record.otp !== String(inputOtp).trim()) {
    return { valid: false, message: "Invalid OTP code." };
  }

  otpStore.delete(key);
  return { valid: true, payload: record.payload };
}

function buildOtpHtml(otp, purposeLabel) {
  return `
    <div style="font-family: Arial, sans-serif; padding: 16px;">
      <h2>${purposeLabel}</h2>
      <p>Use the 6-digit code below to continue. It expires in <strong>5 minutes</strong>:</p>
      <h1 style="letter-spacing: 6px; color: #1e1f87;">${otp}</h1>
      <p style="color: #666; font-size: 12px;">If you did not request this, you can safely ignore this email.</p>
    </div>
  `;
}

async function sendViaWebhook({ to, subject, html, senderName }) {
  const webhookUrl = (process.env.EMAIL_WEBHOOK_URL || "").trim();
  const webhookSecret = (process.env.EMAIL_WEBHOOK_SECRET || "").trim();

  if (!webhookUrl) {
    throw new Error("EMAIL_WEBHOOK_URL is missing.");
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    redirect: "follow",
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({
      secret: webhookSecret,
      to,
      subject,
      html,
      senderName,
    }),
  });

  const text = await response.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    // Non-JSON response (for example, an Apps Script permission/login HTML page)
  }

  if (!response.ok || !data?.ok) {
    throw new Error(
      data?.error ||
        `Email webhook failed (HTTP ${response.status}). Check Apps Script access ("Anyone") and EMAIL_WEBHOOK_SECRET.`,
    );
  }
}

export async function sendOtpEmail(toEmail, otp, purposeLabel) {
  const senderName = (
    process.env.EMAIL_SENDER_NAME || "Barangay 415, Zone 42 Portal"
  ).trim();
  const subject = `Your Verification Code (${purposeLabel})`;
  const html = buildOtpHtml(otp, purposeLabel);

  // Use HTTPS webhook (Google Apps Script) when configured so Railway never blocks SMTP ports
  if ((process.env.EMAIL_WEBHOOK_URL || "").trim()) {
    await sendViaWebhook({ to: toEmail, subject, html, senderName });
    return;
  }

  // Local fallback: Gmail SMTP via Nodemailer
  const { user, pass } = getEmailConfig();
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });

  await transporter.sendMail({
    from: `"${senderName}" <${user}>`,
    to: toEmail,
    subject,
    html,
  });
}
