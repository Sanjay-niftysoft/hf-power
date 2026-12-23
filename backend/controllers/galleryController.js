import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import sharp from "sharp";
import { Gallery } from "../models/Gallery.js";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads", "gallery");
const OPTIMIZED_DIR = path.join(UPLOAD_ROOT, "optimized");
const THUMB_DIR = path.join(UPLOAD_ROOT, "thumbnails");

async function ensureDirs() {
  await fs.mkdir(OPTIMIZED_DIR, { recursive: true });
  await fs.mkdir(THUMB_DIR, { recursive: true });
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function processAndSaveImage(file) {
  await ensureDirs();
  const key = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
  const optFile = `${key}.webp`;
  const thumbFile = `${key}-thumb.webp`;
  const optPath = path.join(OPTIMIZED_DIR, optFile);
  const thumbPath = path.join(THUMB_DIR, thumbFile);

  const meta = await sharp(file.buffer)
    .rotate()
    .webp({ quality: 84 })
    .toFile(optPath);

  await sharp(file.buffer)
    .rotate()
    .resize({ width: 520, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(thumbPath);

  return {
    storageKey: key,
    imageUrl: `/uploads/gallery/optimized/${optFile}`,
    thumbnailUrl: `/uploads/gallery/thumbnails/${thumbFile}`,
    imageWidth: meta.width || 0,
    imageHeight: meta.height || 0,
    fileSize: meta.size || file.size || 0,
    originalFileName: file.originalname || "",
  };
}

async function removeManagedFiles(storageKey) {
  if (!storageKey || storageKey.includes("..") || storageKey.includes("/")) return;
  await fs.rm(path.join(OPTIMIZED_DIR, `${storageKey}.webp`), { force: true });
  await fs.rm(path.join(THUMB_DIR, `${storageKey}-thumb.webp`), { force: true });
}

// Public: GET /api/gallery
export async function getPublicGallery(_req, res, next) {
  try {
    const items = await Gallery.find({ isPublished: true })
      .sort({ displayOrder: 1, createdAt: -1 })
      .select("title imageUrl thumbnailUrl altText displayOrder");

    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/gallery/stats
export async function getGalleryStats(_req, res, next) {
  try {
    const [total, published, draft] = await Promise.all([
      Gallery.countDocuments(),
      Gallery.countDocuments({ isPublished: true }),
      Gallery.countDocuments({ isPublished: false }),
    ]);

    return res.json({
      success: true,
      stats: { total, published, draft },
    });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/gallery
export async function listAdminGallery(req, res, next) {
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
          : { displayOrder: 1, createdAt: -1 };

    const items = await Gallery.find(filter).sort(sortObj);
    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/gallery/:id
export async function getGalleryById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Gallery.findById(id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Image not found." });
    }
    return res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
}

// Admin: POST /api/admin/gallery
export async function createGalleryItem(req, res, next) {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Image file is required." });
    }
    const title = String(req.body?.title || "").trim();
    if (!title) {
      return res
        .status(400)
        .json({ success: false, message: "Image title is required." });
    }

    const saved = await processAndSaveImage(req.file);
    const maxOrderDoc = await Gallery.findOne()
      .sort({ displayOrder: -1 })
      .select("displayOrder");
    const requestedOrder = Number(req.body?.displayOrder);
    const displayOrder =
      requestedOrder > 0
        ? requestedOrder
        : (maxOrderDoc?.displayOrder || 0) + 1;

    const isPublished =
      String(req.body?.isPublished ?? "true").toLowerCase() !== "false";

    const item = await Gallery.create({
      title,
      altText: String(req.body?.altText || title).trim(),
      displayOrder,
      isPublished,
      uploadedBy: req.admin?._id || null,
      ...saved,
    });

    return res.status(201).json({
      success: true,
      message: "Gallery image uploaded successfully.",
      item,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: POST /api/admin/gallery/bulk-upload
export async function bulkUploadGallery(req, res, next) {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res
        .status(400)
        .json({ success: false, message: "Please select at least one image." });
    }

    const isPublished =
      String(req.body?.isPublished ?? "true").toLowerCase() !== "false";
    let titles = [];
    try {
      titles = req.body?.titles ? JSON.parse(req.body.titles) : [];
    } catch {
      titles = [];
    }

    const maxOrderDoc = await Gallery.findOne()
      .sort({ displayOrder: -1 })
      .select("displayOrder");
    let nextOrder = (maxOrderDoc?.displayOrder || 0) + 1;

    const created = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const saved = await processAndSaveImage(file);
      const fallbackTitle = path
        .basename(file.originalname, path.extname(file.originalname))
        .replace(/[-_]+/g, " ")
        .trim();
      const title = String(titles[i] || fallbackTitle || "Gallery Image").trim();

      const item = await Gallery.create({
        title,
        altText: title,
        displayOrder: nextOrder++,
        isPublished,
        uploadedBy: req.admin?._id || null,
        ...saved,
      });
      created.push(item);
    }

    return res.status(201).json({
      success: true,
      message: `${created.length} image(s) uploaded successfully.`,
      items: created,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: PATCH /api/admin/gallery/reorder
export async function reorderGallery(req, res, next) {
  try {
    const orderedIds = req.body?.orderedIds;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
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

    if (ops.length > 0) {
      await Gallery.bulkWrite(ops);
    }

    return res.json({
      success: true,
      message: "Gallery order updated successfully.",
    });
  } catch (err) {
    next(err);
  }
}

// Admin: PUT /api/admin/gallery/:id
export async function updateGalleryItem(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const item = await Gallery.findById(id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Image not found." });
    }

    if (req.body?.title !== undefined) {
      const title = String(req.body.title).trim();
      if (!title) {
        return res
          .status(400)
          .json({ success: false, message: "Title cannot be empty." });
      }
      item.title = title;
    }
    if (req.body?.altText !== undefined) {
      item.altText = String(req.body.altText).trim();
    }
    if (req.body?.category !== undefined) {
      item.category = normalizeCategory(req.body.category);
    }
    if (req.body?.displayOrder !== undefined && Number(req.body.displayOrder) > 0) {
      item.displayOrder = Number(req.body.displayOrder);
    }
    if (req.body?.isPublished !== undefined) {
      item.isPublished =
        String(req.body.isPublished).toLowerCase() === "true" ||
        req.body.isPublished === true;
    }

    if (req.file) {
      const oldKey = item.storageKey;
      const saved = await processAndSaveImage(req.file);
      Object.assign(item, saved);
      await item.save();
      if (oldKey) await removeManagedFiles(oldKey);
    } else {
      await item.save();
    }

    return res.json({
      success: true,
      message: "Gallery image updated successfully.",
      item,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: PATCH /api/admin/gallery/:id/status
export async function toggleGalleryStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Gallery.findById(id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Image not found." });
    }

    item.isPublished =
      req.body?.isPublished !== undefined
        ? Boolean(req.body.isPublished)
        : !item.isPublished;
    await item.save();

    return res.json({
      success: true,
      message: item.isPublished ? "Image published." : "Image moved to draft.",
      item,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: DELETE /api/admin/gallery/:id
export async function deleteGalleryItem(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const deleted = await Gallery.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Image not found." });
    }

    if (deleted.storageKey) {
      await removeManagedFiles(deleted.storageKey);
    }

    return res.json({
      success: true,
      message: "Gallery image deleted successfully.",
    });
  } catch (err) {
    next(err);
  }
}
