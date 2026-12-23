import { HomepageSettings } from "../models/HomepageSettings.js";

async function getOrCreateSettings() {
  let settings = await HomepageSettings.findOne();
  if (!settings) settings = await HomepageSettings.create({});
  return settings;
}

export async function getHomepageSettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    return res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
}

export async function updateHomepageSettings(req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    const body = req.body || {};
    const stringFields = {
      applications: ["eyebrow", "heading", "description", "viewAllButtonText"],
      products: ["eyebrow"],
      industries: ["eyebrow", "heading", "description", "viewAllButtonText"],
    };
    const booleanFields = {
      applications: ["isVisible"],
      products: ["autoplay", "showNavigationControls", "isVisible"],
      industries: ["isVisible"],
    };
    for (const section of ["applications", "products", "industries"]) {
      if (!body[section] || typeof body[section] !== "object") continue;
      const current = settings[section];
      for (const field of stringFields[section]) {
        if (typeof body[section][field] === "string") {
          current[field] = body[section][field].trim();
        }
      }
      for (const field of booleanFields[section]) {
        if (body[section][field] !== undefined) {
          current[field] =
            body[section][field] === true ||
            String(body[section][field]).toLowerCase() === "true";
        }
      }
      const numberFields = {
        applications: ["initialVisibleCount"],
        products: ["autoplayDuration"],
        industries: [],
      }[section];
      for (const field of numberFields) {
        if (body[section][field] === undefined) continue;
        const value = Number(body[section][field]);
        if (!Number.isFinite(value)) continue;
        current[field] =
          field === "autoplayDuration"
            ? Math.max(1000, Math.min(60000, value))
            : Math.max(1, Math.min(20, value));
      }
    }
    await settings.save();
    return res.json({
      success: true,
      message: "Homepage section settings updated.",
      settings,
    });
  } catch (err) {
    next(err);
  }
}
