import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    shortDescription: { type: String, default: "", trim: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BlogCategory",
      default: null,
      index: true,
    },
    tags: { type: [String], default: [] },
    author: {
      name: { type: String, default: "HF Power Technologies", trim: true },
      avatar: { type: String, default: "", trim: true },
    },
    featuredImage: {
      imageUrl: { type: String, default: "", trim: true },
      thumbnailUrl: { type: String, default: "", trim: true },
      storageKey: { type: String, default: "", trim: true },
      altText: { type: String, default: "", trim: true },
      caption: { type: String, default: "", trim: true },
    },
    bannerImage: {
      imageUrl: { type: String, default: "", trim: true },
      storageKey: { type: String, default: "", trim: true },
      altText: { type: String, default: "", trim: true },
    },
    content: { type: String, default: "" },
    contentBlocks: { type: [mongoose.Schema.Types.Mixed], default: [] },
    readingTime: { type: Number, default: 1 },
    wordCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    featuredOrder: { type: Number, default: 0 },
    isTopPost: { type: Boolean, default: false },
    topPostOrder: { type: Number, default: 0 },
    showRelatedArticles: { type: Boolean, default: true },
    seo: {
      metaTitle: { type: String, default: "", trim: true },
      metaDescription: { type: String, default: "", trim: true },
      focusKeyword: { type: String, default: "", trim: true },
      canonicalUrl: { type: String, default: "", trim: true },
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    publishedAt: { type: Date, default: null, index: true },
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

blogSchema.index({ title: "text", shortDescription: "text", tags: "text" });

export const Blog = mongoose.model("Blog", blogSchema);
