import "dotenv/config";
import mongoose from "mongoose";
import { Gallery } from "../models/Gallery.js";
import { galleryImages } from "../../frontend/src/data/galleryData.js";

async function migrate() {
  const uri =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hf_power_admin";
  await mongoose.connect(uri);

  let inserted = 0;
  let skipped = 0;

  for (let i = 0; i < galleryImages.length; i += 1) {
    const img = galleryImages[i];
    const exists = await Gallery.findOne({ imageUrl: img.image });
    if (exists) {
      skipped += 1;
      continue;
    }

    const cat =
      String(img.category || "").toLowerCase() === "applications"
        ? "Applications"
        : "Equipment";

    await Gallery.create({
      title: img.title || `Gallery Image ${i + 1}`,
      imageUrl: img.image,
      thumbnailUrl: img.image,
      altText: img.alt || img.title || "HF Power Technologies",
      category: cat,
      displayOrder: i + 1,
      isPublished: true,
    });
    inserted += 1;
  }

  console.log(`Migration complete. Inserted: ${inserted}, Skipped: ${skipped}`);
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
