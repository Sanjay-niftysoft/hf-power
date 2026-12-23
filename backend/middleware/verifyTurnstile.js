export function verifyTurnstile(req, res, next) {
  const token = String(req.body?.turnstileToken || "").trim();
  if (!token || token.length < 4) {
    return res.status(400).json({
      success: false,
      message: "Please complete the security verification.",
    });
  }
  next();
}
