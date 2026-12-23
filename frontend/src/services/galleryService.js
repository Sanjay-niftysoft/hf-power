import api from "./api";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export function resolveGalleryImageUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads/")) return `${API_ORIGIN}${url}`;
  return url;
}

export const galleryService = {
  async getPublic(category = "") {
    const params = category ? { category: category.toLowerCase() } : {};
    const res = await api.get("/gallery", { params });
    return res.data;
  },
  async getStats() {
    const res = await api.get("/admin/gallery/stats");
    return res.data;
  },
  async list(params = {}) {
    const res = await api.get("/admin/gallery", { params });
    return res.data;
  },
  async create(formData) {
    const res = await api.post("/admin/gallery", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  async bulkUpload(formData) {
    const res = await api.post("/admin/gallery/bulk-upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  async update(id, formData) {
    const res = await api.put(`/admin/gallery/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  async toggleStatus(id, isPublished) {
    const res = await api.patch(`/admin/gallery/${id}/status`, { isPublished });
    return res.data;
  },
  async reorder(orderedIds) {
    const res = await api.patch("/admin/gallery/reorder", { orderedIds });
    return res.data;
  },
  async remove(id) {
    const res = await api.delete(`/admin/gallery/${id}`);
    return res.data;
  },
};
