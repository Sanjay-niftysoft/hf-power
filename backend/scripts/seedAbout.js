import "dotenv/config";
import mongoose from "mongoose";
import { AboutPage } from "../models/AboutPage.js";
import { faqLeftColumn, faqRightColumn } from "../../frontend/src/data/faqData.js";

const DRY_RUN = process.argv.includes("--dry-run");

const SEED_ABOUT_CONTENT = {
  hero: {
    title: "About",
    highlightedTitle: "Us",
    isVisible: true,
  },
  whoWeAre: {
    eyebrow: "WHO WE ARE",
    heading: "Engineering Heat.",
    highlightedHeading: "Delivering Precision.",
    paragraphs: [
      "Established in 2000 in Chennai, HF Power Technologies specializes in the design and manufacture of industrial induction heating equipment and melting furnaces.",
      "We also provide in-house metal melting, processing, and custom component manufacturing services tailored to customer requirements.",
    ],
    images: [
      { imageUrl: "/demo/hf-power/gallery/imgi_136_PS-Series-Power-Converter-1-495x400.jpg", altText: "HF Power PS-Series Converter", displayOrder: 1 },
      { imageUrl: "/demo/hf-power/gallery/imgi_134_PS-Series-Power-Converter-2-433x400.jpg", altText: "Induction Heating System", displayOrder: 2 },
      { imageUrl: "/demo/hf-power/gallery/imgi_132_PS-Series-Power-Converter-3-495x375.jpg", altText: "Industrial Power Supply", displayOrder: 3 },
    ],
    isVisible: true,
  },
  statistics: [
    { value: 25, prefix: "", suffix: "+", label: "Years of Experience", displayOrder: 1, isVisible: true },
    { value: 5, prefix: "", suffix: "", label: "Converter Topologies", displayOrder: 2, isVisible: true },
  ],
  howWeWork: {
    eyebrow: "HOW WE WORK",
    heading: "From Concept to",
    highlightedHeading: "Commissioning.",
    description: "Our structured engineering workflow ensures reliable induction heating solutions tailored to your component and production goals.",
    steps: [
      { icon: "Search", title: "Understand", description: "Application requirements", displayOrder: 1, isVisible: true },
      { icon: "Cpu", title: "Engineer", description: "Solution and converter selection", displayOrder: 2, isVisible: true },
      { icon: "Wrench", title: "Develop", description: "Equipment development", displayOrder: 3, isVisible: true },
      { icon: "FlaskConical", title: "Validate", description: "Laboratory testing", displayOrder: 4, isVisible: true },
      { icon: "CheckCircle2", title: "Deliver", description: "Industrial implementation", displayOrder: 5, isVisible: true },
    ],
    isVisible: true,
  },
  purpose: {
    eyebrow: "OUR PURPOSE",
    vision: {
      title: "Our Vision",
      description: "To be a trusted partner in industrial induction heating technology through precision engineering and continuous innovation.",
      secondaryDescription: "Empowering manufacturing industries with energy-efficient, reliable thermal processing solutions.",
      isVisible: true,
    },
    mission: {
      title: "Our Mission",
      description: "To design, manufacture, and supply robust induction heating equipment while offering dependable metal melting and processing services.",
      secondaryDescription: "Committed to application validation, technical excellence, and responsive customer support.",
      isVisible: true,
    },
    isVisible: true,
  },
  quality: {
    eyebrow: "QUALITY & ENGINEERING EXCELLENCE",
    heading: "Built for Industrial",
    highlightedHeading: "Precision.",
    description: "Every system is engineered for repeatable performance and continuous industrial operation.",
    features: [
      {
        icon: "Cpu",
        title: "Precision Power Control",
        description: "Solid-state IGBT and SiC MOSFET converter topologies engineered for stable frequency, repeatable output, and high thermal efficiency.",
        displayOrder: 1,
        isVisible: true,
      },
      {
        icon: "Compass",
        title: "Application-Specific Coils",
        description: "Custom induction coil geometries designed around your workpiece dimensions, material properties, and targeted heating zones.",
        displayOrder: 2,
        isVisible: true,
      },
      {
        icon: "FlaskConical",
        title: "Laboratory Process Validation",
        description: "Dedicated Chennai testing facility to run component trials, verify heating profiles, and optimize system parameters before production.",
        displayOrder: 3,
        isVisible: true,
      },
      {
        icon: "ShieldCheck",
        title: "Industrial Durability",
        description: "Built for continuous shop-floor operation across automotive, forging, machine tool, electrical, and metallurgical environments.",
        displayOrder: 4,
        isVisible: true,
      },
    ],
    isVisible: true,
  },
  faqSection: {
    eyebrow: "FREQUENTLY ASKED QUESTIONS",
    heading: "Frequently Asked Questions",
    items: [...faqLeftColumn, ...faqRightColumn].map((f, i) => ({
      question: f.question,
      answer: f.answer,
      displayOrder: i + 1,
      isPublished: true,
    })),
    isVisible: true,
  },
  cta: {
    useGlobalCTA: true,
    eyebrow: "PROJECT ENQUIRIES",
    heading: "Have an industrial heating challenge?",
    buttonText: "Enquire About Services & Equipment",
    isVisible: true,
  },
  clients: {
    heading: "Our Valuable Clients",
    showViewAllButton: true,
    isVisible: true,
  },
  seo: {
    metaTitle: "About Us | HF Power Technologies – Industrial Induction Heating",
    metaDescription:
      "Learn about HF Power Technologies, established in 2000 in Chennai. Specialists in industrial induction heating equipment, five power converter topologies, and application testing.",
  },
};

async function run() {
  if (DRY_RUN) {
    console.log(
      `[DRY RUN] Would seed AboutPage with ${SEED_ABOUT_CONTENT.faqSection.items.length} FAQs, ${SEED_ABOUT_CONTENT.quality.features.length} quality features, and ${SEED_ABOUT_CONTENT.howWeWork.steps.length} workflow steps.`
    );
    return;
  }

  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGO_URI / MONGODB_URI in backend .env");
    process.exit(1);
  }
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const existing = await AboutPage.findOne({ key: "about-us" });
  if (existing) {
    console.log("AboutPage already exists. Skipping to preserve admin edits.");
  } else {
    await AboutPage.create({
      key: "about-us",
      draft: SEED_ABOUT_CONTENT,
      published: SEED_ABOUT_CONTENT,
      lastPublishedAt: new Date(),
    });
    console.log(
      `Seeded AboutPage (${SEED_ABOUT_CONTENT.faqSection.items.length} FAQs, ${SEED_ABOUT_CONTENT.quality.features.length} features, ${SEED_ABOUT_CONTENT.howWeWork.steps.length} steps).`
    );
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
