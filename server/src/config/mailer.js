const nodemailer = require('nodemailer');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Creates a mailer from SMTP settings. When SMTP_HOST is not configured the
// mailer is disabled: messages are not sent and no error is raised, so the
// server runs without production credentials.
function createMailer(config) {
  const { smtp, appBaseUrl } = config;
  const enabled = Boolean(smtp.host);
  const log = config.nodeEnv === 'test' ? { info() {}, error() {} } : console;
  const transporter = enabled
    ? nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
    })
    : null;

  async function send({ to, subject, text, html }) {
    if (!enabled) {
      log.info(`[mail] SMTP is not configured; skipped "${subject}" email to ${to}.`);
      return { skipped: true };
    }
    try {
      await transporter.sendMail({ from: smtp.from, to, subject, text, html });
      return { skipped: false };
    } catch (err) {
      log.error(`[mail] Failed to send "${subject}" email:`, err.message);
      return { skipped: false, error: true };
    }
  }

  return {
    enabled,
    sendVerificationEmail(email, token) {
      const link = `${appBaseUrl}/#/auth/confirmed-email?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`;
      return send({
        to: email,
        subject: 'Confirm your Survey Client App registration',
        text: `Welcome to Survey Client App!\n\nConfirm your email address: ${link}\n\nIf you did not create this account you can ignore this message.`,
        html: `<p>Welcome to Survey Client App!</p><p>Please confirm your email address by clicking the link below.</p><p><a href="${escapeHtml(link)}">Confirm email</a></p><p>If you did not create this account you can ignore this message.</p>`,
      });
    },
    sendPasswordResetEmail(email, token) {
      const link = `${appBaseUrl}/#/auth/reset-password?token=${encodeURIComponent(token)}`;
      return send({
        to: email,
        subject: 'Reset your Survey Client App password',
        text: `A password reset was requested for your account.\n\nReset your password: ${link}\n\nThis link expires in one hour. If you did not request it, ignore this message.`,
        html: `<p>A password reset was requested for your account.</p><p><a href="${escapeHtml(link)}">Reset password</a></p><p>This link expires in one hour. If you did not request it, ignore this message.</p>`,
      });
    },
  };
}

module.exports = { createMailer };
