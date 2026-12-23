import api from "./api";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

export function resolveCatalogImageUrl(url) {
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

export function createCatalogService(resource) {
  // resource: "products" | "applications"
  return {
    async listPublic() {
      const res = await api.get(`/${resource}`);
      return res.data;
    },
    async listHomepage() {
      const res = await api.get(`/${resource}`, {
        params: { placement: "homepage" },
      });
      return res.data;
    },
    async getPublicBySlug(slug) {
      const res = await api.get(`/${resource}/${slug}`);
      return res.data;
    },
    async listAdmin(params = {}) {
      const res = await api.get(`/admin/${resource}`, { params });
      return res.data;
    },
    async getAdminById(id) {
      const res = await api.get(`/admin/${resource}/${id}`);
      return res.data;
    },
    async create(payload) {
      const res = await api.post(`/admin/${resource}`, payload);
      return res.data;
    },
    async update(id, payload) {
      const res = await api.put(`/admin/${resource}/${id}`, payload);
      return res.data;
    },
    async toggleStatus(id, isPublished) {
      const res = await api.patch(`/admin/${resource}/${id}/status`, {
        isPublished,
      });
      return res.data;
    },
    async duplicate(id) {
      const res = await api.post(`/admin/${resource}/${id}/duplicate`);
      return res.data;
    },
    async reorder(orderedIds) {
      const res = await api.patch(`/admin/${resource}/reorder`, { orderedIds });
      return res.data;
    },
    async remove(id) {
      const res = await api.delete(`/admin/${resource}/${id}`);
      return res.data;
    },
    async uploadImages(files) {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("images", f));
      const res = await api.post("/admin/catalog/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
  };
}

export const productService = createCatalogService("products");
export const applicationService = createCatalogService("applications");
