import "dotenv/config";
import mongoose from "mongoose";
import { Industry } from "../models/Industry.js";
import { IndustrySectionSettings } from "../models/IndustrySectionSettings.js";

const SEED_INDUSTRIES = [
  {
    title: "Automobile Industries",
    description:
      "Induction heating for hardening, tempering, shrink fitting and other auto-part applications.",
    imageUrl: "/demo/hf-power/images/industries/automobile.jpg",
    thumbnailUrl: "/demo/hf-power/images/industries/automobile.jpg",
    imageAlt: "Precision-machined automotive transmission shafts and bearings",
    iconName: "Car",
    displayOrder: 1,
    layoutType: "standard",
    isPublished: true,
  },
  {
    title: "Forging",
    description:
      "Induction heating solutions for billets, bar ends and tube swaging.",
    imageUrl: "/demo/hf-power/images/industries/forging.jpg",
    thumbnailUrl: "/demo/hf-power/images/industries/forging.jpg",
    imageAlt: "Glowing metal billet undergoing industrial induction forging",
    iconName: "Hammer",
    displayOrder: 2,
    layoutType: "standard",
    isPublished: true,
  },
  {
    title: "Machine Tool",
    description:
      "Specialized induction equipment for hardening machine beds and tool brazing applications.",
    imageUrl: "/demo/hf-power/images/industries/machine-tool.jpg",
    thumbnailUrl: "/demo/hf-power/images/industries/machine-tool.jpg",
    imageAlt: "Precision-machined industrial gears and machine tool components",
    iconName: "Settings",
    displayOrder: 3,
    layoutType: "standard",
    isPublished: true,
  },
  {
    title: "Electrical & Electronics",
    description:
      "Induction heating for silver brazing of bus bars, soldering cable ends and other electrical hardware applications.",
    imageUrl: "/demo/hf-power/images/industries/electrical-electronics.jpg",
    thumbnailUrl: "/demo/hf-power/images/industries/electrical-electronics.jpg",
    imageAlt: "Industrial electrical and electronic assemblies",
    iconName: "Cpu",
    displayOrder: 4,
    layoutType: "standard",
    isPublished: true,
  },
  {
    title: "Rubber & Plastic",
    description:
      "Induction heating equipment for extruder barrels and heating platens of rubber moulding machines.",
    imageUrl: "/demo/hf-power/images/industries/rubber-plastic.jpg",
    thumbnailUrl: "/demo/hf-power/images/industries/rubber-plastic.jpg",
    imageAlt: "Moulded rubber and plastic industrial components",
    iconName: "Layers",
    displayOrder: 5,
    layoutType: "standard",
    isPublished: true,
  },
  {
    title: "Metallurgical Laboratories",
    description:
      "Melting equipment for small metal samples, metallurgical analysis and precious metal melting applications.",
    imageUrl: "/demo/hf-power/images/industries/metallurgical-laboratories.jpg",
    thumbnailUrl: "/demo/hf-power/images/industries/metallurgical-laboratories.jpg",
    imageAlt: "Molten metal being poured from a laboratory crucible",
    iconName: "FlaskConical",
    displayOrder: 6,
    layoutType: "standard",
    isPublished: true,
  },
  {
    title: "Other Industries",
    description:
      "Induction heating solutions for forging, heat treatment of fasteners, lifting chains, farm equipment parts, resin curing, adhesive bonding and fluid heating applications.",
    imageUrl: "/demo/hf-power/images/industries/other-industries.jpg",
    thumbnailUrl: "/demo/hf-power/images/industries/other-industries.jpg",
    imageAlt: "Precision brass components and industrial fasteners",
    iconName: "Layers",
    displayOrder: 7,
    layoutType: "full-width",
    isPublished: true,
  },
];

async function run() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGO_URI / MONGODB_URI in backend .env");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const existingSettings = await IndustrySectionSettings.findOne();
  if (!existingSettings) {
    await IndustrySectionSettings.create({
      eyebrow: "OUR INDUSTRIES",
      heading: "Serving Key",
      highlightedHeading: "Manufacturing Sectors",
      isVisible: true,
    });
    console.log("Created default IndustrySectionSettings");
  } else {
    console.log("IndustrySectionSettings already exists");
  }

  let inserted = 0;
  let skipped = 0;
  for (const data of SEED_INDUSTRIES) {
    const exists = await Industry.findOne({ title: data.title });
    if (exists) {
      skipped += 1;
      continue;
    }
    await Industry.create(data);
    inserted += 1;
  }

  console.log(`Migration complete: ${inserted} inserted, ${skipped} skipped.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
