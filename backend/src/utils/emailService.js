const nodemailer = require('nodemailer');
const db = require('../db');
const crypto = require('crypto');

// Create Nodemailer Transporter
// Fallback to a mock/logger if SMTP environment variables are not set
let transporter = null;
const isSmtpConfigured = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

if (isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  console.log('[EmailService] SMTP terkonfigurasi — email notifikasi & reset password aktif.');
} else {
  console.warn('[EmailService] SMTP BELUM dikonfigurasi. Fitur email (forgot-password, notifikasi) tidak akan mengirim email sampai SMTP_HOST/USER/PASS di-set.');
}

/**
 * Send an email notification to all subscribed email addresses for a specific event
 * @param {string} eventType - pendaftaran_jamaah | pencairan_komisi | pendaftaran_agen
 * @param {string} subject - Email subject
 * @param {string} htmlBody - HTML body content
 */
async function sendNotification(eventType, subject, htmlBody) {
  try {
    // Fetch active email configurations from DB
    db.all(
      `SELECT email_address, notifications FROM nwh_email_config WHERE active = 1`,
      [],
      async (err, rows) => {
        if (err || !rows || rows.length === 0) {
          console.log(`[EmailService] No active email subscribers found for event: ${eventType}`);
          return;
        }

        // Filter emails subscribed to this specific eventType
        const subscribers = rows.filter(row => {
          try {
            const events = JSON.parse(row.notifications || '[]');
            return events.includes(eventType);
          } catch (e) {
            return false;
          }
        });

        if (subscribers.length === 0) {
          console.log(`[EmailService] No subscribers interested in event: ${eventType}`);
          return;
        }

        const recipientEmails = subscribers.map(s => s.email_address).join(', ');
        const mailOptions = {
          from: process.env.SMTP_FROM || '"PT Bahana Optimal Mandiri" <noreply@bahanapartnership.com>',
          to: recipientEmails,
          subject: `[BOM NOTIF] ${subject}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; rounded: 8px;">
              <h2 style="color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">PT Bahana Optimal Mandiri</h2>
              <div style="margin-top: 20px; font-size: 16px; color: #334155; line-height: 1.6;">
                ${htmlBody}
              </div>
              <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 12px; color: #94a3b8; text-align: center;">
                Pemberitahuan sistem otomatis. Jangan membalas email ini.
              </div>
            </div>
          `
        };

        if (transporter) {
          try {
            await transporter.sendMail(mailOptions);
            console.log(`[EmailService] Notification sent successfully to: ${recipientEmails} for event: ${eventType}`);
            
            // Log to DB
            subscribers.forEach(s => {
              const logId = crypto.randomUUID();
              db.run(
                `INSERT INTO nwh_email_logs (id, recipient_email, subject, event_type, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`,
                [logId, s.email_address, subject, eventType, 'sent', null]
              );
            });
          } catch (sendErr) {
            console.error(`[EmailService] Failed to send email to ${recipientEmails}:`, sendErr.message);
            // Log failed to DB
            subscribers.forEach(s => {
              const logId = crypto.randomUUID();
              db.run(
                `INSERT INTO nwh_email_logs (id, recipient_email, subject, event_type, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`,
                [logId, s.email_address, subject, eventType, 'failed', sendErr.message]
              );
            });
          }
        } else {
          console.log(`[EmailService LOG MOCK] Sending email:`);
          console.log(`To: ${recipientEmails}`);
          console.log(`Subject: [BOM NOTIF] ${subject}`);
          console.log(`Body: ${htmlBody}`);
        }
      }
    );
  } catch (error) {
    console.error('[EmailService ERROR]', error);
  }
}

/**
 * Send a direct email to a recipient
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} htmlBody - HTML body content
 */
async function sendEmail(to, subject, htmlBody) {
  try {
    const mailOptions = {
      from: process.env.SMTP_FROM || '"PT Bahana Optimal Mandiri" <noreply@bahanapartnership.com>',
      to,
      subject,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
          <h2 style="color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">PT Bahana Optimal Mandiri</h2>
          <div style="margin-top: 20px; font-size: 16px; color: #334155; line-height: 1.6;">
            ${htmlBody}
          </div>
          <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 12px; color: #94a3b8; text-align: center;">
            Pemberitahuan sistem otomatis. Jangan membalas email ini.
          </div>
        </div>
      `
    };

    if (transporter) {
      await transporter.sendMail(mailOptions);
      console.log(`[EmailService] Email sent successfully to: ${to}`);
      
      const logId = crypto.randomUUID();
      db.run(
        `INSERT INTO nwh_email_logs (id, recipient_email, subject, event_type, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`,
        [logId, to, subject, 'direct_email', 'sent', null]
      );
      return true;
    } else {
      // (Memo 6) SMTP belum dikonfigurasi → email TIDAK benar-benar terkirim.
      // Jangan "sukses diam-diam" — beri peringatan jelas (mis. link reset password
      // tidak akan sampai ke user sampai SMTP_* di-set di environment).
      console.warn('[EmailService] SMTP BELUM DIKONFIGURASI (SMTP_HOST/USER/PASS kosong). Email TIDAK terkirim:');
      console.warn(`  To: ${to} | Subject: ${subject}`);
      return false;
    }
  } catch (error) {
    console.error('[EmailService ERROR]', error);
    const logId = crypto.randomUUID();
    db.run(
      `INSERT INTO nwh_email_logs (id, recipient_email, subject, event_type, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`,
      [logId, to, subject, 'direct_email', 'failed', error.message]
    );
    return false;
  }
}

module.exports = {
  sendNotification,
  sendEmail
};
