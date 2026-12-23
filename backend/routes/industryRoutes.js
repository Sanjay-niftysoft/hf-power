import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadIndustryImage } from "../middleware/uploadIndustry.js";
import {
  createIndustry,
  deleteIndustry,
  getAdminIndustrySettings,
  getIndustryById,
  getIndustryStats,
  getPublicIndustries,
  getPublicIndustrySettings,
  listAdminIndustries,
  reorderIndustries,
  toggleIndustryStatus,
  updateIndustry,
  updateIndustrySettings,
} from "../controllers/industryController.js";

const router = express.Router();

// Public
router.get("/industries", getPublicIndustries);
router.get("/industries/settings", getPublicIndustrySettings);

// Admin (protected)
router.get("/admin/industries/stats", requireAuth, getIndustryStats);
router.get("/admin/industries/settings", requireAuth, getAdminIndustrySettings);
router.put("/admin/industries/settings", requireAuth, updateIndustrySettings);
router.patch("/admin/industries/reorder", requireAuth, reorderIndustries);
router.get("/admin/industries", requireAuth, listAdminIndustries);
router.get("/admin/industries/:id", requireAuth, getIndustryById);
router.post(
  "/admin/industries",
  requireAuth,
  uploadIndustryImage.single("image"),
  createIndustry
);
router.put(
  "/admin/industries/:id",
  requireAuth,
  uploadIndustryImage.single("image"),
  updateIndustry
);
router.patch("/admin/industries/:id/status", requireAuth, toggleIndustryStatus);
router.delete("/admin/industries/:id", requireAuth, deleteIndustry);

export default router;
