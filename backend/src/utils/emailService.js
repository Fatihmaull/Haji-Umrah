const db = require('../db');
const crypto = require('crypto');

// Kirim email lewat Resend HTTP API (bukan SMTP via nodemailer).
//
// Alasan: banyak platform PaaS (termasuk Railway) memblokir port SMTP standar
// (25/465/587) secara default sebagai proteksi anti-spam pada koneksi keluar.
// Ini menyebabkan sendMail() nodemailer gagal dengan "connection timeout"
// walau kredensial & domain sudah benar (dikonfirmasi lewat testing langsung:
// port 587 dan 465 dua-duanya timeout dari Railway, padahal sukses dari mesin
// lokal tanpa pembatasan port). HTTP API Resend berjalan di atas HTTPS (port
// 443) yang tidak pernah diblokir, karena port itu juga dipakai aplikasi ini
// sendiri untuk berfungsi sama sekali.
//
// SMTP_PASS dipakai sebagai Resend API key (nilai yang sama persis dengan
// yang dipakai sebagai SMTP_PASS sebelumnya -- tidak perlu variabel baru).
const RESEND_API_URL = 'https://api.resend.com/emails';
const isEmailConfigured = !!process.env.SMTP_PASS;

if (isEmailConfigured) {
  console.log('[EmailService] Resend API terkonfigurasi — email notifikasi & reset password aktif.');
} else {
  console.warn('[EmailService] SMTP_PASS BELUM di-set. Fitur email (forgot-password, notifikasi) tidak akan mengirim email sampai SMTP_PASS di-set.');
}

function wrapHtml(htmlBody) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
      <h2 style="color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">PT Bahana Optimal Mandiri</h2>
      <div style="margin-top: 20px; font-size: 16px; color: #334155; line-height: 1.6;">
        ${htmlBody}
      </div>
      <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 12px; color: #94a3b8; text-align: center;">
        Pemberitahuan sistem otomatis. Jangan membalas email ini.
      </div>
    </div>
  `;
}

/**
 * Kirim satu email lewat Resend HTTP API.
 * @param {string|string[]} to
 * @returns {Promise<{ok: boolean, id?: string, error?: string}>}
 */
async function callResendApi(to, subject, htmlBody) {
  if (!isEmailConfigured) {
    return { ok: false, error: 'SMTP_PASS belum dikonfigurasi' };
  }
  try {
    const res = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.SMTP_PASS}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.SMTP_FROM || '"PT Bahana Optimal Mandiri" <noreply@bahanapartnership.com>',
        to,
        subject,
        html: wrapHtml(htmlBody)
      })
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: body.message || `HTTP ${res.status}` };
    }
    return { ok: true, id: body.id };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

/**
 * Send an email notification to all subscribed email addresses for a specific event
 * @param {string} eventType - pendaftaran_jamaah | pencairan_komisi | pendaftaran_agen
 * @param {string} subject - Email subject
 * @param {string} htmlBody - HTML body content
 */
async function sendNotification(eventType, subject, htmlBody) {
  try {
    db.all(
      `SELECT email_address, notifications FROM nwh_email_config WHERE active = 1`,
      [],
      async (err, rows) => {
        if (err || !rows || rows.length === 0) {
          console.log(`[EmailService] No active email subscribers found for event: ${eventType}`);
          return;
        }

        const subscribers = rows.filter((row) => {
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

        const recipientEmails = subscribers.map((s) => s.email_address);
        const fullSubject = `[BOM NOTIF] ${subject}`;
        const result = await callResendApi(recipientEmails, fullSubject, htmlBody);

        if (result.ok) {
          console.log(`[EmailService] Notification sent successfully to: ${recipientEmails.join(', ')} for event: ${eventType}`);
        } else {
          console.error(`[EmailService] Failed to send email to ${recipientEmails.join(', ')}:`, result.error);
        }

        subscribers.forEach((s) => {
          const logId = crypto.randomUUID();
          db.run(
            `INSERT INTO nwh_email_logs (id, recipient_email, subject, event_type, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`,
            [logId, s.email_address, subject, eventType, result.ok ? 'sent' : 'failed', result.ok ? null : result.error]
          );
        });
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
  const result = await callResendApi(to, subject, htmlBody);

  if (result.ok) {
    console.log(`[EmailService] Email sent successfully to: ${to}`);
    const logId = crypto.randomUUID();
    db.run(
      `INSERT INTO nwh_email_logs (id, recipient_email, subject, event_type, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`,
      [logId, to, subject, 'direct_email', 'sent', null]
    );
    return true;
  }

  if (!isEmailConfigured) {
    // (Memo 6) SMTP_PASS belum dikonfigurasi -> email TIDAK benar-benar terkirim.
    // Jangan "sukses diam-diam" -- beri peringatan jelas, jangan tulis log DB
    // (tidak ada percobaan pengiriman nyata yang terjadi).
    console.warn('[EmailService] SMTP_PASS BELUM DIKONFIGURASI. Email TIDAK terkirim:');
    console.warn(`  To: ${to} | Subject: ${subject}`);
    return false;
  }

  console.error('[EmailService ERROR]', result.error);
  const logId = crypto.randomUUID();
  db.run(
    `INSERT INTO nwh_email_logs (id, recipient_email, subject, event_type, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`,
    [logId, to, subject, 'direct_email', 'failed', result.error]
  );
  return false;
}

module.exports = {
  sendNotification,
  sendEmail
};
