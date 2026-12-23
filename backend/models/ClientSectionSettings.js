import mongoose from "mongoose";

const clientSectionSettingsSchema = new mongoose.Schema(
  {
    heroHeading: { type: String, default: "Our Clients", trim: true },
    eyebrow: { type: String, default: "OUR CLIENTS", trim: true },
    heading: { type: String, default: "Our", trim: true },
    highlightedHeading: {
      type: String,
      default: "Valuable Clients",
      trim: true,
    },
    description: {
      type: String,
      default:
        "We work with businesses across diverse industries, providing induction heating equipment, metal melting and customised manufacturing solutions.",
      trim: true,
    },
    showCompanyNames: { type: Boolean, default: false },
    marqueeHeading: {
      type: String,
      default: "Our Valuable Clients",
      trim: true,
    },
    marqueeSpeed: { type: Number, default: 65, min: 15, max: 180 },
    pauseOnHover: { type: Boolean, default: true },
    showViewAllButton: { type: Boolean, default: true },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ClientSectionSettings = mongoose.model(
  "ClientSectionSettings",
  clientSectionSettingsSchema
);
