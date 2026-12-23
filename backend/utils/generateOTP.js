import crypto from "node:crypto";

export function generateSixDigitOTP() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
}

export function hashOTP(otp, challengeId) {
  const secret = process.env.OTP_HASH_SECRET || "dev-otp-secret-change-in-prod";
  return crypto
    .createHmac("sha256", secret)
    .update(`${challengeId}:${otp}`)
    .digest("hex");
}

export function generateChallengeId() {
  return crypto.randomBytes(24).toString("hex");
}
