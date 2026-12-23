import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import {
  getAdminHomeBanner,
  getPublicHomeBanner,
  updateAdminHomeBanner,
} from "../controllers/homeBannerController.js";

const router = Router();

router.get("/home-banner", getPublicHomeBanner);
router.get("/admin/home-banner", requireAuth, getAdminHomeBanner);
router.put("/admin/home-banner", requireAuth, updateAdminHomeBanner);

export default router;
