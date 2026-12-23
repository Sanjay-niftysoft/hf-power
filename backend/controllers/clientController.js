import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import sharp from "sharp";
import { Client } from "../models/Client.js";
import { ClientSectionSettings } from "../models/ClientSectionSettings.js";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads", "clients");
const OPTIMIZED_DIR = path.join(UPLOAD_ROOT, "optimized");
const THUMB_DIR = path.join(UPLOAD_ROOT, "thumbnails");

async function ensureDirs() {
  await fs.mkdir(OPTIMIZED_DIR, { recursive: true });
  await fs.mkdir(THUMB_DIR, { recursive: true });
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function sanitizeUrl(url) {
  const clean = String(url || "").trim();
  if (!clean) return "";
  try {
    const parsed = new URL(clean);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
    return "";
  } catch {
    return "";
  }
}

async function processAndSaveLogo(file) {
  await ensureDirs();
  const key = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
  const optFile = `${key}.webp`;
  const thumbFile = `${key}-thumb.webp`;
  const optPath = path.join(OPTIMIZED_DIR, optFile);
  const thumbPath = path.join(THUMB_DIR, thumbFile);

  await sharp(file.buffer)
    .rotate()
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(optPath);

  await sharp(file.buffer)
    .rotate()
    .resize({ width: 320, withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 100 })
    .toFile(thumbPath);

  return {
    storageKey: key,
    logoUrl: `/uploads/clients/optimized/${optFile}`,
    thumbnailUrl: `/uploads/clients/thumbnails/${thumbFile}`,
  };
}

async function removeManagedFiles(storageKey) {
  if (!storageKey || storageKey.includes("..") || storageKey.includes("/")) return;
  await fs.rm(path.join(OPTIMIZED_DIR, `${storageKey}.webp`), { force: true });
  await fs.rm(path.join(THUMB_DIR, `${storageKey}-thumb.webp`), { force: true });
}

async function getOrCreateSettings() {
  let settings = await ClientSectionSettings.findOne();
  if (!settings) {
    settings = await ClientSectionSettings.create({});
  }
  return settings;
}

// Public: GET /api/clients?placement=page|marquee
export async function getPublicClients(req, res, next) {
  try {
    const filter = { isPublished: true };
    const placement = String(req.query.placement || "").trim().toLowerCase();
    if (placement === "page") filter.showOnClientsPage = true;
    else if (placement === "marquee") filter.showInMarquee = true;

    const items = await Client.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .select(
        "companyName logoUrl thumbnailUrl websiteUrl altText displayOrder showOnClientsPage showInMarquee"
      );
    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

// Public: GET /api/clients/settings
export async function getPublicClientSettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    return res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/clients/stats
export async function getClientStats(_req, res, next) {
  try {
    const [total, published, draft, pageCount, marqueeCount] =
      await Promise.all([
        Client.countDocuments(),
        Client.countDocuments({ isPublished: true }),
        Client.countDocuments({ isPublished: false }),
        Client.countDocuments({ showOnClientsPage: true }),
        Client.countDocuments({ showInMarquee: true }),
      ]);
    return res.json({
      success: true,
      stats: { total, published, draft, pageCount, marqueeCount },
    });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/clients/settings
export async function getAdminClientSettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    return res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
}

// Admin: PUT /api/admin/clients/settings
export async function updateClientSettings(req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    const fields = [
      "heroHeading",
      "eyebrow",
      "heading",
      "highlightedHeading",
      "description",
      "showCompanyNames",
      "marqueeHeading",
      "marqueeSpeed",
      "pauseOnHover",
      "showViewAllButton",
      "isVisible",
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) settings[f] = req.body[f];
    }
    await settings.save();
    return res.json({
      success: true,
      message: "Clients settings updated.",
      settings,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/clients?page=1&limit=10
export async function listAdminClients(req, res, next) {
  try {
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim();
    const filter = {};
    if (search) {
      filter.companyName = new RegExp(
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

    const [items, total] = await Promise.all([
      Client.find(filter)
        .sort({ displayOrder: 1, createdAt: 1 })
        .skip(skip)
        .limit(limit),
      Client.countDocuments(filter),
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

// Admin: POST /api/admin/clients
export async function createClient(req, res, next) {
  try {
    const companyName = String(req.body?.companyName || "").trim();
    if (!companyName) {
      return res
        .status(400)
        .json({ success: false, message: "Company name is required." });
    }
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Client logo is required." });
    }

    const saved = await processAndSaveLogo(req.file);
    const maxDoc = await Client.findOne()
      .sort({ displayOrder: -1 })
      .select("displayOrder");
    const displayOrder =
      Number(req.body?.displayOrder) > 0
        ? Number(req.body.displayOrder)
        : (maxDoc?.displayOrder || 0) + 1;

    const item = await Client.create({
      companyName,
      websiteUrl: sanitizeUrl(req.body?.websiteUrl),
      altText: String(req.body?.altText || companyName).trim(),
      displayOrder,
      isPublished:
        String(req.body?.isPublished ?? "true").toLowerCase() !== "false",
      showOnClientsPage:
        String(req.body?.showOnClientsPage ?? "true").toLowerCase() !== "false",
      showInMarquee:
        String(req.body?.showInMarquee ?? "true").toLowerCase() !== "false",
      createdBy: req.admin?._id || null,
      updatedBy: req.admin?._id || null,
      ...saved,
    });

    return res
      .status(201)
      .json({ success: true, message: "Client added.", item });
  } catch (err) {
    next(err);
  }
}

// Admin: PUT /api/admin/clients/:id
export async function updateClient(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Client.findById(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found." });
    }

    if (req.body.companyName !== undefined) {
      const name = String(req.body.companyName).trim();
      if (!name) {
        return res
          .status(400)
          .json({ success: false, message: "Company name is required." });
      }
      item.companyName = name;
    }
    if (req.body.websiteUrl !== undefined) {
      item.websiteUrl = sanitizeUrl(req.body.websiteUrl);
    }
    if (req.body.altText !== undefined) {
      item.altText = String(req.body.altText).trim();
    }
    if (
      req.body.displayOrder !== undefined &&
      Number(req.body.displayOrder) > 0
    ) {
      item.displayOrder = Number(req.body.displayOrder);
    }
    if (req.body.isPublished !== undefined) {
      item.isPublished = String(req.body.isPublished).toLowerCase() !== "false";
    }
    if (req.body.showOnClientsPage !== undefined) {
      item.showOnClientsPage =
        String(req.body.showOnClientsPage).toLowerCase() !== "false";
    }
    if (req.body.showInMarquee !== undefined) {
      item.showInMarquee =
        String(req.body.showInMarquee).toLowerCase() !== "false";
    }
    item.updatedBy = req.admin?._id || null;

    let oldStorageKey = "";
    if (req.file) {
      const saved = await processAndSaveLogo(req.file);
      oldStorageKey = item.storageKey;
      item.storageKey = saved.storageKey;
      item.logoUrl = saved.logoUrl;
      item.thumbnailUrl = saved.thumbnailUrl;
    }

    await item.save();
    if (oldStorageKey) await removeManagedFiles(oldStorageKey);

    return res.json({ success: true, message: "Client updated.", item });
  } catch (err) {
    next(err);
  }
}

// Admin: PATCH /api/admin/clients/reorder
export async function reorderClients(req, res, next) {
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
    if (ops.length) await Client.bulkWrite(ops);
    return res.json({ success: true, message: "Display order saved." });
  } catch (err) {
    next(err);
  }
}

// Admin: PATCH /api/admin/clients/:id/status
export async function toggleClientStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Client.findById(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found." });
    }
    item.isPublished =
      req.body.isPublished !== undefined
        ? Boolean(req.body.isPublished)
        : !item.isPublished;
    await item.save();
    return res.json({
      success: true,
      message: item.isPublished ? "Client published." : "Moved to draft.",
      item,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: PATCH /api/admin/clients/:id/visibility
export async function updateClientVisibility(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Client.findById(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found." });
    }
    if (req.body.showOnClientsPage !== undefined) {
      item.showOnClientsPage = Boolean(req.body.showOnClientsPage);
    }
    if (req.body.showInMarquee !== undefined) {
      item.showInMarquee = Boolean(req.body.showInMarquee);
    }
    await item.save();
    return res.json({ success: true, message: "Visibility updated.", item });
  } catch (err) {
    next(err);
  }
}

// Admin: DELETE /api/admin/clients/:id
export async function deleteClient(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }
    const item = await Client.findByIdAndDelete(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found." });
    }
    if (item.storageKey) await removeManagedFiles(item.storageKey);
    return res.json({ success: true, message: "Client deleted." });
  } catch (err) {
    next(err);
  }
}
