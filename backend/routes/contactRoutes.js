import { Router } from "express";
import { submitContactEnquiry } from "../controllers/contactController.js";
import { contactLimiter } from "../middleware/rateLimiter.js";
import { verifyTurnstile } from "../middleware/verifyTurnstile.js";

const router = Router();

router.post("/contact", contactLimiter, verifyTurnstile, submitContactEnquiry);
router.post("/enquiries", contactLimiter, verifyTurnstile, submitContactEnquiry);

export default router;
