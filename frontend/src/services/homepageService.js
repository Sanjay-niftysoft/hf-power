import api from "./api";

let publicSettingsRequest;

export const homepageService = {
  async getPublicSettings() {
    if (!publicSettingsRequest) {
      publicSettingsRequest = api
        .get("/homepage/settings")
        .then((response) => response.data)
        .finally(() => {
          publicSettingsRequest = null;
        });
    }
    return publicSettingsRequest;
  },
  async getSettings() {
    const response = await api.get("/admin/homepage/settings");
    return response.data;
  },
  async updateSettings(settings) {
    const response = await api.put("/admin/homepage/settings", settings);
    return response.data;
  },
};
