import "dotenv/config";
import { connectDatabase } from "../config/database.js";
import { AboutPage } from "../models/AboutPage.js";
import mongoose from "mongoose";

const INITIAL_STATISTICS = [
  {
    value: 25,
    prefix: "",
    suffix: "+",
    label: "Years of Experience",
    displayOrder: 1,
    isVisible: true,
  },
  {
    value: 5,
    prefix: "",
    suffix: "",
    label: "Converter Topologies",
    displayOrder: 2,
    isVisible: true,
  },
];

async function run() {
  await connectDatabase();

  let doc = await AboutPage.findOne({ key: "about-us" });
  if (!doc) {
    doc = await AboutPage.create({
      key: "about-us",
      draft: { statistics: INITIAL_STATISTICS },
      published: { statistics: INITIAL_STATISTICS },
      lastPublishedAt: new Date(),
    });
    console.log("Created about-us document with initial statistics.");
  } else {
    let changed = false;
    // Only seed when statistics has NEVER been set (undefined/null).
    // Never recreate intentionally deleted counters (empty array []).
    if (!Array.isArray(doc.draft?.statistics)) {
      doc.draft = { ...(doc.draft || {}), statistics: INITIAL_STATISTICS };
      doc.markModified("draft");
      changed = true;
    }
    if (!Array.isArray(doc.published?.statistics)) {
      doc.published = {
        ...(doc.published || {}),
        statistics: INITIAL_STATISTICS,
      };
      doc.markModified("published");
      changed = true;
    }
    if (changed) {
      await doc.save();
      console.log("Migrated initial statistics into existing about-us document.");
    } else {
      console.log(
        `Statistics already present (draft: ${doc.draft.statistics.length}, published: ${doc.published.statistics.length}). No changes made.`
      );
    }
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
