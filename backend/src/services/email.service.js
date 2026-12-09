const nodemailer = require("nodemailer");

let transporter;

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

module.exports = { sendPasswordResetEmail };
