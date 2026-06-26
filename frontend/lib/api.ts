import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});

// Auth token is injected per-request via setAuthToken() called from useAuthToken hook

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
}

// ── Videos ──────────────────────────────────────────────────────────────────
export const getVideos = (params?: Record<string, string>) =>
  api.get("/videos", { params }).then((r) => r.data);

export const getVideo = (id: string) =>
  api.get(`/videos/${id}`).then((r) => r.data);

export const createVideo = (data: FormData) =>
  api.post("/videos", data).then((r) => r.data);

export const likeVideo = (id: string) =>
  api.post(`/videos/${id}/like`).then((r) => r.data);

export const trackAffiliate = (videoId: string) =>
  api.post(`/affiliate/click/${videoId}`).then((r) => r.data);

// ── Clips ────────────────────────────────────────────────────────────────────
export const getClips = (params?: Record<string, string>) =>
  api.get("/clips", { params }).then((r) => r.data);

export const getClip = (id: string) =>
  api.get(`/clips/${id}`).then((r) => r.data);

// ── Channels ─────────────────────────────────────────────────────────────────
export const getChannel = (username: string) =>
  api.get(`/channels/${username}`).then((r) => r.data);

export const getChannelVideos = (username: string, params?: Record<string, string>) =>
  api.get(`/channels/${username}/videos`, { params }).then((r) => r.data);

export const subscribeToChannel = (channelId: string) =>
  api.post(`/channels/${channelId}/subscribe`).then((r) => r.data);

// ── Comments ─────────────────────────────────────────────────────────────────
export const getComments = (videoId: string) =>
  api.get(`/videos/${videoId}/comments`).then((r) => r.data);

export const postComment = (videoId: string, body: string) =>
  api.post(`/videos/${videoId}/comments`, { body }).then((r) => r.data);

// ── Search ───────────────────────────────────────────────────────────────────
export const search = (q: string, category?: string) =>
  api.get("/search", { params: { q, category } }).then((r) => r.data);

// ── Mux upload URL ───────────────────────────────────────────────────────────
export const getMuxUploadUrl = (type: "video" | "clip") =>
  api.post("/mux/upload-url", { type }).then((r) => r.data);

// ── Stripe ───────────────────────────────────────────────────────────────────
export const createSubscription = (creatorId: string) =>
  api.post("/payments/subscribe", { creator_id: creatorId }).then((r) => r.data);

export const createPromotedBoost = (videoId: string, budget: number) =>
  api.post("/payments/boost", { video_id: videoId, budget }).then((r) => r.data);

// ── Admin ────────────────────────────────────────────────────────────────────
export const adminGetPendingVerifications = () =>
  api.get("/admin/verifications").then((r) => r.data);

export const adminApproveVerification = (userId: string) =>
  api.post(`/admin/verifications/${userId}/approve`).then((r) => r.data);

export const adminRejectVerification = (userId: string) =>
  api.post(`/admin/verifications/${userId}/reject`).then((r) => r.data);

// ── Sponsorships ─────────────────────────────────────────────────────────────
export const getSponsorships = () =>
  api.get("/sponsorships").then((r) => r.data);

export const createSponsorship = (data: Record<string, unknown>) =>
  api.post("/sponsorships", data).then((r) => r.data);
