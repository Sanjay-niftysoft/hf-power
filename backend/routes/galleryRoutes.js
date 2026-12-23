import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadGallery } from "../middleware/uploadGallery.js";
import {
  bulkUploadGallery,
  createGalleryItem,
  deleteGalleryItem,
  getGalleryById,
  getGalleryStats,
  getPublicGallery,
  listAdminGallery,
  reorderGallery,
  toggleGalleryStatus,
  updateGalleryItem,
} from "../controllers/galleryController.js";

const router = Router();

// Public endpoint
router.get("/gallery", getPublicGallery);

// Protected admin endpoints
router.get("/admin/gallery/stats", requireAuth, getGalleryStats);
router.get("/admin/gallery", requireAuth, listAdminGallery);
router.get("/admin/gallery/:id", requireAuth, getGalleryById);
router.post(
  "/admin/gallery",
  requireAuth,
  uploadGallery.single("image"),
  createGalleryItem
);
router.post(
  "/admin/gallery/bulk-upload",
  requireAuth,
  uploadGallery.array("images", 20),
  bulkUploadGallery
);
router.patch("/admin/gallery/reorder", requireAuth, reorderGallery);
router.put(
  "/admin/gallery/:id",
  requireAuth,
  uploadGallery.single("image"),
  updateGalleryItem
);
router.patch("/admin/gallery/:id/status", requireAuth, toggleGalleryStatus);
router.delete("/admin/gallery/:id", requireAuth, deleteGalleryItem);

export default router;
