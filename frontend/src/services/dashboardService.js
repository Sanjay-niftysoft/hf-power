import api from "./api";

export const dashboardService = {
  getOverview: async () => {
    const { data } = await api.get("/admin/dashboard/overview");
    return data;
  },
};
