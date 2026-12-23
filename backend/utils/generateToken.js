import crypto from "node:crypto";
import jwt from "jsonwebtoken";

export function generateOpaqueToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function signAccessToken(payload) {
  const secret = process.env.JWT_ACCESS_SECRET || "dev-access-secret-change-in-prod";
  return jwt.sign(payload, secret, { expiresIn: "15m" });
}

export function signRefreshToken(payload) {
  const secret = process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-change-in-prod";
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

export function verifyAccessToken(token) {
  const secret = process.env.JWT_ACCESS_SECRET || "dev-access-secret-change-in-prod";
  return jwt.verify(token, secret);
}

export function verifyRefreshToken(token) {
  const secret = process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-change-in-prod";
  return jwt.verify(token, secret);
}
