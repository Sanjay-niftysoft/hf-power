import mongoose from "mongoose";

const replySchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
    adminName: { type: String, required: true },
    toEmail: { type: String, required: true },
    actualRecipient: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    testMode: { type: Boolean, default: false },
    status: { type: String, enum: ["sent", "failed"], default: "sent" },
    errorMessage: { type: String, default: "" },
  },
  { timestamps: true }
);

const callSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
    adminName: { type: String, required: true },
    outcome: {
      type: String,
      enum: ["Connected", "No Answer", "Busy", "Call Back Later", "Invalid Number"],
      required: true,
    },
    notes: { type: String, default: "", trim: true },
    calledAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const noteSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
    adminName: { type: String, required: true },
    text: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const activitySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    actor: { type: String, default: "System" },
    details: { type: String, default: "" },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const enquirySchema = new mongoose.Schema(
  {
    enquiryId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    fullName: { type: String, trim: true },
    companyName: { type: String, default: "", trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true },
    subject: { type: String, default: "", trim: true },
    message: { type: String, required: true, trim: true },
    fingerprint: { type: String, required: true, index: true },
    ipAddress: { type: String, default: "" },

    // Read tracking
    readStatus: {
      type: String,
      enum: ["not_visited", "visited"],
      default: "not_visited",
      index: true,
    },
    isRead: { type: Boolean, default: false, index: true },
    firstViewedAt: { type: Date, default: null },
    lastViewedAt: { type: Date, default: null },
    viewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null },

    // Enquiry workflow status
    enquiryStatus: {
      type: String,
      enum: ["New", "In Progress", "Follow-up", "Completed", "Closed"],
      default: "New",
      index: true,
    },

    // Email notification tracking
    emailNotificationStatus: {
      type: String,
      enum: ["Pending", "Sent", "Failed"],
      default: "Pending",
    },
    notificationAttemptCount: { type: Number, default: 0 },

    // Communication records
    replies: { type: [replySchema], default: [] },
    callHistory: { type: [callSchema], default: [] },
    internalNotes: { type: [noteSchema], default: [] },

    // Follow-up
    followUp: {
      date: { type: Date, default: null },
      reason: { type: String, default: "", trim: true },
      notes: { type: String, default: "", trim: true },
      completed: { type: Boolean, default: false },
    },

    // Activity timeline
    activityHistory: { type: [activitySchema], default: [] },
  },
  { timestamps: true }
);

export const Enquiry = mongoose.model("Enquiry", enquirySchema);
