import multer from "multer";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const storage = multer.memoryStorage();

export const uploadIndustryImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(String(file.mimetype || "").toLowerCase())) {
      cb(new Error("Only PNG, WebP, JPG, JPEG, or AVIF images are allowed."));
      return;
    }
    cb(null, true);
  },
});
