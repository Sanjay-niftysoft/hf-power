import api from "./api";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export function resolveClientLogoUrl(url) {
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

export const clientService = {
  async getPublic(placement = "") {
    const params = placement ? { placement } : {};
    const res = await api.get("/clients", { params });
    return res.data;
  },
  async getPublicSettings() {
    const res = await api.get("/clients/settings");
    return res.data;
  },
  async getStats() {
    const res = await api.get("/admin/clients/stats");
    return res.data;
  },
  async getSettings() {
    const res = await api.get("/admin/clients/settings");
    return res.data;
  },
  async updateSettings(payload) {
    const res = await api.put("/admin/clients/settings", payload);
    return res.data;
  },
  async list(params = {}) {
    const res = await api.get("/admin/clients", { params });
    return res.data;
  },
  async create(formData) {
    const res = await api.post("/admin/clients", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  async update(id, formData) {
    const res = await api.put(`/admin/clients/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  async toggleStatus(id, isPublished) {
    const res = await api.patch(`/admin/clients/${id}/status`, { isPublished });
    return res.data;
  },
  async updateVisibility(id, payload) {
    const res = await api.patch(`/admin/clients/${id}/visibility`, payload);
    return res.data;
  },
  async reorder(orderedIds) {
    const res = await api.patch("/admin/clients/reorder", { orderedIds });
    return res.data;
  },
  async remove(id) {
    const res = await api.delete(`/admin/clients/${id}`);
    return res.data;
  },
};
