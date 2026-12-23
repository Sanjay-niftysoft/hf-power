import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadBlogImage } from "../middleware/uploadBlog.js";
import {
  createBlog,
  createCategory,
  deleteBlog,
  deleteCategory,
  duplicateBlog,
  getAdminBlogById,
  getBlogStats,
  getFeaturedBlogs,
  getPublicBlogBySlug,
  getPublicBlogCategories,
  getPublicBlogSettings,
  getRelatedBlogs,
  getTopPosts,
  listAdminBlogs,
  listAdminCategories,
  listPublicBlogs,
  toggleBlogStatus,
  updateBlog,
  updateBlogSettings,
  uploadBlogMedia,
} from "../controllers/blogController.js";

const router = express.Router();

// Public
router.get("/blogs", listPublicBlogs);
router.get("/blogs/featured", getFeaturedBlogs);
router.get("/blogs/top-posts", getTopPosts);
router.get("/blogs/categories", getPublicBlogCategories);
router.get("/blogs/settings", getPublicBlogSettings);
router.get("/blogs/:slug", getPublicBlogBySlug);
router.get("/blogs/:slug/related", getRelatedBlogs);

// Admin (protected)
router.get("/admin/blogs/stats", requireAuth, getBlogStats);
router.post(
  "/admin/blogs/upload",
  requireAuth,
  uploadBlogImage.single("image"),
  uploadBlogMedia
);
router.get("/admin/blogs", requireAuth, listAdminBlogs);
router.get("/admin/blogs/:id", requireAuth, getAdminBlogById);
router.post("/admin/blogs", requireAuth, createBlog);
router.put("/admin/blogs/:id", requireAuth, updateBlog);
router.patch("/admin/blogs/:id/status", requireAuth, toggleBlogStatus);
router.post("/admin/blogs/:id/duplicate", requireAuth, duplicateBlog);
router.delete("/admin/blogs/:id", requireAuth, deleteBlog);

router.get("/admin/blog-categories", requireAuth, listAdminCategories);
router.post("/admin/blog-categories", requireAuth, createCategory);
router.delete("/admin/blog-categories/:id", requireAuth, deleteCategory);

router.get("/admin/blog-settings", requireAuth, getPublicBlogSettings);
router.put("/admin/blog-settings", requireAuth, updateBlogSettings);

export default router;
