import mongoose from "mongoose";

export const ALLOWED_ICONS = [
  "Car",
  "Hammer",
  "Settings",
  "Factory",
  "Cpu",
  "Zap",
  "Cog",
  "Microscope",
  "FlaskConical",
  "Layers",
  "Wrench",
  "Cable",
];

const industrySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, default: "", trim: true },
    storageKey: { type: String, default: "", trim: true },
    imageAlt: { type: String, default: "", trim: true },
    iconName: {
      type: String,
      enum: ALLOWED_ICONS,
      default: "Layers",
    },
    displayOrder: { type: Number, default: 1, index: true },
    showOnHomepage: { type: Boolean, default: true },
    homepageOrder: { type: Number, default: 0 },
    homepageDescription: { type: String, default: "", trim: true },
    homepageImage: { type: String, default: "", trim: true },
    isFeatured: { type: Boolean, default: false },
    layoutType: {
      type: String,
      enum: ["standard", "full-width"],
      default: "standard",
    },
    isPublished: { type: Boolean, default: true, index: true },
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

industrySchema.index({ title: "text" });

export const Industry = mongoose.model("Industry", industrySchema);
