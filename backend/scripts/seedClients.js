import "dotenv/config";
import mongoose from "mongoose";
import { Client } from "../models/Client.js";
import { ClientSectionSettings } from "../models/ClientSectionSettings.js";

const DRY_RUN = process.argv.includes("--dry-run");

const SEED_CLIENTS = [
  { companyName: "Brakes India Ltd", logoUrl: "/demo/hf-power/client/Brakes-India-Ltd.webp", websiteUrl: "https://www.brakesindia.com/" },
  { companyName: "Ceekay Daikin", logoUrl: "/demo/hf-power/client/Ceekay-Daikin.webp", websiteUrl: "https://www.exedy.co.in/" },
  { companyName: "Devgiri Forgings", logoUrl: "/demo/hf-power/client/Devgiri-Forgings.webp", websiteUrl: "https://www.devgiriforgings.com/" },
  { companyName: "Hiten Fasteners", logoUrl: "/demo/hf-power/client/Hiten-Fasteners.webp", websiteUrl: "https://www.hitenfasteners.com/" },
  { companyName: "HSI Automotives", logoUrl: "/demo/hf-power/client/HSI-Automotives.webp", websiteUrl: "https://www.hwaseung.com/" },
  { companyName: "IP Rings Ltd", logoUrl: "/demo/hf-power/client/IP-Rings-Ltd.webp", websiteUrl: "https://www.iprings.com/" },
  { companyName: "Lucas TVS", logoUrl: "/demo/hf-power/client/Lucas-TVS.webp", websiteUrl: "https://www.lucas-tvs.com/" },
  { companyName: "MM Forgings", logoUrl: "/demo/hf-power/client/MM-Forgings.webp", websiteUrl: "https://www.mmforgings.com/" },
  { companyName: "Monal Chains Limited", logoUrl: "/demo/hf-power/client/Monal-Chains-Limited.webp", websiteUrl: "https://www.monalchains.com/" },
  { companyName: "Precision Heat Treat", logoUrl: "/demo/hf-power/client/Precision-heat-treat.webp", websiteUrl: "https://www.precisionheattreat.com/" },
  { companyName: "Rane TRW", logoUrl: "/demo/hf-power/client/Rane-TRW.webp", websiteUrl: "https://ranegroup.com/" },
  { companyName: "Sisco", logoUrl: "/demo/hf-power/client/Sisco.webp", websiteUrl: "https://www.siscoindia.com/" },
  { companyName: "SPM India", logoUrl: "/demo/hf-power/client/SPM-India.webp", websiteUrl: "https://www.spmindia.com/" },
  { companyName: "Susira Industries", logoUrl: "/demo/hf-power/client/Susira-Industries.webp", websiteUrl: "https://www.susiraindustries.com/" },
  { companyName: "Tube Products", logoUrl: "/demo/hf-power/client/Tube-Products.webp", websiteUrl: "https://www.tiindia.com/" },
  { companyName: "Wipro", logoUrl: "/demo/hf-power/client/Wipro.webp", websiteUrl: "https://www.wipro.com/" },
];

async function run() {
  if (DRY_RUN) {
    console.log(`[DRY RUN] Would seed ${SEED_CLIENTS.length} clients.`);
    return;
  }

  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGO_URI / MONGODB_URI in backend .env");
    process.exit(1);
  }
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const existingSettings = await ClientSectionSettings.findOne();
  if (!existingSettings) {
    await ClientSectionSettings.create({});
    console.log("Created default ClientSectionSettings");
  }

  let inserted = 0;
  let skipped = 0;
  for (let i = 0; i < SEED_CLIENTS.length; i += 1) {
    const c = SEED_CLIENTS[i];
    const exists = await Client.findOne({ companyName: c.companyName });
    if (exists) {
      skipped += 1;
      continue;
    }
    await Client.create({
      ...c,
      thumbnailUrl: c.logoUrl,
      altText: `${c.companyName} logo`,
      displayOrder: i + 1,
      isPublished: true,
      showOnClientsPage: true,
      showInMarquee: true,
    });
    inserted += 1;
  }

  console.log(`Clients migration complete: ${inserted} inserted, ${skipped} skipped.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
