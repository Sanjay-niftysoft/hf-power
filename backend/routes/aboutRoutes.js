import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import {
  discardAboutDraft,
  getAdminAbout,
  getPublicAbout,
  publishAbout,
  updateAboutDraft,
} from "../controllers/aboutController.js";

const router = express.Router();

// Public
router.get("/about-us", getPublicAbout);

// Admin (protected)
router.get("/admin/about-us", requireAuth, getAdminAbout);
router.put("/admin/about-us/draft", requireAuth, updateAboutDraft);
router.post("/admin/about-us/publish", requireAuth, publishAbout);
router.post("/admin/about-us/discard", requireAuth, discardAboutDraft);

export default router;
