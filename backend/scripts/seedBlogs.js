import "dotenv/config";
import mongoose from "mongoose";
import { BlogCategory } from "../models/BlogCategory.js";
import { BlogSettings } from "../models/BlogSettings.js";

const INITIAL_CATEGORIES = [
  { name: "Induction Heating", slug: "induction-heating", displayOrder: 1 },
  { name: "Metal Melting", slug: "metal-melting", displayOrder: 2 },
  { name: "Forging", slug: "forging", displayOrder: 3 },
  { name: "Heat Treatment", slug: "heat-treatment", displayOrder: 4 },
  { name: "Technology", slug: "technology", displayOrder: 5 },
  { name: "Industry News", slug: "industry-news", displayOrder: 6 },
];

async function run() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGO_URI / MONGODB_URI");
    process.exit(1);
  }
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const existingSettings = await BlogSettings.findOne();
  if (!existingSettings) {
    await BlogSettings.create({});
    console.log("Created default BlogSettings");
  }

  let inserted = 0;
  for (const cat of INITIAL_CATEGORIES) {
    const exists = await BlogCategory.findOne({ slug: cat.slug });
    if (!exists) {
      await BlogCategory.create(cat);
      inserted += 1;
    }
  }
  console.log(`Blog categories seeded: ${inserted} inserted.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
