import mongoose from "mongoose";

const imageItemSchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, default: "", trim: true },
    storageKey: { type: String, default: "", trim: true },
    title: { type: String, default: "", trim: true },
    altText: { type: String, default: "", trim: true },
    caption: { type: String, default: "", trim: true },
    isMain: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 1 },
    isVisible: { type: Boolean, default: true },
  },
  { _id: true }
);

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    displayOrder: { type: Number, default: 1 },
  },
  { _id: true }
);

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    displayOrder: { type: Number, default: 1 },
    isVisible: { type: Boolean, default: true },
  },
  { _id: true }
);

export function createCatalogSchema() {
  const schema = new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      slug: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        index: true,
      },
      eyebrow: { type: String, default: "", trim: true },
      mainTitle: { type: String, default: "", trim: true },
      highlightedTitle: { type: String, default: "", trim: true },
      breadcrumbTitle: { type: String, default: "", trim: true },
      shortDescription: { type: String, default: "", trim: true },
      images: { type: [imageItemSchema], default: [] },
      specificationHeading: {
        type: String,
        default: "Technical Specifications",
        trim: true,
      },
      specifications: { type: [specificationSchema], default: [] },
      enquiryButton: {
        text: { type: String, default: "Enquire Now", trim: true },
        link: { type: String, default: "/contact-us", trim: true },
        subject: { type: String, default: "", trim: true },
        isVisible: { type: Boolean, default: true },
      },
      overview: {
        heading: { type: String, default: "", trim: true },
        paragraphs: { type: [String], default: [] },
        howItWorksHeading: {
          type: String,
          default: "How It Works",
          trim: true,
        },
        howItWorksParagraphs: { type: [String], default: [] },
        showHowItWorks: { type: Boolean, default: true },
        highlightsHeading: {
          type: String,
          default: "Key Highlights",
          trim: true,
        },
        highlights: { type: [String], default: [] },
      },
      faqs: { type: [faqSchema], default: [] },
      moreImages: { type: [imageItemSchema], default: [] },
      seo: {
        metaTitle: { type: String, default: "", trim: true },
        metaDescription: { type: String, default: "", trim: true },
        canonicalUrl: { type: String, default: "", trim: true },
        ogTitle: { type: String, default: "", trim: true },
        ogDescription: { type: String, default: "", trim: true },
        ogImage: { type: String, default: "", trim: true },
      },
      showInNavigation: { type: Boolean, default: true },
      showOnHomepage: { type: Boolean, default: true },
      homepageOrder: { type: Number, default: 0 },
      homepageTitle: { type: String, default: "", trim: true },
      homepageDescription: { type: String, default: "", trim: true },
      homepageImage: { type: String, default: "", trim: true },
      homepageHighlights: { type: [String], default: [] },
      homepageButtonText: { type: String, default: "", trim: true },
      isFeatured: { type: Boolean, default: false },
      displayOrder: { type: Number, default: 1, index: true },
      isPublished: { type: Boolean, default: true, index: true },
      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Admin",
        default: null,
      },
      updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Admin",
        default: null,
      },
    },
    { timestamps: true }
  );

  schema.index({ name: "text" });
  return schema;
}
