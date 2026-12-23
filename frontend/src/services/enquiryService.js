import api from "./api";

export async function submitEnquiry(payload) {
  const res = await api.post("/contact", payload);
  return res.data;
}
