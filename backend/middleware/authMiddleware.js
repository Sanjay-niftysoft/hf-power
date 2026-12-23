import { Admin } from "../models/Admin.js";
import { verifyAccessToken } from "../utils/generateToken.js";

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.hf_access_token;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const decoded = verifyAccessToken(token);
    const admin = await Admin.findById(decoded.sub).select("-passwordHash");

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive session",
      });
    }

    if (
      admin.passwordChangedAt &&
      decoded.iat * 1000 < admin.passwordChangedAt.getTime()
    ) {
      return res.status(401).json({
        success: false,
        message: "Session expired due to password change",
      });
    }

    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }
}
