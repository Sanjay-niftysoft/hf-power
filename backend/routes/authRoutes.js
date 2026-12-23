import { Router } from "express";
import {
  dashboard,
  forgotPassword,
  login,
  logout,
  me,
  refresh,
  resendLoginOTP,
  resendResetOTP,
  resetPassword,
  verifyLoginOTP,
  verifyResetOTP,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { loginLimiter, otpLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/auth/login", loginLimiter, login);
router.post("/auth/verify-login-otp", otpLimiter, verifyLoginOTP);
router.post("/auth/resend-login-otp", otpLimiter, resendLoginOTP);

router.post("/auth/forgot-password", otpLimiter, forgotPassword);
router.post("/auth/verify-reset-otp", otpLimiter, verifyResetOTP);
router.post("/auth/resend-reset-otp", otpLimiter, resendResetOTP);
router.post("/auth/reset-password", otpLimiter, resetPassword);

router.get("/auth/me", requireAuth, me);
router.post("/auth/refresh", refresh);
router.post("/auth/logout", logout);
router.get("/dashboard", requireAuth, dashboard);

export default router;
