import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      if (!isRefreshing) {
        isRefreshing = true;
        originalRequest._retry = true;
        try {
          await api.post("/auth/refresh");
          isRefreshing = false;
          return api(originalRequest);
        } catch (refreshError) {
          isRefreshing = false;
          if (
            typeof window !== "undefined" &&
            window.location.pathname.includes("/admin/") &&
            !window.location.pathname.includes("/admin/login") &&
            !window.location.pathname.includes("/admin/verify-login-otp") &&
            !window.location.pathname.includes("/admin/forgot-password") &&
            !window.location.pathname.includes("/admin/verify-reset-otp") &&
            !window.location.pathname.includes("/admin/reset-password")
          ) {
            window.location.href = "/demo/hf-power/admin/login";
          }
          return Promise.reject(refreshError);
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
