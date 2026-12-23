import { AboutPage } from "../models/AboutPage.js";

async function getOrCreateAbout() {
  let doc = await AboutPage.findOne({ key: "about-us" });
  if (!doc) {
    doc = await AboutPage.create({ key: "about-us", draft: {}, published: {} });
  }
  return doc;
}

// Public: GET /api/about-us
export async function getPublicAbout(_req, res, next) {
  try {
    const doc = await getOrCreateAbout();
    return res.json({
      success: true,
      content: doc.published || {},
      updatedAt: doc.lastPublishedAt || doc.updatedAt,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: GET /api/admin/about-us
export async function getAdminAbout(_req, res, next) {
  try {
    const doc = await AboutPage.findOne({ key: "about-us" })
      .populate("updatedBy", "name email")
      .populate("publishedBy", "name email");
    if (!doc) {
      const created = await getOrCreateAbout();
      return res.json({ success: true, about: created });
    }
    return res.json({ success: true, about: doc });
  } catch (err) {
    next(err);
  }
}

// Admin: PUT /api/admin/about-us/draft
export async function updateAboutDraft(req, res, next) {
  try {
    const doc = await getOrCreateAbout();
    const draft = req.body?.draft;
    if (!draft || typeof draft !== "object") {
      return res
        .status(400)
        .json({ success: false, message: "Draft object is required." });
    }
    doc.draft = draft;
    doc.updatedBy = req.admin?._id || null;
    doc.markModified("draft");
    await doc.save();
    return res.json({
      success: true,
      message: "About Us draft saved.",
      about: doc,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: POST /api/admin/about-us/publish
export async function publishAbout(req, res, next) {
  try {
    const doc = await getOrCreateAbout();
    const nextContent =
      req.body?.draft && typeof req.body.draft === "object"
        ? req.body.draft
        : doc.draft;
    doc.draft = nextContent;
    doc.published = nextContent;
    doc.lastPublishedAt = new Date();
    doc.updatedBy = req.admin?._id || null;
    doc.publishedBy = req.admin?._id || null;
    doc.markModified("draft");
    doc.markModified("published");
    await doc.save();
    return res.json({
      success: true,
      message: "About Us page published.",
      about: doc,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: POST /api/admin/about-us/discard
export async function discardAboutDraft(req, res, next) {
  try {
    const doc = await getOrCreateAbout();
    doc.draft = doc.published || {};
    doc.updatedBy = req.admin?._id || null;
    doc.markModified("draft");
    await doc.save();
    return res.json({
      success: true,
      message: "Draft discarded and restored to last published version.",
      about: doc,
    });
  } catch (err) {
    next(err);
  }
}
