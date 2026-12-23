import "dotenv/config";
import mongoose from "mongoose";
import { Product } from "../models/Product.js";
import { IPSU_PRODUCT_DATA } from "../../frontend/src/data/productData.js";

const applyChanges = process.argv.includes("--apply");
const homepage = IPSU_PRODUCT_DATA.homepage;

async function run() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGO_URI / MONGODB_URI in backend .env");
  }

  await mongoose.connect(uri);
  const product = await Product.findOne({ slug: IPSU_PRODUCT_DATA.id });
  if (!product) {
    throw new Error(`Product "${IPSU_PRODUCT_DATA.id}" was not found.`);
  }

  const defaults = {
    homepageTitle: homepage.title,
    homepageDescription: homepage.description,
    homepageImage: homepage.image,
    homepageHighlights: homepage.highlights,
    homepageButtonText: homepage.buttonText,
    homepageOrder: 1,
  };
  const updates = {};
  for (const [field, value] of Object.entries(defaults)) {
    const current = product[field];
    const isEmpty =
      Array.isArray(current)
        ? current.length === 0
        : current === undefined ||
          current === null ||
          current === "" ||
          (field === "homepageOrder" && current === 0);
    if (isEmpty) updates[field] = value;
  }

  if (Object.keys(updates).length === 0) {
    console.log("IPSU homepage overrides are already populated; no changes needed.");
    return;
  }

  if (!applyChanges) {
    console.log("Dry run: would set missing IPSU homepage fields:");
    console.log(JSON.stringify(updates, null, 2));
    console.log("Run with --apply to save these changes.");
    return;
  }

  Object.assign(product, updates);
  await product.save();
  console.log(`Updated IPSU homepage fields: ${Object.keys(updates).join(", ")}`);
}

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
