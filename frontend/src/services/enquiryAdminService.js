import api from "./api";

export const enquiryAdminService = {
  async getStats() {
    const res = await api.get("/admin/enquiries/stats");
    return res.data;
  },
  async list(params = {}) {
    const res = await api.get("/admin/enquiries", { params });
    return res.data;
  },
  async getById(id) {
    const res = await api.get(`/admin/enquiries/${id}`);
    return res.data;
  },
  async updateReadStatus(id, readStatus) {
    const res = await api.patch(`/admin/enquiries/${id}/read`, { readStatus });
    return res.data;
  },
  async updateStatus(id, enquiryStatus) {
    const res = await api.patch(`/admin/enquiries/${id}/status`, {
      enquiryStatus,
    });
    return res.data;
  },
  async reply(id, payload) {
    const res = await api.post(`/admin/enquiries/${id}/reply`, payload);
    return res.data;
  },
  async addCall(id, payload) {
    const res = await api.post(`/admin/enquiries/${id}/calls`, payload);
    return res.data;
  },
  async addNote(id, text) {
    const res = await api.post(`/admin/enquiries/${id}/notes`, { text });
    return res.data;
  },
  async updateNote(id, noteId, text) {
    const res = await api.patch(`/admin/enquiries/${id}/notes/${noteId}`, {
      text,
    });
    return res.data;
  },
  async deleteNote(id, noteId) {
    const res = await api.delete(`/admin/enquiries/${id}/notes/${noteId}`);
    return res.data;
  },
  async updateFollowUp(id, payload) {
    const res = await api.patch(`/admin/enquiries/${id}/follow-up`, payload);
    return res.data;
  },
  async retryNotification(id) {
    const res = await api.post(`/admin/enquiries/${id}/retry-notification`);
    return res.data;
  },
  async deleteEnquiry(id) {
    const res = await api.delete(`/admin/enquiries/${id}`);
    return res.data;
  },
};

export function formatIST(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
