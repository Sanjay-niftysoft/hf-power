import mongoose from "mongoose";

const industrySectionSettingsSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: "OUR INDUSTRIES", trim: true },
    heading: { type: String, default: "Serving Key", trim: true },
    highlightedHeading: {
      type: String,
      default: "Manufacturing Sectors",
      trim: true,
    },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const IndustrySectionSettings = mongoose.model(
  "IndustrySectionSettings",
  industrySectionSettingsSchema
);
