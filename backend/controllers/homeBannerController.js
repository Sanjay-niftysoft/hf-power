import mongoose from "mongoose";
import { HomepageSettings } from "../models/HomepageSettings.js";
import { Application } from "../models/Application.js";

async function getOrCreateSettings() {
  let doc = await HomepageSettings.findOne();
  if (!doc) {
    doc = await HomepageSettings.create({ homeBannerApplications: [] });
  }
  return doc;
}

function stripHtml(str = "") {
  return String(str)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function makeExcerpt(app) {
  const raw =
    stripHtml(app.shortDescription) ||
    stripHtml(app.description) ||
    stripHtml(
      Array.isArray(app.overview?.paragraphs)
        ? app.overview.paragraphs.join(" ")
        : app.overview?.description || ""
    );
  if (!raw) return "";
  const words = raw.split(/\s+/);
  if (words.length <= 42) return raw;
  return `${words.slice(0, 40).join(" ").replace(/[.,;:!?-]+$/, "")}...`;
}

function formatPublicBannerItem(app) {
  const mainObj = app.images?.find((i) => i.isMain) || app.images?.[0] || {};
  const primaryImg =
    mainObj.imageUrl || mainObj.url || app.mainImage || "";
  const thumbImg =
    mainObj.thumbnailUrl || app.thumbnailImage || primaryImg;
  const imgAlt =
    mainObj.altText || mainObj.alt || app.name || "Application";

  return {
    _id: app._id,
    name: app.name || "",
    slug: app.slug || "",
    category: app.eyebrow || app.category || "INDUCTION HEATING APPLICATIONS",
    description: makeExcerpt(app),
    image: primaryImg,
    thumbnail: thumbImg,
    imageAlt: imgAlt,
  };
}

// Public: GET /api/home-banner
export async function getPublicHomeBanner(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    const ids = (settings.homeBannerApplications || []).map(String);

    if (ids.length === 0) {
      return res.json({ success: true, items: [], count: 0 });
    }

    const apps = await Application.find({
      _id: { $in: ids },
      isPublished: true,
    })
      .select(
        "name slug eyebrow shortDescription description overview images mainImage thumbnailImage isPublished"
      )
      .lean();

    const byId = new Map(apps.map((a) => [String(a._id), a]));
    const ordered = ids
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map(formatPublicBannerItem);

    return res.json({
      success: true,
      items: ordered,
      count: ordered.length,
    });
  } catch (err) {
    return next(err);
  }
}

// Admin: GET /api/admin/home-banner
export async function getAdminHomeBanner(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    const ids = (settings.homeBannerApplications || []).map(String);

    const apps = ids.length
      ? await Application.find({ _id: { $in: ids } })
          .select("name slug isPublished images mainImage thumbnailImage")
          .lean()
      : [];

    const byId = new Map(apps.map((a) => [String(a._id), a]));
    const orderedIds = [];
    const removedIds = [];

    for (const id of ids) {
      const found = byId.get(id);
      if (found && found.isPublished) {
        orderedIds.push(id);
      } else {
        removedIds.push(id);
      }
    }

    return res.json({
      success: true,
      applicationIds: orderedIds,
      hasInvalidSelection: removedIds.length > 0,
      invalidCount: removedIds.length,
    });
  } catch (err) {
    return next(err);
  }
}

// Admin: PUT /api/admin/home-banner
export async function updateAdminHomeBanner(req, res, next) {
  try {
    const rawIds = req.body?.applicationIds;
    if (!Array.isArray(rawIds)) {
      return res.status(400).json({
        success: false,
        message: "applicationIds must be an array of 3 application IDs.",
      });
    }

    const uniqueIds = [...new Set(rawIds.map(String).filter(Boolean))];
    if (uniqueIds.length !== 3) {
      return res.status(400).json({
        success: false,
        message: "Please select exactly 3 unique published applications.",
      });
    }

    const allValidObjectIds = uniqueIds.every((id) =>
      mongoose.Types.ObjectId.isValid(id)
    );
    if (!allValidObjectIds) {
      return res.status(400).json({
        success: false,
        message: "One or more selected application IDs are invalid.",
      });
    }

    const validApps = await Application.find({
      _id: { $in: uniqueIds },
      isPublished: true,
    })
      .select("_id name")
      .lean();

    if (validApps.length !== 3) {
      return res.status(400).json({
        success: false,
        message:
          "All 3 selected applications must exist and be published.",
      });
    }

    const settings = await getOrCreateSettings();
    settings.homeBannerApplications = uniqueIds;
    await settings.save();

    return res.json({
      success: true,
      message: "Home Banner applications updated successfully.",
      applicationIds: uniqueIds,
    });
  } catch (err) {
    return next(err);
  }
}
