import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import sharp from "sharp";
import { ALLOWED_ICONS, Industry } from "../models/Industry.js";
import { IndustrySectionSettings } from "../models/IndustrySectionSettings.js";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads", "industries");
const OPTIMIZED_DIR = path.join(UPLOAD_ROOT, "optimized");
const THUMB_DIR = path.join(UPLOAD_ROOT, "thumbnails");

async function ensureDirs() {
  await fs.mkdir(OPTIMIZED_DIR, { recursive: true });
  await fs.mkdir(THUMB_DIR, { recursive: true });
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function normalizeIcon(name) {
  const clean = String(name || "").trim();
  return ALLOWED_ICONS.includes(clean) ? clean : "Layers";
}

function normalizeLayout(val) {
  return String(val || "").toLowerCase() === "full-width"
    ? "full-width"
    : "standard";
}

async function processAndSaveImage(file) {
  await ensureDirs();
  const key = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
  const optFile = `${key}.webp`;
  const thumbFile = `${key}-thumb.webp`;
  const optPath = path.join(OPTIMIZED_DIR, optFile);
  const thumbPath = path.join(THUMB_DIR, thumbFile);

  // WebP preserves PNG/WebP transparency cleanly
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
    imageUrl: `/uploads/industries/optimized/${optFile}`,
    thumbnailUrl: `/uploads/industries/thumbnails/${thumbFile}`,
  };
}

async function removeManagedFiles(storageKey) {
  if (!storageKey || storageKey.includes("..") || storageKey.includes("/")) return;
  await fs.rm(path.join(OPTIMIZED_DIR, `${storageKey}.webp`), { force: true });
  await fs.rm(path.join(THUMB_DIR, `${storageKey}-thumb.webp`), { force: true });
}

async function getOrCreateSettings() {
  let settings = await IndustrySectionSettings.findOne();
  if (!settings) {
    settings = await IndustrySectionSettings.create({});
  }
  return settings;
}

// Public: GET /api/industries
export async function getPublicIndustries(req, res, next) {
  try {
    const homepageOnly = req.query.placement === "homepage";
    const filter = { isPublished: true };
    if (homepageOnly) filter.showOnHomepage = { $ne: false };
    const items = await Industry.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .select(
        "title description imageUrl thumbnailUrl imageAlt iconName displayOrder layoutType showOnHomepage homepageOrder homepageDescription homepageImage isFeatured"
      );
    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

// Public: GET /api/industries/settings
export async function getPublicIndustrySettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    return res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/industries/stats
export async function getIndustryStats(_req, res, next) {
  try {
    const [total, published, draft] = await Promise.all([
      Industry.countDocuments(),
      Industry.countDocuments({ isPublished: true }),
      Industry.countDocuments({ isPublished: false }),
    ]);
    return res.json({ success: true, stats: { total, published, draft } });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/industries/settings
export async function getAdminIndustrySettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    return res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
}

// Admin: PUT /api/admin/industries/settings
export async function updateIndustrySettings(req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    if (req.body.eyebrow !== undefined) {
      settings.eyebrow = String(req.body.eyebrow).trim() || "OUR INDUSTRIES";
    }
    if (req.body.heading !== undefined) {
      settings.heading = String(req.body.heading).trim() || "Serving Key";
    }
    if (req.body.highlightedHeading !== undefined) {
      settings.highlightedHeading =
        String(req.body.highlightedHeading).trim() || "Manufacturing Sectors";
    }
    if (req.body.isVisible !== undefined) {
      settings.isVisible = Boolean(req.body.isVisible);
    }
    await settings.save();
    return res.json({
      success: true,
      message: "Section settings updated.",
      settings,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/industries
export async function listAdminIndustries(req, res, next) {
  try {
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim();
    const sort = String(req.query.sort || "order").trim();

    const filter = {};
    if (search) {
      filter.title = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );
    }
    if (status === "published") filter.isPublished = true;
    else if (status === "draft") filter.isPublished = false;

    const sortObj =
      sort === "newest"
        ? { createdAt: -1 }
        : sort === "oldest"
          ? { createdAt: 1 }
          : { displayOrder: 1, createdAt: 1 };

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limitRaw = parseInt(req.query.limit, 10);
    const limit = [5, 10, 15, 20, 50].includes(limitRaw) ? limitRaw : 10;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Industry.find(filter).sort(sortObj).skip(skip).limit(limit),
      Industry.countDocuments(filter),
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

// Admin: GET /api/admin/industries/:id
export async function getIndustryById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Industry.findById(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Industry not found." });
    }
    return res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
}

// Admin: POST /api/admin/industries
export async function createIndustry(req, res, next) {
  try {
    const title = String(req.body?.title || "").trim();
    const description = String(req.body?.description || "").trim();
    if (!title) {
      return res
        .status(400)
        .json({ success: false, message: "Industry title is required." });
    }
    if (!description) {
      return res
        .status(400)
        .json({ success: false, message: "Short description is required." });
    }
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Industry image is required." });
    }

    const saved = await processAndSaveImage(req.file);
    const maxDoc = await Industry.findOne()
      .sort({ displayOrder: -1 })
      .select("displayOrder");
    const reqOrder = Number(req.body?.displayOrder);
    const displayOrder =
      reqOrder > 0 ? reqOrder : (maxDoc?.displayOrder || 0) + 1;

    const item = await Industry.create({
      title,
      description,
      imageAlt: String(req.body?.imageAlt || title).trim(),
      iconName: normalizeIcon(req.body?.iconName),
      layoutType: normalizeLayout(req.body?.layoutType),
      displayOrder,
      showOnHomepage:
        String(req.body?.showOnHomepage ?? "true").toLowerCase() !== "false",
      homepageOrder: Number(req.body?.homepageOrder) || 0,
      homepageDescription: String(req.body?.homepageDescription || "").trim(),
      homepageImage: String(req.body?.homepageImage || "").trim(),
      isFeatured:
        String(req.body?.isFeatured ?? "false").toLowerCase() === "true",
      isPublished:
        String(req.body?.isPublished ?? "true").toLowerCase() !== "false",
      createdBy: req.admin?._id || null,
      updatedBy: req.admin?._id || null,
      ...saved,
    });

    return res.status(201).json({
      success: true,
      message: "Industry created successfully.",
      item,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: PUT /api/admin/industries/:id
export async function updateIndustry(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Industry.findById(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Industry not found." });
    }

    if (req.body.title !== undefined) {
      const t = String(req.body.title).trim();
      if (!t) {
        return res
          .status(400)
          .json({ success: false, message: "Industry title is required." });
      }
      item.title = t;
    }
    if (req.body.description !== undefined) {
      const d = String(req.body.description).trim();
      if (!d) {
        return res
          .status(400)
          .json({ success: false, message: "Description is required." });
      }
      item.description = d;
    }
    if (req.body.imageAlt !== undefined) {
      item.imageAlt = String(req.body.imageAlt).trim();
    }
    if (req.body.iconName !== undefined) {
      item.iconName = normalizeIcon(req.body.iconName);
    }
    if (req.body.layoutType !== undefined) {
      item.layoutType = normalizeLayout(req.body.layoutType);
    }
    if (req.body.showOnHomepage !== undefined) {
      item.showOnHomepage =
        String(req.body.showOnHomepage).toLowerCase() !== "false";
    }
    if (req.body.homepageOrder !== undefined) {
      item.homepageOrder = Number(req.body.homepageOrder) || 0;
    }
    if (req.body.homepageDescription !== undefined) {
      item.homepageDescription = String(req.body.homepageDescription).trim();
    }
    if (req.body.homepageImage !== undefined) {
      item.homepageImage = String(req.body.homepageImage).trim();
    }
    if (req.body.isFeatured !== undefined) {
      item.isFeatured = String(req.body.isFeatured).toLowerCase() === "true";
    }
    if (req.body.displayOrder !== undefined && Number(req.body.displayOrder) > 0) {
      item.displayOrder = Number(req.body.displayOrder);
    }
    if (req.body.isPublished !== undefined) {
      item.isPublished = String(req.body.isPublished).toLowerCase() !== "false";
    }
    item.updatedBy = req.admin?._id || null;

    let oldStorageKey = "";
    if (req.file) {
      const saved = await processAndSaveImage(req.file);
      oldStorageKey = item.storageKey;
      item.storageKey = saved.storageKey;
      item.imageUrl = saved.imageUrl;
      item.thumbnailUrl = saved.thumbnailUrl;
    }

    await item.save();

    if (oldStorageKey) {
      await removeManagedFiles(oldStorageKey);
    }

    return res.json({
      success: true,
      message: "Industry updated successfully.",
      item,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: PATCH /api/admin/industries/reorder
export async function reorderIndustries(req, res, next) {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds
      : [];
    if (!orderedIds.length) {
      return res
        .status(400)
        .json({ success: false, message: "orderedIds array is required." });
    }

    const ops = orderedIds
      .filter((id) => isValidObjectId(id))
      .map((id, idx) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { displayOrder: idx + 1 } },
        },
      }));

    if (ops.length) {
      await Industry.bulkWrite(ops);
    }

    return res.json({ success: true, message: "Display order saved." });
  } catch (err) {
    next(err);
  }
}

// Admin: PATCH /api/admin/industries/:id/status
export async function toggleIndustryStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Industry.findById(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Industry not found." });
    }

    item.isPublished =
      req.body.isPublished !== undefined
        ? Boolean(req.body.isPublished)
        : !item.isPublished;
    item.updatedBy = req.admin?._id || null;
    await item.save();

    return res.json({
      success: true,
      message: item.isPublished ? "Industry published." : "Moved to draft.",
      item,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: DELETE /api/admin/industries/:id
export async function deleteIndustry(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Industry.findByIdAndDelete(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Industry not found." });
    }

    if (item.storageKey) {
      await removeManagedFiles(item.storageKey);
    }

    return res.json({ success: true, message: "Industry deleted." });
  } catch (err) {
    next(err);
  }
}
