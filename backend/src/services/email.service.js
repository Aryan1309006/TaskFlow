const nodemailer = require("nodemailer");

let transporter;

/** Escapes dynamic text before it is inserted into HTML email content. */
const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

/**
 * Lazily creates and caches a Nodemailer SMTP transporter.
 * Reuses one connection configuration for all password-reset and invitation emails.
 * @throws {Error} If required SMTP environment variables are missing.
 */
const getTransporter = () => {
  if (transporter) {
    return transporter;
  }

  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  const port = Number(process.env.SMTP_PORT || 587);
  if (
    !SMTP_HOST ||
    !SMTP_FROM ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error(
      "Configure SMTP_HOST, SMTP_PORT, and SMTP_FROM to send email."
    );
  }

  const secure =
    process.env.SMTP_SECURE === undefined
      ? port === 465
      : process.env.SMTP_SECURE.toLowerCase() === "true";

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure,
    ...(SMTP_USER && SMTP_PASSWORD
      ? { auth: { user: SMTP_USER, pass: SMTP_PASSWORD } }
      : {}),
  });
  return transporter;
};

/**
 * Sends a password-reset link to an account email.
 * The raw token is included only in the URL; it must be sent over HTTPS/secure transport.
 * @param {string} email Recipient email address.
 * @param {string} token One-hour opaque password-reset token.
 */
const sendPasswordResetEmail = async (email, token) => {
  if (!process.env.CLIENT_URL) {
    throw new Error("Configure CLIENT_URL to create password-reset links.");
  }

  const resetUrl = new URL(
    `/reset-password/${encodeURIComponent(token)}`,
    process.env.CLIENT_URL
  ).toString();

  await getTransporter().sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Reset your TaskFlow password",
    text: `Use this link to reset your password. It expires in one hour:\n\n${resetUrl}`,
    html: `<p>Use this link to reset your password. It expires in one hour:</p><p><a href="${resetUrl}">Reset password</a></p>`,
  });
};

/**
 * Sends a workspace invitation link to an invitee.
 * Workspace names are HTML-escaped while the raw invitation token is URL-encoded.
 * @param {string} email Recipient email address.
 * @param {string} token Raw opaque invitation token.
 * @param {string} workspaceName Workspace label shown in the email.
 */
const sendInvitationEmail = async (
  email,
  token,
  workspaceName = "TaskFlow"
) => {
  if (!process.env.CLIENT_URL) {
    throw new Error("Configure CLIENT_URL to create invitation links.");
  }

  const invitationUrl = new URL(
    `/invitations/${encodeURIComponent(token)}`,
    process.env.CLIENT_URL
  ).toString();
  const safeWorkspaceName = escapeHtml(workspaceName);

  await getTransporter().sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: `Invitation to join ${workspaceName}`,
    text: `You have been invited to join ${workspaceName} on TaskFlow.\n\nOpen this link to view and accept the invitation:\n\n${invitationUrl}`,
    html: `<p>You have been invited to join <strong>${safeWorkspaceName}</strong> on TaskFlow.</p><p><a href="${invitationUrl}">View invitation</a></p>`,
  });
};

module.exports = { sendPasswordResetEmail, sendInvitationEmail };
