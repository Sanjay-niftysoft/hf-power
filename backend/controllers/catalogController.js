import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import sharp from "sharp";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads", "catalog");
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

export async function processCatalogImage(file) {
  await ensureDirs();
  const key = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
  const optFile = `${key}.webp`;
  const thumbFile = `${key}-thumb.webp`;
  const optPath = path.join(OPTIMIZED_DIR, optFile);
  const thumbPath = path.join(THUMB_DIR, thumbFile);

  await sharp(file.buffer)
    .rotate()
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(optPath);

  await sharp(file.buffer)
    .rotate()
    .resize({ width: 420, withoutEnlargement: true })
    .webp({ quality: 80, alphaQuality: 100 })
    .toFile(thumbPath);

  return {
    storageKey: key,
    imageUrl: `/uploads/catalog/optimized/${optFile}`,
    thumbnailUrl: `/uploads/catalog/thumbnails/${thumbFile}`,
  };
}

export async function uploadCatalogMedia(req, res, next) {
  try {
    const files = req.files || (req.file ? [req.file] : []);
    if (!files.length) {
      return res
        .status(400)
        .json({ success: false, message: "No image file provided." });
    }
    const uploaded = [];
    for (const file of files) {
      const saved = await processCatalogImage(file);
      uploaded.push({
        ...saved,
        title: path
          .basename(file.originalname, path.extname(file.originalname))
          .replace(/[-_]+/g, " ")
          .trim(),
        altText: "",
      });
    }
    return res.status(201).json({ success: true, files: uploaded });
  } catch (err) {
    next(err);
  }
}

export function createCatalogController(Model, label = "Record") {
  return {
    // Public: GET /api/products or /api/applications
    async listPublic(req, res, next) {
      try {
        const homepageOnly = req.query.placement === "homepage";
        const filter = { isPublished: true };
        if (homepageOnly) filter.showOnHomepage = { $ne: false };

        const selection = homepageOnly
          ? "name slug eyebrow mainTitle highlightedTitle shortDescription images specificationHeading specifications enquiryButton overview.highlights showOnHomepage isFeatured displayOrder homepageOrder homepageTitle homepageDescription homepageImage homepageHighlights homepageButtonText"
          : "name slug eyebrow mainTitle highlightedTitle breadcrumbTitle shortDescription images showInNavigation showOnHomepage isFeatured displayOrder specificationHeading specifications enquiryButton";
        const items = await Model.find(filter)
          .sort({ displayOrder: 1, createdAt: 1 })
          .select(selection);
        return res.json({ success: true, items });
      } catch (err) {
        next(err);
      }
    },

    // Public: GET /api/products/:slug or /api/applications/:slug
    async getPublicBySlug(req, res, next) {
      try {
        const slug = String(req.params.slug || "").trim().toLowerCase();
        const item = await Model.findOne({ slug, isPublished: true });
        if (!item) {
          return res
            .status(404)
            .json({ success: false, message: `${label} not found.` });
        }
        return res.json({ success: true, item });
      } catch (err) {
        next(err);
      }
    },

    // Admin: GET /api/admin/products or /api/admin/applications
    async listAdmin(req, res, next) {
      try {
        const search = String(req.query.search || "").trim();
        const status = String(req.query.status || "").trim();
        const filter = {};
        if (search) {
          filter.name = new RegExp(
            search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            "i"
          );
        }
        if (status === "published") filter.isPublished = true;
        else if (status === "draft") filter.isPublished = false;

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limitRaw = parseInt(req.query.limit, 10);
        const limit = [5, 10, 15, 20, 50].includes(limitRaw) ? limitRaw : 10;
        const skip = (page - 1) * limit;

        const [items, filteredTotal, total, published, draft] =
          await Promise.all([
            Model.find(filter)
              .sort({ displayOrder: 1, createdAt: 1 })
              .skip(skip)
              .limit(limit),
            Model.countDocuments(filter),
            Model.countDocuments(),
            Model.countDocuments({ isPublished: true }),
            Model.countDocuments({ isPublished: false }),
          ]);

        return res.json({
          success: true,
          items,
          stats: { total, published, draft },
          pagination: {
            page,
            limit,
            total: filteredTotal,
            totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
          },
        });
      } catch (err) {
        next(err);
      }
    },

    // Admin: GET /api/admin/products/:id
    async getAdminById(req, res, next) {
      try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
          return res
            .status(400)
            .json({ success: false, message: "Invalid ID." });
        }
        const item = await Model.findById(id);
        if (!item) {
          return res
            .status(404)
            .json({ success: false, message: `${label} not found.` });
        }
        return res.json({ success: true, item });
      } catch (err) {
        next(err);
      }
    },

    // Admin: POST /api/admin/products
    async create(req, res, next) {
      try {
        const body = req.body || {};
        const name = String(body.name || "").trim();
        if (!name) {
          return res
            .status(400)
            .json({ success: false, message: `${label} name is required.` });
        }
        const slug = slugify(body.slug || name);
        if (!slug) {
          return res
            .status(400)
            .json({ success: false, message: "Valid URL slug is required." });
        }
        const dup = await Model.findOne({ slug });
        if (dup) {
          return res.status(409).json({
            success: false,
            message: `Slug "${slug}" is already in use.`,
          });
        }

        const maxDoc = await Model.findOne()
          .sort({ displayOrder: -1 })
          .select("displayOrder");
        const displayOrder =
          Number(body.displayOrder) > 0
            ? Number(body.displayOrder)
            : (maxDoc?.displayOrder || 0) + 1;

        const item = await Model.create({
          ...body,
          name,
          slug,
          displayOrder,
          createdBy: req.admin?._id || null,
          updatedBy: req.admin?._id || null,
        });

        return res.status(201).json({
          success: true,
          message: `${label} created successfully.`,
          item,
        });
      } catch (err) {
        next(err);
      }
    },

    // Admin: PUT /api/admin/products/:id
    async update(req, res, next) {
      try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
          return res
            .status(400)
            .json({ success: false, message: "Invalid ID." });
        }
        const item = await Model.findById(id);
        if (!item) {
          return res
            .status(404)
            .json({ success: false, message: `${label} not found.` });
        }

        const body = req.body || {};
        if (body.slug !== undefined) {
          const nextSlug = slugify(body.slug || body.name || item.name);
          if (nextSlug !== item.slug) {
            const dup = await Model.findOne({ slug: nextSlug, _id: { $ne: id } });
            if (dup) {
              return res.status(409).json({
                success: false,
                message: `Slug "${nextSlug}" is already in use.`,
              });
            }
            item.slug = nextSlug;
          }
        }

        const allowedFields = [
          "name",
          "eyebrow",
          "mainTitle",
          "highlightedTitle",
          "breadcrumbTitle",
          "shortDescription",
          "images",
          "specificationHeading",
          "specifications",
          "enquiryButton",
          "overview",
          "faqs",
          "moreImages",
          "seo",
          "showInNavigation",
          "showOnHomepage",
          "homepageOrder",
          "homepageTitle",
          "homepageDescription",
          "homepageImage",
          "homepageHighlights",
          "homepageButtonText",
          "isFeatured",
          "displayOrder",
          "isPublished",
        ];

        for (const field of allowedFields) {
          if (body[field] !== undefined) {
            item[field] = body[field];
          }
        }
        item.updatedBy = req.admin?._id || null;
        await item.save();

        return res.json({
          success: true,
          message: `${label} updated successfully.`,
          item,
        });
      } catch (err) {
        next(err);
      }
    },

    // Admin: PATCH /api/admin/products/reorder
    async reorder(req, res, next) {
      try {
        const orderedIds = Array.isArray(req.body?.orderedIds)
          ? req.body.orderedIds
          : [];
        const ops = orderedIds
          .filter((id) => isValidObjectId(id))
          .map((id, idx) => ({
            updateOne: {
              filter: { _id: id },
              update: { $set: { displayOrder: idx + 1 } },
            },
          }));
        if (ops.length) await Model.bulkWrite(ops);
        return res.json({ success: true, message: "Display order saved." });
      } catch (err) {
        next(err);
      }
    },

    // Admin: PATCH /api/admin/products/:id/status
    async toggleStatus(req, res, next) {
      try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
          return res
            .status(400)
            .json({ success: false, message: "Invalid ID." });
        }
        const item = await Model.findById(id);
        if (!item) {
          return res
            .status(404)
            .json({ success: false, message: `${label} not found.` });
        }
        item.isPublished =
          req.body.isPublished !== undefined
            ? Boolean(req.body.isPublished)
            : !item.isPublished;
        item.updatedBy = req.admin?._id || null;
        await item.save();
        return res.json({
          success: true,
          message: item.isPublished
            ? `${label} published.`
            : `${label} moved to draft.`,
          item,
        });
      } catch (err) {
        next(err);
      }
    },

    // Admin: POST /api/admin/products/:id/duplicate
    async duplicate(req, res, next) {
      try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
          return res
            .status(400)
            .json({ success: false, message: "Invalid ID." });
        }
        const original = await Model.findById(id).lean();
        if (!original) {
          return res
            .status(404)
            .json({ success: false, message: `${label} not found.` });
        }
        delete original._id;
        delete original.createdAt;
        delete original.updatedAt;
        const copySlug = `${original.slug}-copy-${Date.now().toString(36)}`;
        const maxDoc = await Model.findOne()
          .sort({ displayOrder: -1 })
          .select("displayOrder");
        const item = await Model.create({
          ...original,
          name: `${original.name} (Copy)`,
          slug: copySlug,
          isPublished: false,
          displayOrder: (maxDoc?.displayOrder || 0) + 1,
          createdBy: req.admin?._id || null,
          updatedBy: req.admin?._id || null,
        });
        return res.status(201).json({
          success: true,
          message: `${label} duplicated as draft.`,
          item,
        });
      } catch (err) {
        next(err);
      }
    },

    // Admin: DELETE /api/admin/products/:id
    async remove(req, res, next) {
      try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
          return res
            .status(400)
            .json({ success: false, message: "Invalid ID." });
        }
        const item = await Model.findByIdAndDelete(id);
        if (!item) {
          return res
            .status(404)
            .json({ success: false, message: `${label} not found.` });
        }
        return res.json({ success: true, message: `${label} deleted.` });
      } catch (err) {
        next(err);
      }
    },
  };
}
