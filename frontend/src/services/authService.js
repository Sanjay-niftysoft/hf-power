import api from "./api";

export const authService = {
  async login(data) {
    const res = await api.post("/auth/login", data);
    return res.data;
  },
  async verifyLoginOTP(data) {
    const res = await api.post("/auth/verify-login-otp", data);
    return res.data;
  },
  async resendLoginOTP(data) {
    const res = await api.post("/auth/resend-login-otp", data);
    return res.data;
  },
  async forgotPassword(data) {
    const res = await api.post("/auth/forgot-password", data);
    return res.data;
  },
  async verifyResetOTP(data) {
    const res = await api.post("/auth/verify-reset-otp", data);
    return res.data;
  },
  async resendResetOTP(data) {
    const res = await api.post("/auth/resend-reset-otp", data);
    return res.data;
  },
  async resetPassword(data) {
    const res = await api.post("/auth/reset-password", data);
    return res.data;
  },
  async getMe() {
    const res = await api.get("/auth/me");
    return res.data;
  },
  async getDashboard() {
    const res = await api.get("/dashboard");
    return res.data;
  },
  async logout() {
    const res = await api.post("/auth/logout");
    return res.data;
  },
};
