import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadCatalogImage } from "../middleware/uploadCatalog.js";
import { Product } from "../models/Product.js";
import { Application } from "../models/Application.js";
import {
  createCatalogController,
  uploadCatalogMedia,
} from "../controllers/catalogController.js";

const router = express.Router();

const productCtrl = createCatalogController(Product, "Product");
const applicationCtrl = createCatalogController(Application, "Application");

// Shared authenticated image upload
router.post(
  "/admin/catalog/upload",
  requireAuth,
  uploadCatalogImage.array("images", 12),
  uploadCatalogMedia
);

// Public Products
router.get("/products", productCtrl.listPublic);
router.get("/products/:slug", productCtrl.getPublicBySlug);

// Admin Products
router.patch("/admin/products/reorder", requireAuth, productCtrl.reorder);
router.get("/admin/products", requireAuth, productCtrl.listAdmin);
router.get("/admin/products/:id", requireAuth, productCtrl.getAdminById);
router.post("/admin/products", requireAuth, productCtrl.create);
router.put("/admin/products/:id", requireAuth, productCtrl.update);
router.patch("/admin/products/:id/status", requireAuth, productCtrl.toggleStatus);
router.post(
  "/admin/products/:id/duplicate",
  requireAuth,
  productCtrl.duplicate
);
router.delete("/admin/products/:id", requireAuth, productCtrl.remove);

// Public Applications
router.get("/applications", applicationCtrl.listPublic);
router.get("/applications/:slug", applicationCtrl.getPublicBySlug);

// Admin Applications
router.patch(
  "/admin/applications/reorder",
  requireAuth,
  applicationCtrl.reorder
);
router.get("/admin/applications", requireAuth, applicationCtrl.listAdmin);
router.get("/admin/applications/:id", requireAuth, applicationCtrl.getAdminById);
router.post("/admin/applications", requireAuth, applicationCtrl.create);
router.put("/admin/applications/:id", requireAuth, applicationCtrl.update);
router.patch(
  "/admin/applications/:id/status",
  requireAuth,
  applicationCtrl.toggleStatus
);
router.post(
  "/admin/applications/:id/duplicate",
  requireAuth,
  applicationCtrl.duplicate
);
router.delete("/admin/applications/:id", requireAuth, applicationCtrl.remove);

export default router;
