import mongoose from "mongoose";

const homepageSettingsSchema = new mongoose.Schema(
  {
    applications: {
      eyebrow: {
        type: String,
        default: "APPLICATIONS",
        trim: true,
      },
      heading: {
        type: String,
        default: "What do you need to heat?",
        trim: true,
      },
      description: {
        type: String,
        default:
          "Explore our range of induction heating applications designed for industrial manufacturing, material processing and specialised heat treatment requirements. Our equipment supports a variety of processes, from localised surface hardening to billet heating and metal melting.",
        trim: true,
      },
      initialVisibleCount: { type: Number, default: 6, min: 1 },
      viewAllButtonText: {
        type: String,
        default: "View All Applications",
        trim: true,
      },
      isVisible: { type: Boolean, default: true },
    },
    products: {
      eyebrow: { type: String, default: "FEATURED PRODUCT", trim: true },
      autoplay: { type: Boolean, default: true },
      autoplayDuration: { type: Number, default: 6000, min: 1000 },
      showNavigationControls: { type: Boolean, default: true },
      isVisible: { type: Boolean, default: true },
    },
    industries: {
      eyebrow: { type: String, default: "INDUSTRIES WE SERVE", trim: true },
      heading: {
        type: String,
        default: "Induction Heating Across Industries",
        trim: true,
      },
      description: {
        type: String,
        default:
          "Induction heating equipment engineered for automotive, forging, electrical, and metallurgical manufacturing.",
        trim: true,
      },
      viewAllButtonText: {
        type: String,
        default: "View All Industries",
        trim: true,
      },
      isVisible: { type: Boolean, default: true },
    },
    homeBannerApplications: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Application",
      },
    ],
  },
  { timestamps: true }
);

export const HomepageSettings = mongoose.model(
  "HomepageSettings",
  homepageSettingsSchema
);
