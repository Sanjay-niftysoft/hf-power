import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { getDashboardOverview } from "../controllers/dashboardController.js";

const router = Router();

router.use(requireAuth);
router.get("/admin/dashboard/overview", getDashboardOverview);

export default router;
