import mongoose from "mongoose";

const blogSettingsSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: "OUR BLOG", trim: true },
    heading: { type: String, default: "Engineering", trim: true },
    highlightedHeading: { type: String, default: "Insights", trim: true },
    description: {
      type: String,
      default:
        "Explore technical insights, industry developments and practical knowledge about induction heating and manufacturing.",
      trim: true,
    },
    featuredButtonText: { type: String, default: "Read Article", trim: true },
    showFeaturedSlider: { type: Boolean, default: true },
    articlesPerLoad: { type: Number, default: 6 },
  },
  { timestamps: true }
);

export const BlogSettings = mongoose.model("BlogSettings", blogSettingsSchema);
