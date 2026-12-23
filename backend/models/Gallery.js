import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, default: "", trim: true },
    storageKey: { type: String, default: "", trim: true },
    altText: { type: String, default: "", trim: true },
    displayOrder: { type: Number, default: 1, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    originalFileName: { type: String, default: "" },
    fileSize: { type: Number, default: 0 },
    imageWidth: { type: Number, default: 0 },
    imageHeight: { type: Number, default: 0 },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  { timestamps: true }
);

gallerySchema.index({ title: "text" });

export const Gallery = mongoose.model("Gallery", gallerySchema);
