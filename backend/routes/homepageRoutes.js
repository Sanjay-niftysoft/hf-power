import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import {
  getHomepageSettings,
  updateHomepageSettings,
} from "../controllers/homepageController.js";

const router = express.Router();

router.get("/homepage/settings", getHomepageSettings);
router.get("/admin/homepage/settings", requireAuth, getHomepageSettings);
router.put("/admin/homepage/settings", requireAuth, updateHomepageSettings);

export default router;
