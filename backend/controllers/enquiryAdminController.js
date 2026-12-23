import mongoose from "mongoose";
import { Enquiry } from "../models/Enquiry.js";
import {
  getEnquiryReceiver,
  getEnquiryTransporter,
  isTestMode,
  sendEnquiryNotification,
} from "./contactController.js";
import { enquiryReplyTemplate } from "../templates/enquiryTemplates.js";

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function getEnquiryStats(_req, res, next) {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      total,
      today,
      notVisited,
      visited,
      replied,
      followUp,
      completed,
      recent,
    ] = await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ createdAt: { $gte: startOfToday } }),
      Enquiry.countDocuments({ readStatus: "not_visited" }),
      Enquiry.countDocuments({ readStatus: "visited" }),
      Enquiry.countDocuments({ "replies.0": { $exists: true } }),
      Enquiry.countDocuments({ enquiryStatus: "Follow-up" }),
      Enquiry.countDocuments({ enquiryStatus: "Completed" }),
      Enquiry.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "enquiryId name fullName companyName email phone subject readStatus enquiryStatus replies internalNotes callHistory createdAt"
        ),
    ]);

    return res.json({
      success: true,
      testMode: isTestMode(),
      testEmail: isTestMode() ? getEnquiryReceiver() : null,
      stats: { total, today, notVisited, visited, replied, followUp, completed },
      recent,
    });
  } catch (err) {
    next(err);
  }
}

export async function listEnquiries(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = [5, 10, 20, 50].includes(Number(req.query.limit))
      ? Number(req.query.limit)
      : 5;
    const search = String(req.query.search || "").trim();
    const readStatus = String(req.query.readStatus || "").trim();
    const enquiryStatus = String(req.query.enquiryStatus || "").trim();
    const dateRange = String(req.query.dateRange || "").trim();
    const repliedFilter = String(req.query.replied || "").trim();

    const filter = {};
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { enquiryId: regex },
        { name: regex },
        { fullName: regex },
        { companyName: regex },
        { email: regex },
        { phone: regex },
        { subject: regex },
      ];
    }

    if (readStatus === "not_visited" || readStatus === "visited") {
      filter.readStatus = readStatus;
    }

    if (
      ["New", "In Progress", "Follow-up", "Completed", "Closed"].includes(
        enquiryStatus
      )
    ) {
      filter.enquiryStatus = enquiryStatus;
    }

    if (repliedFilter === "true") {
      filter["replies.0"] = { $exists: true };
    }

    if (dateRange === "today") {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      filter.createdAt = { $gte: d };
    } else if (dateRange === "7d") {
      filter.createdAt = { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) };
    } else if (dateRange === "30d") {
      filter.createdAt = { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) };
    }

    const [items, total, unreadCount] = await Promise.all([
      Enquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Enquiry.countDocuments(filter),
      Enquiry.countDocuments({ readStatus: "not_visited" }),
    ]);

    return res.json({
      success: true,
      testMode: isTestMode(),
      items,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getEnquiryById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid enquiry ID." });
    }

    const enquiry = await Enquiry.findById(id).populate("viewedBy", "name email");
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    // Automatically mark as visited when opened intentionally
    const now = new Date();
    const wasNotVisited = enquiry.readStatus === "not_visited";
    enquiry.readStatus = "visited";
    enquiry.isRead = true;
    if (!enquiry.firstViewedAt) enquiry.firstViewedAt = now;
    enquiry.lastViewedAt = now;
    enquiry.viewedBy = req.admin._id;

    if (wasNotVisited) {
      enquiry.activityHistory.push({
        action: "Enquiry Viewed",
        actor: req.admin.name,
        details: "Marked as Visited",
      });
    }
    await enquiry.save();

    return res.json({
      success: true,
      testMode: isTestMode(),
      testEmail: isTestMode() ? getEnquiryReceiver() : null,
      enquiry,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateReadStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { readStatus } = req.body;
    if (!isValidObjectId(id) || !["not_visited", "visited"].includes(readStatus)) {
      return res.status(400).json({ success: false, message: "Invalid request." });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    enquiry.readStatus = readStatus;
    enquiry.isRead = readStatus === "visited";
    if (readStatus === "visited" && !enquiry.firstViewedAt) {
      enquiry.firstViewedAt = new Date();
    }
    if (readStatus === "visited") {
      enquiry.lastViewedAt = new Date();
      enquiry.viewedBy = req.admin._id;
    }

    enquiry.activityHistory.push({
      action: readStatus === "visited" ? "Marked as Visited" : "Marked as Not Visited",
      actor: req.admin.name,
    });
    await enquiry.save();

    return res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
}

export async function updateEnquiryStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { enquiryStatus } = req.body;
    const allowed = ["New", "In Progress", "Follow-up", "Completed", "Closed"];
    if (!isValidObjectId(id) || !allowed.includes(enquiryStatus)) {
      return res.status(400).json({ success: false, message: "Invalid status." });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    const prev = enquiry.enquiryStatus;
    enquiry.enquiryStatus = enquiryStatus;
    enquiry.activityHistory.push({
      action: "Status Updated",
      actor: req.admin.name,
      details: `${prev} → ${enquiryStatus}`,
    });
    await enquiry.save();

    return res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
}

export async function replyToEnquiry(req, res, next) {
  try {
    const { id } = req.params;
    const subject = String(req.body?.subject || "").trim();
    const message = String(req.body?.message || "").trim();

    if (!isValidObjectId(id) || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Subject and message are required.",
      });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    const testMode = isTestMode();
    const actualRecipient = testMode ? getEnquiryReceiver() : enquiry.email;
    const fromName = process.env.ENQUIRY_FROM_NAME || "HF Power Technologies";
    const fromEmail =
      process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@hfpowertech.com";

    const { html, text } = enquiryReplyTemplate({
      enquiryId: enquiry.enquiryId,
      subject,
      message,
      testMode,
      intendedEmail: enquiry.email,
    });

    try {
      const transporter = getEnquiryTransporter();
      await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: actualRecipient,
        subject,
        html,
        text,
      });

      enquiry.replies.push({
        adminId: req.admin._id,
        adminName: req.admin.name,
        toEmail: enquiry.email,
        actualRecipient,
        subject,
        message,
        testMode,
        status: "sent",
      });
      if (enquiry.enquiryStatus === "New") {
        enquiry.enquiryStatus = "In Progress";
      }
      enquiry.activityHistory.push({
        action: "Replied by Email",
        actor: req.admin.name,
        details: testMode
          ? `Test mode: redirected to ${actualRecipient}`
          : `Sent to ${actualRecipient}`,
      });
      await enquiry.save();

      return res.json({
        success: true,
        message: testMode
          ? `Reply sent in TEST MODE to ${actualRecipient}.`
          : `Reply sent to ${actualRecipient}.`,
        enquiry,
      });
    } catch (mailErr) {
      enquiry.replies.push({
        adminId: req.admin._id,
        adminName: req.admin.name,
        toEmail: enquiry.email,
        actualRecipient,
        subject,
        message,
        testMode,
        status: "failed",
        errorMessage: "SMTP delivery failed",
      });
      await enquiry.save();
      return res.status(502).json({
        success: false,
        message: "Failed to send reply email. Please retry.",
      });
    }
  } catch (err) {
    next(err);
  }
}

export async function addCallRecord(req, res, next) {
  try {
    const { id } = req.params;
    const outcome = String(req.body?.outcome || "").trim();
    const notes = String(req.body?.notes || "").trim();
    const allowed = [
      "Connected",
      "No Answer",
      "Busy",
      "Call Back Later",
      "Invalid Number",
    ];
    if (!isValidObjectId(id) || !allowed.includes(outcome)) {
      return res.status(400).json({ success: false, message: "Invalid call outcome." });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    enquiry.callHistory.push({
      adminId: req.admin._id,
      adminName: req.admin.name,
      outcome,
      notes,
      calledAt: new Date(),
    });
    enquiry.activityHistory.push({
      action: "Call Recorded",
      actor: req.admin.name,
      details: `${outcome}${notes ? ` — ${notes}` : ""}`,
    });
    await enquiry.save();

    return res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
}

export async function addNote(req, res, next) {
  try {
    const { id } = req.params;
    const text = String(req.body?.text || "").trim();
    if (!isValidObjectId(id) || !text) {
      return res.status(400).json({ success: false, message: "Note text is required." });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    enquiry.internalNotes.push({
      adminId: req.admin._id,
      adminName: req.admin.name,
      text,
    });
    enquiry.activityHistory.push({
      action: "Internal Note Added",
      actor: req.admin.name,
    });
    await enquiry.save();

    return res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
}

export async function updateNote(req, res, next) {
  try {
    const { id, noteId } = req.params;
    const text = String(req.body?.text || "").trim();
    if (!isValidObjectId(id) || !isValidObjectId(noteId) || !text) {
      return res.status(400).json({ success: false, message: "Invalid note update." });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    const note = enquiry.internalNotes.id(noteId);
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found." });
    }

    note.text = text;
    enquiry.activityHistory.push({
      action: "Internal Note Updated",
      actor: req.admin.name,
    });
    await enquiry.save();

    return res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
}

export async function deleteNote(req, res, next) {
  try {
    const { id, noteId } = req.params;
    if (!isValidObjectId(id) || !isValidObjectId(noteId)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    enquiry.internalNotes.pull({ _id: noteId });
    enquiry.activityHistory.push({
      action: "Internal Note Deleted",
      actor: req.admin.name,
    });
    await enquiry.save();

    return res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
}

export async function updateFollowUp(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    const { date, reason = "", notes = "", completed = false } = req.body;
    enquiry.followUp = {
      date: date ? new Date(date) : null,
      reason: String(reason).trim(),
      notes: String(notes).trim(),
      completed: Boolean(completed),
    };
    if (date && !completed) {
      enquiry.enquiryStatus = "Follow-up";
    }
    enquiry.activityHistory.push({
      action: completed ? "Follow-up Completed" : "Follow-up Scheduled",
      actor: req.admin.name,
      details: reason ? String(reason).trim() : "",
    });
    await enquiry.save();

    return res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
}

export async function retryNotification(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    enquiry.notificationAttemptCount += 1;
    try {
      await sendEnquiryNotification(enquiry);
      enquiry.emailNotificationStatus = "Sent";
      enquiry.activityHistory.push({
        action: "Notification Email Retried & Sent",
        actor: req.admin.name,
      });
      await enquiry.save();
      return res.json({ success: true, message: "Notification sent.", enquiry });
    } catch {
      enquiry.emailNotificationStatus = "Failed";
      await enquiry.save();
      return res.status(502).json({
        success: false,
        message: "SMTP retry failed.",
      });
    }
  } catch (err) {
    next(err);
  }
}

export async function deleteEnquiry(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const deleted = await Enquiry.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Enquiry not found." });
    }

    return res.json({
      success: true,
      message: "Enquiry deleted successfully.",
    });
  } catch (err) {
    next(err);
  }
}
