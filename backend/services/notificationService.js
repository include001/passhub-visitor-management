const Notification = require('../models/Notification');
const nodemailer = require('nodemailer');

// Setup optional nodemailer transport if SMTP env is provided, or mock transporter
let transporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Send an email notification (real or simulated)
 */
const sendEmail = async ({ to, subject, html, text }) => {
  console.log(`[EMAIL DISPATCH] To: ${to} | Subject: ${subject}`);
  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"PassHub Visitor Management" <no-reply@passhub.com>',
        to,
        subject,
        html: html || `<p>${text}</p>`,
      });
      console.log(`[EMAIL SUCCESS] Sent to ${to}`);
    } catch (err) {
      console.warn(`[EMAIL WARNING] Failed to send via SMTP to ${to}:`, err.message);
    }
  } else {
    console.log(`[SIMULATED EMAIL] Content:\n${text || html}\n----------------------------------`);
  }
};

/**
 * Send an SMS notification (real or simulated)
 */
const sendSMS = async ({ to, message }) => {
  console.log(`[SMS DISPATCH] To: ${to} | Message: "${message}"`);
  // If Twilio or another SMS gateway is configured, trigger here:
  // For standard environments, this cleanly logs and records in audit/check-log
};

/**
 * Create In-App Notification and optionally trigger Email/SMS
 */
const createNotification = async ({
  recipientId,
  title,
  message,
  type = 'system',
  link = '',
  email = null,
  phone = null,
  metadata = {},
}) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      title,
      message,
      type,
      link,
      metadata,
    });

    if (email) {
      sendEmail({
        to: email,
        subject: `PassHub Alert: ${title}`,
        text: message,
        html: `<div style="font-family:sans-serif;padding:20px;color:#1e293b;">
          <h2 style="color:#0284c7;">PassHub Visitor Management</h2>
          <h3>${title}</h3>
          <p>${message}</p>
          ${link ? `<p><a href="${link}" style="background:#0284c7;color:#fff;padding:10px 15px;border-radius:6px;text-decoration:none;">View PassHub</a></p>` : ''}
          <hr style="border:none;border-top:1px solid #e2e8f0;margin-top:20px;">
          <small style="color:#64748b;">Automated message from PassHub Security & Visitor Services.</small>
        </div>`,
      }).catch((e) => console.error(e));
    }

    if (phone) {
      sendSMS({ to: phone, message: `PassHub: ${title} - ${message}` }).catch((e) => console.error(e));
    }

    return notification;
  } catch (err) {
    console.error('Error creating notification:', err);
  }
};

module.exports = {
  sendEmail,
  sendSMS,
  createNotification,
};
