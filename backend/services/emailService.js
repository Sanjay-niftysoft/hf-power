import nodemailer from "nodemailer";
import { loginOTPTemplate } from "../templates/loginOTPTemplate.js";
import { resetOTPTemplate } from "../templates/resetOTPTemplate.js";
import { passwordChangedTemplate } from "../templates/passwordChangedTemplate.js";

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } =
    process.env;

  if (!SMTP_USER || !SMTP_PASS) {
    // Fallback stream transport when live SMTP credentials are not configured
    return nodemailer.createTransport({
      jsonTransport: true,
    });
  }

  return nodemailer.createTransport({
    host: SMTP_HOST || "smtp.gmail.com",
    port: Number(SMTP_PORT) || 587,
    secure: SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

export async function sendLoginOTPEmail({ to, name, otp }) {
  const transporter = createTransporter();
  const from =
    process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@hfpowertech.com";

  await transporter.sendMail({
    from,
    to,
    subject: "HF Power | Login Verification Code",
    html: loginOTPTemplate({ name, otp }),
  });
}

export async function sendResetOTPEmail({ to, name, otp }) {
  const transporter = createTransporter();
  const from =
    process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@hfpowertech.com";

  await transporter.sendMail({
    from,
    to,
    subject: "HF Power | Password Reset Verification",
    html: resetOTPTemplate({ name, otp }),
  });
}

export async function sendPasswordChangedEmail({ to, name }) {
  const transporter = createTransporter();
  const from =
    process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@hfpowertech.com";

  await transporter.sendMail({
    from,
    to,
    subject: "HF Power | Password Updated Successfully",
    html: passwordChangedTemplate({ name }),
  });
}
