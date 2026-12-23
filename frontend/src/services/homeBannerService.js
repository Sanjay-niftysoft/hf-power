import api from "./api";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const ORIGIN_BASE = API_BASE.replace(/\/api\/?$/, "");

export function resolveBannerImageUrl(input) {
  if (!input) return "";
  const url = typeof input === "string" ? input : input?.url || "";
  if (!url || typeof url !== "string") return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads/")) return `${ORIGIN_BASE}${url}`;
  return url;
}

export const homeBannerService = {
  getPublic: async () => {
    const { data } = await api.get("/home-banner");
    return data;
  },
  getAdmin: async () => {
    const { data } = await api.get("/admin/home-banner");
    return data;
  },
  updateAdmin: async (applicationIds) => {
    const { data } = await api.put("/admin/home-banner", { applicationIds });
    return data;
  },
};
