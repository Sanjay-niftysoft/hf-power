import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { Enquiry } from "../models/Enquiry.js";
import { getNextEnquiryId } from "../models/Counter.js";
import { enquiryNotificationTemplate } from "../templates/enquiryTemplates.js";

function isString(val) {
  return typeof val === "string";
}

function hasSuspiciousSpam(message) {
  const urlMatches = message.match(/https?:\/\/|www\./gi) || [];
  if (urlMatches.length > 4) return true;
  if (/(.)\1{14,}/.test(message)) return true;
  return false;
}

export function getEnquiryTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } =
    process.env;
  if (SMTP_USER && SMTP_PASS) {
    return nodemailer.createTransport({
      host: SMTP_HOST || "smtp.gmail.com",
      port: Number(SMTP_PORT) || 587,
      secure: SMTP_SECURE === "true",
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return nodemailer.createTransport({ jsonTransport: true });
}

export function isTestMode() {
  return String(process.env.ENQUIRY_TEST_MODE ?? "true").toLowerCase() === "true";
}

export function getEnquiryReceiver() {
  if (isTestMode()) {
    return process.env.ENQUIRY_TEST_EMAIL || "sanjay@niftysoft.in";
  }
  return (
    process.env.ENQUIRY_RECEIVER_EMAIL ||
    process.env.EMAIL_FROM ||
    "sanjay@niftysoft.in"
  );
}

export async function sendEnquiryNotification(enquiry) {
  const transporter = getEnquiryTransporter();
  const fromName = process.env.ENQUIRY_FROM_NAME || "HF Power Technologies";
  const fromEmail =
    process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@hfpowertech.com";
  const to = getEnquiryReceiver();
  const replyTo = isTestMode() ? to : enquiry.email;
  const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
  const dashboardUrl = `${frontendUrl}/demo/hf-power/admin/enquiries/${enquiry._id}`;

  const { html, text } = enquiryNotificationTemplate(enquiry, dashboardUrl);

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    replyTo,
    subject: `New Enquiry | HF Power Technologies | ${enquiry.enquiryId}`,
    html,
    text,
  });
}

export async function submitContactEnquiry(req, res, next) {
  try {
    // 1. Honeypot check
    if (req.body?.website_url && String(req.body.website_url).trim() !== "") {
      return res.status(400).json({
        success: false,
        message: "Unable to process submission.",
      });
    }

    const rawName = req.body?.fullName ?? req.body?.name;
    const rawCompany = req.body?.companyName ?? "";
    const rawEmail = req.body?.email;
    const rawPhone = req.body?.phone;
    const rawSubject = req.body?.subject ?? req.body?.applicationType ?? "";
    const rawMessage = req.body?.message;

    if (
      !isString(rawName) ||
      !isString(rawCompany) ||
      !isString(rawEmail) ||
      !isString(rawPhone) ||
      !isString(rawSubject) ||
      !isString(rawMessage)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid input data types.",
      });
    }

    const name = rawName.trim();
    const companyName = rawCompany.trim();
    const email = rawEmail.trim().toLowerCase();
    const phone = rawPhone.trim();
    const subject = rawSubject.trim();
    const message = rawMessage.trim();

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters.",
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }
    if (!/^[+\d\s()-]{7,20}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number.",
      });
    }
    if (companyName.length > 150 || subject.length > 200) {
      return res.status(400).json({
        success: false,
        message: "Company name or subject exceeds maximum length.",
      });
    }
    if (message.length < 10 || message.length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Message must be between 10 and 3000 characters.",
      });
    }
    if (hasSuspiciousSpam(message)) {
      return res.status(400).json({
        success: false,
        message: "Your message was flagged as potential spam.",
      });
    }

    // 2. Duplicate submission prevention (5 min window)
    const dupWindowMs =
      Number(process.env.CONTACT_DUPLICATE_WINDOW_MS) || 5 * 60 * 1000;
    const normalizedPhone = phone.replace(/[^\d+]/g, "");
    const fingerprint = crypto
      .createHash("sha256")
      .update(`${email}|${normalizedPhone}|${message.toLowerCase()}`)
      .digest("hex");

    const recentDuplicate = await Enquiry.findOne({
      fingerprint,
      createdAt: { $gt: new Date(Date.now() - dupWindowMs) },
    });

    if (recentDuplicate) {
      return res.status(409).json({
        success: false,
        message: "Your enquiry has already been received.",
      });
    }

    const enquiryId = await getNextEnquiryId();

    const enquiry = await Enquiry.create({
      enquiryId,
      name,
      fullName: name,
      companyName,
      email,
      phone,
      subject,
      message,
      fingerprint,
      ipAddress: req.ip || "",
      readStatus: "not_visited",
      isRead: false,
      enquiryStatus: "New",
      emailNotificationStatus: "Pending",
      notificationAttemptCount: 1,
      activityHistory: [
        {
          action: "Enquiry Submitted",
          actor: name,
          details: `Submitted via website contact form (${enquiryId})`,
        },
      ],
    });

    // Send notification without losing enquiry if SMTP fails
    try {
      await sendEnquiryNotification(enquiry);
      enquiry.emailNotificationStatus = "Sent";
      enquiry.activityHistory.push({
        action: "Notification Email Sent",
        actor: "System",
        details: isTestMode()
          ? `Sent to test email (${getEnquiryReceiver()})`
          : `Sent to ${getEnquiryReceiver()}`,
      });
      await enquiry.save();
    } catch (mailErr) {
      enquiry.emailNotificationStatus = "Failed";
      enquiry.activityHistory.push({
        action: "Notification Email Failed",
        actor: "System",
        details: "SMTP delivery failed. Retry available in dashboard.",
      });
      await enquiry.save();
    }

    return res.status(201).json({
      success: true,
      enquiryId: enquiry.enquiryId,
      message:
        "Thank you for contacting HF Power Technologies. Your enquiry has been submitted successfully. Our team will contact you shortly.",
    });
  } catch (err) {
    next(err);
  }
}
