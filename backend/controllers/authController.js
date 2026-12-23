import bcrypt from "bcrypt";
import { Admin } from "../models/Admin.js";
import { OTP } from "../models/OTP.js";
import { Session } from "../models/Session.js";
import { ResetToken } from "../models/ResetToken.js";
import {
  generateChallengeId,
  generateSixDigitOTP,
  hashOTP,
} from "../utils/generateOTP.js";
import {
  generateOpaqueToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/generateToken.js";
import {
  sendLoginOTPEmail,
  sendPasswordChangedEmail,
  sendResetOTPEmail,
} from "../services/emailService.js";

const OTP_EXPIRY_MS =
  (Number(process.env.OTP_EXPIRY_MINUTES) || 5) * 60 * 1000;
const RESET_TOKEN_EXPIRY_MS =
  (Number(process.env.RESET_TOKEN_EXPIRY_MINUTES) || 10) * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function cookieOptions(maxAgeMs) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge: maxAgeMs,
    path: "/",
  };
}

function maskEmail(email) {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(local.length - 2, 4))}@${domain}`;
}

export async function login(req, res, next) {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid email or password." });
    }

    const admin = await Admin.findOne({ email });
    if (!admin || !admin.isActive) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    // Invalidate any previous unconsumed LOGIN OTPs for this admin
    await OTP.updateMany(
      { adminId: admin._id, purpose: "LOGIN", consumedAt: null },
      { $set: { consumedAt: new Date() } }
    );

    const challengeId = generateChallengeId();
    const otp = generateSixDigitOTP();
    const otpHash = hashOTP(otp, challengeId);
    const now = Date.now();

    await OTP.create({
      adminId: admin._id,
      challengeId,
      otpHash,
      purpose: "LOGIN",
      expiresAt: new Date(now + OTP_EXPIRY_MS),
      resendAvailableAt: new Date(now + RESEND_COOLDOWN_MS),
    });

    await sendLoginOTPEmail({ to: admin.email, name: admin.name, otp });

    return res.status(200).json({
      success: true,
      message: "Verification code sent to your registered email.",
      challengeId,
      maskedEmail: maskEmail(admin.email),
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyLoginOTP(req, res, next) {
  try {
    const challengeId = String(req.body?.challengeId || "").trim();
    const otp = String(req.body?.otp || "").trim();

    if (!challengeId || !/^\d{6}$/.test(otp)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid verification code." });
    }

    const record = await OTP.findOne({
      challengeId,
      purpose: "LOGIN",
      consumedAt: null,
    });

    if (!record) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid verification code." });
    }

    if (record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new code.",
      });
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: "Maximum verification attempts exceeded. Please log in again.",
      });
    }

    const expectedHash = hashOTP(otp, challengeId);
    if (expectedHash !== record.otpHash) {
      await OTP.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      return res
        .status(400)
        .json({ success: false, message: "Invalid verification code." });
    }

    // Atomic single-use consumption
    const consumed = await OTP.findOneAndUpdate(
      { _id: record._id, consumedAt: null },
      { $set: { consumedAt: new Date() } },
      { new: true }
    );

    if (!consumed) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid verification code." });
    }

    const admin = await Admin.findById(record.adminId);
    if (!admin || !admin.isActive) {
      return res
        .status(401)
        .json({ success: false, message: "Account is inactive." });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const accessToken = signAccessToken({
      sub: admin._id.toString(),
      role: admin.role,
    });
    const refreshToken = signRefreshToken({
      sub: admin._id.toString(),
    });

    await Session.create({
      adminId: admin._id,
      refreshTokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    res.cookie("hf_access_token", accessToken, cookieOptions(15 * 60 * 1000));
    res.cookie(
      "hf_refresh_token",
      refreshToken,
      cookieOptions(7 * 24 * 60 * 60 * 1000)
    );

    return res.status(200).json({
      success: true,
      message: "Verification completed successfully",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLogin: admin.lastLogin,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function resendLoginOTP(req, res, next) {
  try {
    const challengeId = String(req.body?.challengeId || "").trim();
    if (!challengeId) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid request." });
    }

    const existing = await OTP.findOne({ challengeId, purpose: "LOGIN" });
    if (!existing) {
      return res
        .status(400)
        .json({ success: false, message: "Session expired. Please log in again." });
    }

    if (existing.resendAvailableAt.getTime() > Date.now()) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting a new code.",
      });
    }

    const admin = await Admin.findById(existing.adminId);
    if (!admin || !admin.isActive) {
      return res
        .status(400)
        .json({ success: false, message: "Unable to resend code." });
    }

    await OTP.updateMany(
      { adminId: admin._id, purpose: "LOGIN", consumedAt: null },
      { $set: { consumedAt: new Date() } }
    );

    const newChallengeId = generateChallengeId();
    const otp = generateSixDigitOTP();
    const now = Date.now();

    await OTP.create({
      adminId: admin._id,
      challengeId: newChallengeId,
      otpHash: hashOTP(otp, newChallengeId),
      purpose: "LOGIN",
      expiresAt: new Date(now + OTP_EXPIRY_MS),
      resendAvailableAt: new Date(now + RESEND_COOLDOWN_MS),
    });

    await sendLoginOTPEmail({ to: admin.email, name: admin.name, otp });

    return res.status(200).json({
      success: true,
      message: "A new verification code has been sent.",
      challengeId: newChallengeId,
      maskedEmail: maskEmail(admin.email),
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const genericMessage =
      "If this email is registered, a verification code has been sent.";

    if (!email) {
      return res.status(200).json({ success: true, message: genericMessage });
    }

    const admin = await Admin.findOne({ email, isActive: true });
    if (!admin) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
        challengeId: generateChallengeId(),
        maskedEmail: maskEmail(email),
      });
    }

    await OTP.updateMany(
      { adminId: admin._id, purpose: "PASSWORD_RESET", consumedAt: null },
      { $set: { consumedAt: new Date() } }
    );

    const challengeId = generateChallengeId();
    const otp = generateSixDigitOTP();
    const now = Date.now();

    await OTP.create({
      adminId: admin._id,
      challengeId,
      otpHash: hashOTP(otp, challengeId),
      purpose: "PASSWORD_RESET",
      expiresAt: new Date(now + OTP_EXPIRY_MS),
      resendAvailableAt: new Date(now + RESEND_COOLDOWN_MS),
    });

    await sendResetOTPEmail({ to: admin.email, name: admin.name, otp });

    return res.status(200).json({
      success: true,
      message: genericMessage,
      challengeId,
      maskedEmail: maskEmail(admin.email),
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyResetOTP(req, res, next) {
  try {
    const challengeId = String(req.body?.challengeId || "").trim();
    const otp = String(req.body?.otp || "").trim();

    if (!challengeId || !/^\d{6}$/.test(otp)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid verification code." });
    }

    const record = await OTP.findOne({
      challengeId,
      purpose: "PASSWORD_RESET",
      consumedAt: null,
    });

    if (!record) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid verification code." });
    }

    if (record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new code.",
      });
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: "Maximum verification attempts exceeded.",
      });
    }

    if (hashOTP(otp, challengeId) !== record.otpHash) {
      await OTP.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      return res
        .status(400)
        .json({ success: false, message: "Invalid verification code." });
    }

    const consumed = await OTP.findOneAndUpdate(
      { _id: record._id, consumedAt: null },
      { $set: { consumedAt: new Date() } },
      { new: true }
    );

    if (!consumed) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid verification code." });
    }

    const rawResetToken = generateOpaqueToken();
    await ResetToken.create({
      adminId: record.adminId,
      tokenHash: hashToken(rawResetToken),
      expiresAt: new Date(Date.now() + RESET_TOKEN_EXPIRY_MS),
    });

    res.cookie(
      "hf_reset_token",
      rawResetToken,
      cookieOptions(RESET_TOKEN_EXPIRY_MS)
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully.",
    });
  } catch (err) {
    next(err);
  }
}

export async function resendResetOTP(req, res, next) {
  try {
    const challengeId = String(req.body?.challengeId || "").trim();
    if (!challengeId) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid request." });
    }

    const existing = await OTP.findOne({
      challengeId,
      purpose: "PASSWORD_RESET",
    });
    if (!existing) {
      return res.status(400).json({
        success: false,
        message: "Session expired. Please restart password reset.",
      });
    }

    if (existing.resendAvailableAt.getTime() > Date.now()) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting a new code.",
      });
    }

    const admin = await Admin.findById(existing.adminId);
    if (!admin || !admin.isActive) {
      return res
        .status(400)
        .json({ success: false, message: "Unable to resend code." });
    }

    await OTP.updateMany(
      { adminId: admin._id, purpose: "PASSWORD_RESET", consumedAt: null },
      { $set: { consumedAt: new Date() } }
    );

    const newChallengeId = generateChallengeId();
    const otp = generateSixDigitOTP();
    const now = Date.now();

    await OTP.create({
      adminId: admin._id,
      challengeId: newChallengeId,
      otpHash: hashOTP(otp, newChallengeId),
      purpose: "PASSWORD_RESET",
      expiresAt: new Date(now + OTP_EXPIRY_MS),
      resendAvailableAt: new Date(now + RESEND_COOLDOWN_MS),
    });

    await sendResetOTPEmail({ to: admin.email, name: admin.name, otp });

    return res.status(200).json({
      success: true,
      message: "A new verification code has been sent.",
      challengeId: newChallengeId,
      maskedEmail: maskEmail(admin.email),
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const rawResetToken = req.cookies?.hf_reset_token;
    const newPassword = String(req.body?.newPassword || "");
    const confirmPassword = String(req.body?.confirmPassword || "");

    if (!rawResetToken) {
      return res.status(401).json({
        success: false,
        message: "Reset session expired. Please verify OTP again.",
      });
    }

    if (newPassword.length < 12 || newPassword.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 12 and 72 characters.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    const tokenDoc = await ResetToken.findOneAndUpdate(
      {
        tokenHash: hashToken(rawResetToken),
        usedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { $set: { usedAt: new Date() } },
      { new: true }
    );

    if (!tokenDoc) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired reset token.",
      });
    }

    const admin = await Admin.findById(tokenDoc.adminId);
    if (!admin || !admin.isActive) {
      return res
        .status(401)
        .json({ success: false, message: "Account not found." });
    }

    const isSameAsCurrent = await bcrypt.compare(
      newPassword,
      admin.passwordHash
    );
    if (isSameAsCurrent) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from your current password.",
      });
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    admin.passwordChangedAt = new Date();
    await admin.save();

    // Revoke all existing sessions and unconsumed OTPs
    await Session.updateMany(
      { adminId: admin._id, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    await OTP.updateMany(
      { adminId: admin._id, consumedAt: null },
      { $set: { consumedAt: new Date() } }
    );

    res.clearCookie("hf_reset_token", { path: "/" });
    res.clearCookie("hf_access_token", { path: "/" });
    res.clearCookie("hf_refresh_token", { path: "/" });

    await sendPasswordChangedEmail({ to: admin.email, name: admin.name });

    return res.status(200).json({
      success: true,
      message: "Your password has been reset successfully.",
      email: admin.email,
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  return res.status(200).json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      lastLogin: req.admin.lastLogin,
    },
  });
}

export async function refresh(req, res, next) {
  try {
    const rawRefresh = req.cookies?.hf_refresh_token;
    if (!rawRefresh) {
      return res
        .status(401)
        .json({ success: false, message: "Refresh token missing" });
    }

    verifyRefreshToken(rawRefresh);
    const session = await Session.findOne({
      refreshTokenHash: hashToken(rawRefresh),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid or revoked session" });
    }

    const admin = await Admin.findById(session.adminId);
    if (!admin || !admin.isActive) {
      return res
        .status(401)
        .json({ success: false, message: "Account inactive" });
    }

    // Rotate refresh token
    session.revokedAt = new Date();
    await session.save();

    const newAccessToken = signAccessToken({
      sub: admin._id.toString(),
      role: admin.role,
    });
    const newRefreshToken = signRefreshToken({ sub: admin._id.toString() });

    await Session.create({
      adminId: admin._id,
      refreshTokenHash: hashToken(newRefreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    res.cookie("hf_access_token", newAccessToken, cookieOptions(15 * 60 * 1000));
    res.cookie(
      "hf_refresh_token",
      newRefreshToken,
      cookieOptions(7 * 24 * 60 * 60 * 1000)
    );

    return res.status(200).json({
      success: true,
      message: "Session refreshed",
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const rawRefresh = req.cookies?.hf_refresh_token;
    if (rawRefresh) {
      await Session.updateOne(
        { refreshTokenHash: hashToken(rawRefresh), revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }

    res.clearCookie("hf_access_token", { path: "/" });
    res.clearCookie("hf_refresh_token", { path: "/" });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (err) {
    next(err);
  }
}

export async function dashboard(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      welcomeMessage: `Welcome back, ${req.admin.name}`,
      admin: {
        name: req.admin.name,
        email: req.admin.email,
        role: req.admin.role,
        lastLogin: req.admin.lastLogin,
      },
    },
  });
}
