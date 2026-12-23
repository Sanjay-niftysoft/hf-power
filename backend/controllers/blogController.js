import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import sharp from "sharp";
import { Blog } from "../models/Blog.js";
import { BlogCategory } from "../models/BlogCategory.js";
import { BlogSettings } from "../models/BlogSettings.js";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads", "blogs");
const OPTIMIZED_DIR = path.join(UPLOAD_ROOT, "optimized");
const THUMB_DIR = path.join(UPLOAD_ROOT, "thumbnails");

async function ensureDirs() {
  await fs.mkdir(OPTIMIZED_DIR, { recursive: true });
  await fs.mkdir(THUMB_DIR, { recursive: true });
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function computeReadingStats(html = "", blocks = []) {
  const blockText = Array.isArray(blocks)
    ? blocks
        .map((b) =>
          [
            b.heading,
            b.text,
            b.description,
            ...(Array.isArray(b.paragraphs) ? b.paragraphs : []),
            ...(Array.isArray(b.items)
              ? b.items.map((it) =>
                  typeof it === "string"
                    ? it
                    : `${it.title || ""} ${it.description || ""}`
                )
              : []),
          ]
            .filter(Boolean)
            .join(" ")
        )
        .join(" ")
    : "";
  const source = blockText || String(html);
  const plain = source.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plain ? plain.split(" ").length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));
  return { wordCount, readingTime };
}

async function getOrCreateSettings() {
  let settings = await BlogSettings.findOne();
  if (!settings) settings = await BlogSettings.create({});
  return settings;
}

export async function uploadBlogMedia(req, res, next) {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No image file provided." });
    }
    await ensureDirs();
    const key = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
    const optFile = `${key}.webp`;
    const thumbFile = `${key}-thumb.webp`;

    await sharp(req.file.buffer)
      .rotate()
      .webp({ quality: 86, alphaQuality: 100 })
      .toFile(path.join(OPTIMIZED_DIR, optFile));

    await sharp(req.file.buffer)
      .rotate()
      .resize({ width: 520, withoutEnlargement: true })
      .webp({ quality: 80, alphaQuality: 100 })
      .toFile(path.join(THUMB_DIR, thumbFile));

    return res.status(201).json({
      success: true,
      storageKey: key,
      imageUrl: `/uploads/blogs/optimized/${optFile}`,
      thumbnailUrl: `/uploads/blogs/thumbnails/${thumbFile}`,
    });
  } catch (err) {
    next(err);
  }
}

// ===== PUBLIC ENDPOINTS =====
export async function listPublicBlogs(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const search = String(req.query.search || "").trim();
    const categorySlug = String(req.query.category || "").trim().toLowerCase();
    const tag = String(req.query.tag || "").trim();

    const filter = { status: "published" };
    if (categorySlug && categorySlug !== "all") {
      const cat = await BlogCategory.findOne({ slug: categorySlug });
      if (!cat) {
        return res.json({
          success: true,
          items: [],
          pagination: { page, limit, total: 0, totalPages: 1 },
        });
      }
      filter.category = cat._id;
    }
    if (tag) {
      filter.tags = new RegExp(`^${tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: rx }, { shortDescription: rx }, { tags: rx }];
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Blog.find(filter)
        .populate("category", "name slug")
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-content"),
      Blog.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getFeaturedBlogs(_req, res, next) {
  try {
    let items = await Blog.find({ status: "published", isFeatured: true })
      .populate("category", "name slug")
      .sort({ featuredOrder: 1, publishedAt: -1 })
      .limit(5)
      .select("title slug shortDescription featuredImage bannerImage category publishedAt");

    if (!items.length) {
      items = await Blog.find({ status: "published" })
        .populate("category", "name slug")
        .sort({ publishedAt: -1 })
        .limit(1)
        .select("title slug shortDescription featuredImage bannerImage category publishedAt");
    }

    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

export async function getTopPosts(_req, res, next) {
  try {
    const items = await Blog.find({ status: "published" })
      .sort({ isTopPost: -1, topPostOrder: 1, publishedAt: -1 })
      .limit(5)
      .select("title slug publishedAt");
    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

export async function getPublicBlogCategories(_req, res, next) {
  try {
    const cats = await BlogCategory.find({ isActive: true }).sort({
      displayOrder: 1,
      name: 1,
    });
    const counts = await Blog.aggregate([
      { $match: { status: "published", category: { $ne: null } } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    const items = cats.map((c) => ({
      _id: c._id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      count: countMap.get(String(c._id)) || 0,
    }));
    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

export async function getPublicBlogSettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    return res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
}

export async function getPublicBlogBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const item = await Blog.findOne({ slug, status: "published" }).populate(
      "category",
      "name slug"
    );
    if (!item) {
      return res.status(404).json({ success: false, message: "Article not found." });
    }
    return res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
}

export async function getRelatedBlogs(req, res, next) {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const current = await Blog.findOne({ slug }).select("_id category tags");
    if (!current) return res.json({ success: true, items: [] });

    const items = await Blog.find({
      _id: { $ne: current._id },
      status: "published",
      ...(current.category ? { category: current.category } : {}),
    })
      .populate("category", "name slug")
      .sort({ publishedAt: -1 })
      .limit(3)
      .select("-content");

    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

// ===== ADMIN ENDPOINTS =====
export async function getBlogStats(_req, res, next) {
  try {
    const [total, published, draft, featured] = await Promise.all([
      Blog.countDocuments(),
      Blog.countDocuments({ status: "published" }),
      Blog.countDocuments({ status: "draft" }),
      Blog.countDocuments({ isFeatured: true }),
    ]);
    return res.json({
      success: true,
      stats: { total, published, draft, featured },
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminBlogs(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limitRaw = parseInt(req.query.limit, 10);
    const limit = [5, 10, 15, 20, 50].includes(limitRaw) ? limitRaw : 10;
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim();
    const filter = {};
    if (search) {
      filter.title = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );
    }
    if (status === "published" || status === "draft") filter.status = status;

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Blog.find(filter)
        .populate("category", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-content"),
      Blog.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminBlogById(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Blog.findById(req.params.id).populate(
      "category",
      "name slug"
    );
    if (!item) {
      return res.status(404).json({ success: false, message: "Blog not found." });
    }
    return res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
}

export async function createBlog(req, res, next) {
  try {
    const body = req.body || {};
    const title = String(body.title || "").trim();
    if (!title) {
      return res.status(400).json({ success: false, message: "Title is required." });
    }
    const slug = slugify(body.slug || title);
    const exists = await Blog.findOne({ slug });
    if (exists) {
      return res
        .status(409)
        .json({ success: false, message: `Slug "${slug}" already exists.` });
    }
    const { wordCount, readingTime } = computeReadingStats(
      body.content,
      body.contentBlocks
    );
    const status = body.status === "published" ? "published" : "draft";

    const item = await Blog.create({
      ...body,
      title,
      slug,
      category: body.category && isValidObjectId(body.category) ? body.category : null,
      wordCount,
      readingTime,
      status,
      publishedAt: status === "published" ? body.publishedAt || new Date() : null,
      createdBy: req.admin?._id || null,
      updatedBy: req.admin?._id || null,
    });
    return res.status(201).json({ success: true, message: "Blog created.", item });
  } catch (err) {
    next(err);
  }
}

export async function updateBlog(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Blog.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Blog not found." });
    }
    const body = req.body || {};
    if (body.slug) {
      const nextSlug = slugify(body.slug);
      if (nextSlug !== item.slug) {
        const dup = await Blog.findOne({ slug: nextSlug, _id: { $ne: item._id } });
        if (dup) {
          return res
            .status(409)
            .json({ success: false, message: `Slug "${nextSlug}" already exists.` });
        }
        item.slug = nextSlug;
      }
    }
    const allowed = [
      "title",
      "shortDescription",
      "tags",
      "author",
      "featuredImage",
      "bannerImage",
      "content",
      "contentBlocks",
      "isFeatured",
      "featuredOrder",
      "isTopPost",
      "topPostOrder",
      "showRelatedArticles",
      "seo",
      "status",
    ];
    for (const f of allowed) {
      if (body[f] !== undefined) item[f] = body[f];
    }
    if (body.category !== undefined) {
      item.category =
        body.category && isValidObjectId(body.category) ? body.category : null;
    }
    const { wordCount, readingTime } = computeReadingStats(
      item.content,
      item.contentBlocks
    );
    item.wordCount = wordCount;
    item.readingTime = readingTime;
    if (item.status === "published" && !item.publishedAt) {
      item.publishedAt = new Date();
    }
    item.updatedBy = req.admin?._id || null;
    await item.save();
    return res.json({ success: true, message: "Blog updated.", item });
  } catch (err) {
    next(err);
  }
}

export async function toggleBlogStatus(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Blog.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Blog not found." });
    }
    item.status =
      req.body.status === "published" || req.body.status === "draft"
        ? req.body.status
        : item.status === "published"
          ? "draft"
          : "published";
    if (item.status === "published" && !item.publishedAt) {
      item.publishedAt = new Date();
    }
    await item.save();
    return res.json({
      success: true,
      message: item.status === "published" ? "Blog published." : "Moved to draft.",
      item,
    });
  } catch (err) {
    next(err);
  }
}

export async function duplicateBlog(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const orig = await Blog.findById(req.params.id).lean();
    if (!orig) {
      return res.status(404).json({ success: false, message: "Blog not found." });
    }
    delete orig._id;
    delete orig.createdAt;
    delete orig.updatedAt;
    const item = await Blog.create({
      ...orig,
      title: `${orig.title} (Copy)`,
      slug: `${orig.slug}-copy-${Date.now().toString(36)}`,
      status: "draft",
      publishedAt: null,
      isFeatured: false,
    });
    return res.status(201).json({ success: true, message: "Blog duplicated.", item });
  } catch (err) {
    next(err);
  }
}

export async function deleteBlog(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Blog.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Blog not found." });
    }
    return res.json({ success: true, message: "Blog deleted." });
  } catch (err) {
    next(err);
  }
}

// ===== CATEGORY CRUD =====
export async function listAdminCategories(_req, res, next) {
  try {
    const items = await BlogCategory.find().sort({ displayOrder: 1, name: 1 });
    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const name = String(req.body?.name || "").trim();
    if (!name) {
      return res.status(400).json({ success: false, message: "Category name is required." });
    }
    const slug = slugify(req.body?.slug || name);
    const dup = await BlogCategory.findOne({ $or: [{ name }, { slug }] });
    if (dup) {
      return res.status(409).json({ success: false, message: "Category already exists." });
    }
    const item = await BlogCategory.create({
      name,
      slug,
      description: String(req.body?.description || "").trim(),
      displayOrder: Number(req.body?.displayOrder) || 1,
      isActive: req.body?.isActive !== false,
    });
    return res.status(201).json({ success: true, message: "Category created.", item });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const count = await Blog.countDocuments({ category: req.params.id });
    if (count > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete category with existing blogs.",
      });
    }
    await BlogCategory.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: "Category deleted." });
  } catch (err) {
    next(err);
  }
}

export async function updateBlogSettings(req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    const fields = [
      "eyebrow",
      "heading",
      "highlightedHeading",
      "description",
      "featuredButtonText",
      "showFeaturedSlider",
      "articlesPerLoad",
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) settings[f] = req.body[f];
    }
    await settings.save();
    return res.json({ success: true, message: "Blog settings saved.", settings });
  } catch (err) {
    next(err);
  }
}
