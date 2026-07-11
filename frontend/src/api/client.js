import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const client = axios.create({ baseURL: API_BASE_URL });

export const api = {
  baseUrl: API_BASE_URL,

  getStats: () => client.get("/api/links/stats").then((r) => r.data),

  listLinks: (params) => client.get("/api/links", { params }).then((r) => r.data),

  getLink: (id) => client.get(`/api/links/${id}`).then((r) => r.data),

  createLink: (payload) => client.post("/api/links", payload).then((r) => r.data),

  updateLink: (id, payload) => client.put(`/api/links/${id}`, payload).then((r) => r.data),

  toggleLink: (id) => client.patch(`/api/links/${id}/toggle`).then((r) => r.data),

  deleteLink: (id) => client.delete(`/api/links/${id}`),

  getAnalytics: (id) => client.get(`/api/links/${id}/analytics`).then((r) => r.data),
};

export function extractErrorMessage(err) {
  const details = err?.response?.data?.details;
  if (Array.isArray(details)) return details.join(", ");
  return err?.response?.data?.error || "Something went wrong. Please try again.";
}
