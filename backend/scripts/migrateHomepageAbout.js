import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { AboutPage } from "../models/AboutPage.js";

const DEFAULT_STATS = [
  {
    id: "stat-exp",
    value: 25,
    prefix: "",
    suffix: "+",
    label: "Years of Experience",
    displayOrder: 1,
    isVisible: true,
    showOnAbout: true,
    minimumDigits: 2,
    enableAnimation: true,
  },
  {
    id: "stat-est",
    value: 2000,
    prefix: "",
    suffix: "",
    label: "Year Established",
    displayOrder: 2,
    isVisible: true,
    showOnAbout: false,
    minimumDigits: 4,
    enableAnimation: false,
  },
  {
    id: "stat-top",
    value: 5,
    prefix: "",
    suffix: "",
    label: "Power Converter Topologies",
    displayOrder: 3,
    isVisible: true,
    showOnAbout: true,
    minimumDigits: 2,
    enableAnimation: true,
  },
  {
    id: "stat-ind",
    value: 6,
    prefix: "",
    suffix: "",
    label: "Industries Featured",
    displayOrder: 4,
    isVisible: true,
    showOnAbout: false,
    minimumDigits: 2,
    enableAnimation: true,
  },
];

const DEFAULT_HOMEPAGE_ABOUT = {
  eyebrow: "ABOUT HF POWER",
  heading: "HF Power Technologies",
  paragraphs: [
    "Since 2000, we've designed and built industrial induction heating equipment and power converters for manufacturers.",
    "Our engineers work with manufacturers to develop and test systems for heat treatment, forging, melting and brazing.",
  ],
  buttonText: "Discover Our Company",
  buttonLink: "/about-us",
  isActive: true,
  featuredStatisticId: "stat-exp",
  selectedStatisticIds: ["stat-exp", "stat-est", "stat-top", "stat-ind"],
};

async function ensureSection(section = {}) {
  const existingStats = Array.isArray(section.statistics)
    ? section.statistics
    : [];

  let nextStats = existingStats.map((s, idx) => ({
    ...s,
    id: s.id || `stat-${idx + 1}`,
    minimumDigits: s.minimumDigits ?? (String(s.value || "").length >= 4 ? 4 : 2),
    enableAnimation: s.enableAnimation !== false,
    showOnAbout: s.showOnAbout !== false,
    isVisible: s.isVisible !== false,
    displayOrder: s.displayOrder ?? idx + 1,
  }));

  if (nextStats.length === 0) {
    nextStats = DEFAULT_STATS;
  } else {
    // Ensure homepage-only stats exist once if not present
    const hasYear = nextStats.some((s) =>
      String(s.label || "").toLowerCase().includes("established")
    );
    if (!hasYear) {
      nextStats.push({
        id: "stat-est",
        value: 2000,
        prefix: "",
        suffix: "",
        label: "Year Established",
        displayOrder: nextStats.length + 1,
        isVisible: true,
        showOnAbout: false,
        minimumDigits: 4,
        enableAnimation: false,
      });
    }
    const hasInd = nextStats.some((s) =>
      String(s.label || "").toLowerCase().includes("industries")
    );
    if (!hasInd) {
      nextStats.push({
        id: "stat-ind",
        value: 6,
        prefix: "",
        suffix: "",
        label: "Industries Featured",
        displayOrder: nextStats.length + 1,
        isVisible: true,
        showOnAbout: false,
        minimumDigits: 2,
        enableAnimation: true,
      });
    }
  }

  const homepageAbout = section.homepageAbout
    ? section.homepageAbout
    : {
        ...DEFAULT_HOMEPAGE_ABOUT,
        featuredStatisticId: nextStats[0]?.id || "stat-exp",
        selectedStatisticIds: nextStats.slice(0, 4).map((s) => s.id),
      };

  return {
    ...section,
    statistics: nextStats,
    homepageAbout,
  };
}

async function run() {
  await connectDatabase();
  let doc = await AboutPage.findOne({ key: "about-us" });
  if (!doc) {
    const initial = await ensureSection({});
    doc = await AboutPage.create({
      key: "about-us",
      draft: initial,
      published: initial,
      lastPublishedAt: new Date(),
    });
    console.log("Created about-us document with homepageAbout.");
  } else {
    doc.draft = await ensureSection(doc.draft);
    doc.published = await ensureSection(doc.published);
    doc.markModified("draft");
    doc.markModified("published");
    await doc.save();
    console.log(
      "Updated about-us document. Stats:",
      doc.published.statistics.length,
      "| Homepage selected:",
      doc.published.homepageAbout.selectedStatisticIds.length
    );
  }
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
