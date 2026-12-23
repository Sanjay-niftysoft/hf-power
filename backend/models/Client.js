import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    logoUrl: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, default: "", trim: true },
    storageKey: { type: String, default: "", trim: true },
    websiteUrl: { type: String, default: "", trim: true },
    altText: { type: String, default: "", trim: true },
    displayOrder: { type: Number, default: 1, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    showOnClientsPage: { type: Boolean, default: true, index: true },
    showInMarquee: { type: Boolean, default: true, index: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  { timestamps: true }
);

clientSchema.index({ companyName: "text" });

export const Client = mongoose.model("Client", clientSchema);
