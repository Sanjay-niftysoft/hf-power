import mongoose from "mongoose";

const aboutPageSchema = new mongoose.Schema(
  {
    key: { type: String, default: "about-us", unique: true },
    draft: { type: mongoose.Schema.Types.Mixed, default: {} },
    published: { type: mongoose.Schema.Types.Mixed, default: {} },
    lastPublishedAt: { type: Date, default: null },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  { timestamps: true }
);

export const AboutPage = mongoose.model("AboutPage", aboutPageSchema);
