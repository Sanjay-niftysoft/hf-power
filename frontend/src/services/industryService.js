import api from "./api";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export function resolveIndustryImageUrl(url) {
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

export const industryService = {
  async getPublic() {
    const res = await api.get("/industries");
    return res.data;
  },
  async getHomepage() {
    const res = await api.get("/industries", {
      params: { placement: "homepage" },
    });
    return res.data;
  },
  async getPublicSettings() {
    const res = await api.get("/industries/settings");
    return res.data;
  },
  async getStats() {
    const res = await api.get("/admin/industries/stats");
    return res.data;
  },
  async getSettings() {
    const res = await api.get("/admin/industries/settings");
    return res.data;
  },
  async updateSettings(payload) {
    const res = await api.put("/admin/industries/settings", payload);
    return res.data;
  },
  async list(params = {}) {
    const res = await api.get("/admin/industries", { params });
    return res.data;
  },
  async create(formData) {
    const res = await api.post("/admin/industries", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  async update(id, formData) {
    const res = await api.put(`/admin/industries/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  async toggleStatus(id, isPublished) {
    const res = await api.patch(`/admin/industries/${id}/status`, {
      isPublished,
    });
    return res.data;
  },
  async reorder(orderedIds) {
    const res = await api.patch("/admin/industries/reorder", { orderedIds });
    return res.data;
  },
  async remove(id) {
    const res = await api.delete(`/admin/industries/${id}`);
    return res.data;
  },
};
