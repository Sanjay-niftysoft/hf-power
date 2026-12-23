import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadClientLogo } from "../middleware/uploadClient.js";
import {
  createClient,
  deleteClient,
  getAdminClientSettings,
  getClientStats,
  getPublicClients,
  getPublicClientSettings,
  listAdminClients,
  reorderClients,
  toggleClientStatus,
  updateClient,
  updateClientSettings,
  updateClientVisibility,
} from "../controllers/clientController.js";

const router = express.Router();

// Public
router.get("/clients", getPublicClients);
router.get("/clients/settings", getPublicClientSettings);

// Admin (protected)
router.get("/admin/clients/stats", requireAuth, getClientStats);
router.get("/admin/clients/settings", requireAuth, getAdminClientSettings);
router.put("/admin/clients/settings", requireAuth, updateClientSettings);
router.patch("/admin/clients/reorder", requireAuth, reorderClients);
router.get("/admin/clients", requireAuth, listAdminClients);
router.post(
  "/admin/clients",
  requireAuth,
  uploadClientLogo.single("logo"),
  createClient
);
router.put(
  "/admin/clients/:id",
  requireAuth,
  uploadClientLogo.single("logo"),
  updateClient
);
router.patch("/admin/clients/:id/status", requireAuth, toggleClientStatus);
router.patch(
  "/admin/clients/:id/visibility",
  requireAuth,
  updateClientVisibility
);
router.delete("/admin/clients/:id", requireAuth, deleteClient);

export default router;
