import api from "./api";

export const aboutService = {
  async getPublic() {
    const res = await api.get("/about-us");
    return res.data;
  },
  async getAdmin() {
    const res = await api.get("/admin/about-us");
    return res.data;
  },
  async saveDraft(draft) {
    const res = await api.put("/admin/about-us/draft", { draft });
    return res.data;
  },
  async publish(draft) {
    const res = await api.post("/admin/about-us/publish", { draft });
    return res.data;
  },
  async discard() {
    const res = await api.post("/admin/about-us/discard");
    return res.data;
  },
};
