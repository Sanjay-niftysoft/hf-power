import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import {
  addCallRecord,
  addNote,
  deleteEnquiry,
  deleteNote,
  getEnquiryById,
  getEnquiryStats,
  listEnquiries,
  replyToEnquiry,
  retryNotification,
  updateEnquiryStatus,
  updateFollowUp,
  updateNote,
  updateReadStatus,
} from "../controllers/enquiryAdminController.js";

const router = Router();

router.use(requireAuth);

router.get("/admin/enquiries/stats", getEnquiryStats);
router.get("/admin/enquiries", listEnquiries);
router.get("/admin/enquiries/:id", getEnquiryById);
router.patch("/admin/enquiries/:id/read", updateReadStatus);
router.patch("/admin/enquiries/:id/status", updateEnquiryStatus);
router.post("/admin/enquiries/:id/reply", replyToEnquiry);
router.post("/admin/enquiries/:id/calls", addCallRecord);
router.post("/admin/enquiries/:id/notes", addNote);
router.patch("/admin/enquiries/:id/notes/:noteId", updateNote);
router.delete("/admin/enquiries/:id/notes/:noteId", deleteNote);
router.patch("/admin/enquiries/:id/follow-up", updateFollowUp);
router.post("/admin/enquiries/:id/retry-notification", retryNotification);
router.delete("/admin/enquiries/:id", deleteEnquiry);

export default router;
