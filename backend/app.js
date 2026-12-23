import path from "node:path";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import enquiryAdminRoutes from "./routes/enquiryAdminRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import industryRoutes from "./routes/industryRoutes.js";
import catalogRoutes from "./routes/catalogRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import aboutRoutes from "./routes/aboutRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import homepageRoutes from "./routes/homepageRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import homeBannerRoutes from "./routes/homeBannerRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, status: "ok" });
});

app.use("/api", authRoutes);
app.use("/api", contactRoutes);
app.use("/api", homeBannerRoutes);
app.use("/api", aboutRoutes);
app.use("/api", enquiryAdminRoutes);
app.use("/api", galleryRoutes);
app.use("/api", industryRoutes);
app.use("/api", catalogRoutes);
app.use("/api", clientRoutes);
app.use("/api", blogRoutes);
app.use("/api", homepageRoutes);
app.use("/api", dashboardRoutes);
app.use(errorHandler);

export default app;
