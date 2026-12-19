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

const parseSenderAddress = (value) => {
  const configured = value?.trim();
  const address = configured?.match(/<([^<>]+)>/)?.[1]?.trim() || configured;
  return address && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(address)
    ? address
    : null;
};

const getSenderAddress = () => {
  const sender = parseSenderAddress(process.env.SMTP_FROM);
  const authenticatedSender = parseSenderAddress(process.env.SMTP_USER);

  if (!sender) {
    throw new Error("SMTP_FROM must contain a valid sender email address.");
  }
  if (
    authenticatedSender &&
    sender.toLowerCase() !== authenticatedSender.toLowerCase()
  ) {
    console.warn(
      "SMTP_FROM differs from SMTP_USER; confirm the SMTP provider authorizes this sender."
    );
  }
  return sender;
};

/**
 * Lazily creates and caches a Nodemailer SMTP transporter.
 * Reuses one connection configuration for all password-reset and invitation emails.
 * @throws {Error} If required SMTP environment variables are missing.
 */
const getTransporter = () => {
  if (transporter) {
    return transporter;
  }

  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD } = process.env;
  const port = Number(process.env.SMTP_PORT || 587);
  const host = SMTP_HOST?.trim();
  const user = SMTP_USER?.trim();
  const secureSetting = process.env.SMTP_SECURE?.toLowerCase();
  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    (secureSetting !== undefined &&
      secureSetting !== "true" &&
      secureSetting !== "false")
  ) {
    throw new Error("Configure SMTP_HOST and a valid SMTP_PORT to send email.");
  }
  if (Boolean(user) !== Boolean(SMTP_PASSWORD)) {
    throw new Error(
      "Configure both SMTP_USER and SMTP_PASSWORD for SMTP authentication."
    );
  }

  const secure =
    secureSetting === undefined ? port === 465 : secureSetting === "true";

  transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    ...(user && SMTP_PASSWORD ? { auth: { user, pass: SMTP_PASSWORD } } : {}),
  });
  return transporter;
};

const logSmtpFailure = (operation, error) => {
  console.error(`SMTP ${operation} failed`, {
    code: error.code || null,
    responseCode: error.responseCode || null,
    command: error.command || null,
  });
};

const sendEmail = async (message) => {
  try {
    await getTransporter().sendMail(message);
  } catch (error) {
    logSmtpFailure("send", error);
    if (error.responseCode === 554) {
      throw new Error(
        "SMTP provider rejected SMTP_FROM. Confirm the sender is authorized for this SMTP account."
      );
    }
    throw error;
  }
};

const verifyEmailTransport = async () => {
  getSenderAddress();
  try {
    await getTransporter().verify();
    return true;
  } catch (error) {
    logSmtpFailure("verification", error);
    throw error;
  }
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
  const sender = getSenderAddress();

  await sendEmail({
    from: { name: "TaskFlow", address: sender },
    envelope: { from: sender, to: email },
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
  const sender = getSenderAddress();

  await sendEmail({
    from: { name: "TaskFlow", address: sender },
    envelope: { from: sender, to: email },
    to: email,
    subject: `Invitation to join ${workspaceName}`,
    text: `You have been invited to join ${workspaceName} on TaskFlow.\n\nOpen this link to view and accept the invitation:\n\n${invitationUrl}`,
    html: `<p>You have been invited to join <strong>${safeWorkspaceName}</strong> on TaskFlow.</p><p><a href="${invitationUrl}">View invitation</a></p>`,
  });
};

module.exports = {
  sendPasswordResetEmail,
  sendInvitationEmail,
  verifyEmailTransport,
};
