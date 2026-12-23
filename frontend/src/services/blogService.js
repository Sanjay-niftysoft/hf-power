import api from "./api";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export function resolveBlogImageUrl(url) {
  if (!url) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("blob:")
  ) {
    return url;
  }
  if (url.startsWith("/uploads/")) return `${API_ORIGIN}${url}`;
  return url;
}

export const blogService = {
  async listPublic(params = {}) {
    const res = await api.get("/blogs", { params });
    return res.data;
  },
  async getFeatured() {
    const res = await api.get("/blogs/featured");
    return res.data;
  },
  async getTopPosts() {
    const res = await api.get("/blogs/top-posts");
    return res.data;
  },
  async getCategories() {
    const res = await api.get("/blogs/categories");
    return res.data;
  },
  async getSettings() {
    const res = await api.get("/blogs/settings");
    return res.data;
  },
  async getBySlug(slug) {
    const res = await api.get(`/blogs/${slug}`);
    return res.data;
  },
  async getRelated(slug) {
    const res = await api.get(`/blogs/${slug}/related`);
    return res.data;
  },
  // Admin
  async getStats() {
    const res = await api.get("/admin/blogs/stats");
    return res.data;
  },
  async listAdmin(params = {}) {
    const res = await api.get("/admin/blogs", { params });
    return res.data;
  },
  async getAdminById(id) {
    const res = await api.get(`/admin/blogs/${id}`);
    return res.data;
  },
  async create(payload) {
    const res = await api.post("/admin/blogs", payload);
    return res.data;
  },
  async update(id, payload) {
    const res = await api.put(`/admin/blogs/${id}`, payload);
    return res.data;
  },
  async toggleStatus(id, status) {
    const res = await api.patch(`/admin/blogs/${id}/status`, { status });
    return res.data;
  },
  async duplicate(id) {
    const res = await api.post(`/admin/blogs/${id}/duplicate`);
    return res.data;
  },
  async remove(id) {
    const res = await api.delete(`/admin/blogs/${id}`);
    return res.data;
  },
  async uploadImage(file) {
    const fd = new FormData();
    fd.append("image", file);
    const res = await api.post("/admin/blogs/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  async listAdminCategories() {
    const res = await api.get("/admin/blog-categories");
    return res.data;
  },
  async createCategory(payload) {
    const res = await api.post("/admin/blog-categories", payload);
    return res.data;
  },
  async deleteCategory(id) {
    const res = await api.delete(`/admin/blog-categories/${id}`);
    return res.data;
  },
};
