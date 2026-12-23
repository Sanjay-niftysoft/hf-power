import "dotenv/config";
import mongoose from "mongoose";
import { Product } from "../models/Product.js";
import { Application } from "../models/Application.js";
import { IPSU_PRODUCT_DATA } from "../../frontend/src/data/productData.js";
import { APPLICATIONS_BY_SLUG } from "../../frontend/src/data/applicationData.js";

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const ONLY_PRODUCTS = args.has("--products");
const ONLY_APPLICATIONS = args.has("--applications");
const SEED_PRODUCTS = ONLY_PRODUCTS || !ONLY_APPLICATIONS;
const SEED_APPLICATIONS = ONLY_APPLICATIONS || !ONLY_PRODUCTS;

function mapProduct(raw, index = 1) {
  const images = (raw.images || []).map((img, i) => ({
    imageUrl: img.src,
    thumbnailUrl: img.src,
    storageKey: "",
    title: img.caption || img.alt || raw.fullName,
    altText: img.alt || raw.fullName,
    caption: img.caption || "",
    isMain: i === 0,
    displayOrder: i + 1,
    isVisible: true,
  }));

  const moreImages = (raw.moreImages || []).map((img, i) => ({
    imageUrl: img.src,
    thumbnailUrl: img.src,
    storageKey: "",
    title: img.alt || `${raw.fullName} View ${i + 1}`,
    altText: img.alt || raw.fullName,
    caption: img.caption || "",
    isMain: false,
    displayOrder: i + 1,
    isVisible: true,
  }));

  const faqs = (raw.faqs?.items || []).map((f, i) => ({
    question: f.question,
    answer: f.answer,
    displayOrder: i + 1,
    isVisible: true,
  }));

  return {
    name: raw.fullName,
    slug: raw.id,
    eyebrow: raw.category || "POWER SUPPLY SYSTEMS",
    mainTitle: raw.titlePrefix || raw.fullName,
    highlightedTitle: raw.titleHighlight || "",
    breadcrumbTitle: raw.breadcrumbLabel || raw.fullName,
    shortDescription: raw.shortDescription || "",
    homepageTitle: raw.homepage?.title || "",
    homepageDescription: raw.homepage?.description || "",
    homepageImage: raw.homepage?.image || "",
    homepageHighlights: raw.homepage?.highlights || [],
    homepageButtonText: raw.homepage?.buttonText || "",
    homepageOrder: index,
    images,
    specificationHeading: "Technical Specifications",
    specifications: (raw.specifications || []).map((s, i) => ({
      label: s.label,
      value: s.value,
      displayOrder: i + 1,
    })),
    enquiryButton: {
      text: raw.enquiryButtonText || `Enquire about ${raw.fullName}`,
      link: "/contact-us",
      subject: `Enquiry: ${raw.fullName}`,
      isVisible: true,
    },
    overview: {
      heading: raw.overview?.heading || `${raw.fullName} – Overview`,
      paragraphs: raw.overview?.paragraphs || [],
      howItWorksHeading: raw.overview?.howItWorks?.heading || "How It Works",
      howItWorksParagraphs: raw.overview?.howItWorks?.content
        ? [raw.overview.howItWorks.content]
        : [],
      showHowItWorks: Boolean(raw.overview?.howItWorks?.content),
      highlightsHeading: raw.overview?.highlightsHeading || "Key Highlights",
      highlights: raw.overview?.highlights || [],
    },
    faqs,
    moreImages,
    seo: {
      metaTitle: `${raw.fullName} | HF Power Technologies`,
      metaDescription: raw.shortDescription || "",
      canonicalUrl: "",
      ogTitle: `${raw.fullName} | HF Power Technologies`,
      ogDescription: raw.shortDescription || "",
      ogImage: images[0]?.imageUrl || "",
    },
    showInNavigation: true,
    showOnHomepage: true,
    isFeatured: index === 1,
    displayOrder: index,
    isPublished: true,
  };
}

function mapApplication(raw, index) {
  const words = String(raw.fullName || "").split(" ");
  const highlightedTitle = words.pop() || "";
  const mainTitle = words.join(" ");

  const images = (raw.images || []).map((img, i) => ({
    imageUrl: img.src,
    thumbnailUrl: img.src,
    storageKey: "",
    title: img.caption || img.alt || raw.fullName,
    altText: img.alt || raw.fullName,
    caption: img.caption || "",
    isMain: i === 0,
    displayOrder: i + 1,
    isVisible: true,
  }));

  const specs = [
    { label: "Process Type", value: raw.category || "INDUSTRIAL HEATING", displayOrder: 1 },
    { label: "Power Range", value: raw.powerRange || "Custom", displayOrder: 2 },
    { label: "Frequency Range", value: raw.frequencyRange || "Custom", displayOrder: 3 },
  ];

  const faqs = [
    {
      question: `What is ${raw.fullName}?`,
      answer:
        raw.descriptionParagraphs?.[0] ||
        `${raw.fullName} is a precision industrial induction heating process engineered by HF Power Technologies.`,
      displayOrder: 1,
      isVisible: true,
    },
    {
      question: `What power and frequency ratings are supported for ${raw.fullName}?`,
      answer: `HF Power Technologies configures ${raw.fullName} systems with power ratings of ${raw.powerRange} and operating frequencies of ${raw.frequencyRange}, tailored to your component material and production cycle.`,
      displayOrder: 2,
      isVisible: true,
    },
    {
      question: `How can I request a quotation for ${raw.fullName}?`,
      answer: `Click the Enquire button above or call +91 86674 23855 to share your component material, dimensions, target temperature, and production requirements.`,
      displayOrder: 3,
      isVisible: true,
    },
  ];

  return {
    name: raw.fullName,
    slug: raw.id,
    eyebrow: "INDUCTION HEATING APPLICATIONS",
    mainTitle,
    highlightedTitle,
    breadcrumbTitle: raw.breadcrumbLabel || raw.fullName,
    shortDescription: raw.descriptionParagraphs?.[0] || "",
    images,
    specificationHeading: "Application Details",
    specifications: specs,
    enquiryButton: {
      text: `Enquire about ${highlightedTitle || raw.fullName}`,
      link: "/contact-us",
      subject: `Enquiry: ${raw.fullName}`,
      isVisible: true,
    },
    overview: {
      heading: `${raw.fullName} – Overview`,
      paragraphs: raw.descriptionParagraphs || [],
      howItWorksHeading: "How It Works",
      howItWorksParagraphs: [
        "HF Power’s solid-state induction power supply delivers alternating current to a custom-engineered induction coil, generating a concentrated magnetic field that heats the metal workpiece rapidly and repeatably without direct physical contact.",
      ],
      showHowItWorks: true,
      highlightsHeading: "Key Highlights",
      highlights: raw.overview?.highlights || [],
    },
    faqs,
    moreImages: images.map((img, i) => ({ ...img, displayOrder: i + 1, isMain: false })),
    seo: {
      metaTitle: `${raw.fullName} | HF Power Technologies`,
      metaDescription: raw.descriptionParagraphs?.[0] || "",
      canonicalUrl: "",
      ogTitle: `${raw.fullName} | HF Power Technologies`,
      ogDescription: raw.descriptionParagraphs?.[0] || "",
      ogImage: images[0]?.imageUrl || "",
    },
    showInNavigation: true,
    showOnHomepage: true,
    isFeatured: index <= 3,
    displayOrder: index,
    homepageOrder: index,
    isPublished: true,
  };
}

async function run() {
  const products = SEED_PRODUCTS ? [mapProduct(IPSU_PRODUCT_DATA, 1)] : [];
  const applications = SEED_APPLICATIONS
    ? Object.values(APPLICATIONS_BY_SLUG).map((app, i) =>
        mapApplication(app, i + 1)
      )
    : [];

  if (DRY_RUN) {
    console.log(`[DRY RUN] Would seed ${products.length} product(s):`);
    products.forEach((p) =>
      console.log(
        `  - ${p.name} (slug: ${p.slug}, images: ${p.images.length}, moreImages: ${p.moreImages.length}, faqs: ${p.faqs.length})`
      )
    );
    console.log(`[DRY RUN] Would seed ${applications.length} application(s):`);
    applications.forEach((a) =>
      console.log(
        `  - ${a.name} (slug: ${a.slug}, images: ${a.images.length}, faqs: ${a.faqs.length})`
      )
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

  let pInserted = 0;
  let pSkipped = 0;
  for (const p of products) {
    const exists = await Product.findOne({ slug: p.slug });
    if (exists) {
      pSkipped += 1;
      continue;
    }
    await Product.create(p);
    pInserted += 1;
  }

  let aInserted = 0;
  let aSkipped = 0;
  for (const a of applications) {
    const exists = await Application.findOne({ slug: a.slug });
    if (exists) {
      aSkipped += 1;
      continue;
    }
    await Application.create(a);
    aInserted += 1;
  }

  console.log(`Products: ${pInserted} inserted, ${pSkipped} skipped.`);
  console.log(`Applications: ${aInserted} inserted, ${aSkipped} skipped.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
