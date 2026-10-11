import axios from "axios";
import {
  getFirestoreProviders,
  getFirestoreProviderById,
  addFirestoreProvider,
  updateFirestoreProvider,
  deleteFirestoreProvider,
  getFirestorePools,
  getFirestorePoolById,
  addFirestorePool,
  updateFirestorePool,
  deleteFirestorePool,
  createFirestoreBooking,
  getFirestoreBookingByCode,
  getFirestoreBookings,
  updateFirestoreBookingStatus,
  getFirestoreReviews,
  addFirestoreReview,
  getAllFirestoreReviews,
  deleteFirestoreReview,
  createFirestoreMessage,
  getFirestoreMessages,
  updateFirestoreMessageStatus,
  deleteFirestoreMessage,
  syncFirestoreUser,
  getFirestoreUsers,
} from "./firestoreService";

const getBackendUrl = () => {
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_BACKEND_URL) {
    return import.meta.env.VITE_BACKEND_URL;
  }
  if (typeof process !== "undefined" && process.env?.REACT_APP_BACKEND_URL) {
    return process.env.REACT_APP_BACKEND_URL;
  }
  return "";
};

const BACKEND_URL = getBackendUrl();
export const API = BACKEND_URL ? `${BACKEND_URL}/api` : "/api";

const axiosInstance = axios.create({ baseURL: API });

function wrapPaginated(items, params = {}) {
  if (!Array.isArray(items)) return { data: items };
  const total = items.length;
  const page = parseInt(params.page, 10);
  const limit = parseInt(params.limit || params.per_page || 10, 10);

  if (!page || isNaN(page) || page <= 0) {
    return {
      data: items,
      total,
      totalPages: 1,
      page: 1,
      limit: total,
    };
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const paginated = items.slice(start, start + limit);

  return {
    data: paginated,
    total,
    page,
    limit,
    totalPages,
    pagination: { page, limit, total, totalPages },
  };
}

// Smart client: Directly uses Firebase Firestore so it works seamlessly on Cloudflare Pages without a backend server!
export const api = {
  async get(url, config = {}) {
    try {
      const [path, queryString] = url.split("?");
      const params = { ...(config.params || {}) };
      if (queryString) {
        const searchParams = new URLSearchParams(queryString);
        for (const [key, val] of searchParams.entries()) {
          if (params[key] === undefined) params[key] = val;
        }
      }

      // Providers
      if (path === "/providers") {
        const data = await getFirestoreProviders(params);
        return wrapPaginated(data, params);
      }
      if (path.startsWith("/providers/")) {
        const pid = path.replace("/providers/", "");
        const data = await getFirestoreProviderById(pid);
        if (!data) throw { response: { status: 404, data: { detail: "Penyedia tidak ditemukan" } } };
        return { data };
      }

      // Pools
      if (path === "/pools") {
        const data = await getFirestorePools(params);
        return wrapPaginated(data, params);
      }
      if (path.startsWith("/pools/")) {
        const pid = path.replace("/pools/", "");
        const data = await getFirestorePoolById(pid);
        if (!data) throw { response: { status: 404, data: { detail: "Kolam tidak ditemukan" } } };
        return { data };
      }

      // Meta (cities)
      if (path === "/meta") {
        const [provs, pools] = await Promise.all([
          getFirestoreProviders(),
          getFirestorePools(),
        ]);
        const cities = Array.from(new Set([...provs.map((p) => p.city), ...pools.map((p) => p.city)])).filter(Boolean).sort();
        return { data: { cities } };
      }

      // Single Booking by code
      if (path.startsWith("/bookings/")) {
        const code = path.replace("/bookings/", "");
        const data = await getFirestoreBookingByCode(code);
        if (!data) throw { response: { status: 404, data: { detail: "Tiket tidak ditemukan" } } };
        return { data };
      }

      // Bookings (supports user filtering & pagination)
      if (path === "/bookings") {
        const { user_id, user_email } = params || {};
        let data = await getFirestoreBookings();
        if (user_id || user_email) {
          const uId = user_id ? String(user_id) : "";
          const uEmail = user_email ? String(user_email).toLowerCase() : "";
          data = data.filter((b) => {
            const matchId = uId && b.user_id && String(b.user_id) === uId;
            const matchEmail =
              uEmail &&
              ((b.user_email && b.user_email.toLowerCase() === uEmail) ||
                (b.customer_email && b.customer_email.toLowerCase() === uEmail) ||
                (b.customer_name && b.customer_name.toLowerCase() === uEmail));
            return matchId || matchEmail;
          });
        }
        return wrapPaginated(data, params);
      }

      // Reviews
      if (path === "/reviews") {
        const { target_type, target_id } = params;
        const data = await getFirestoreReviews(target_type, target_id);
        return wrapPaginated(data, params);
      }

      // Admin Reviews
      if (path === "/admin/reviews") {
        const [revs, provs, pools] = await Promise.all([
          getAllFirestoreReviews(),
          getFirestoreProviders(),
          getFirestorePools(),
        ]);
        const provMap = new Map(provs.map((p) => [p.id, p.name]));
        const poolMap = new Map(pools.map((p) => [p.id, p.name]));
        const enriched = revs.map((r) => ({
          ...r,
          target_name: (r.target_type === "provider" ? provMap.get(r.target_id) : poolMap.get(r.target_id)) || "(dihapus)",
        }));
        return wrapPaginated(enriched, params);
      }

      // Contact Messages (Admin)
      if (path === "/messages") {
        const data = await getFirestoreMessages();
        return wrapPaginated(data, params);
      }

      // Users / Members (Admin)
      if (path === "/users") {
        const data = await getFirestoreUsers();
        return wrapPaginated(data, params);
      }

      // Admin Stats
      if (path === "/stats") {
        const [provs, pools, books, members] = await Promise.all([
          getFirestoreProviders(),
          getFirestorePools(),
          getFirestoreBookings(),
          getFirestoreUsers().catch(() => []),
        ]);
        const confirmed = books.filter((b) => b.status === "confirmed").length;
        const checked_in = books.filter((b) => b.status === "checked_in").length;
        const revenue = books
          .filter((b) => b.status !== "cancelled")
          .reduce((sum, b) => sum + (b.total_price || 0), 0);

        return {
          data: {
            providers: provs.length,
            pools: pools.length,
            bookings: books.length,
            members: members ? members.length : 0,
            confirmed,
            checked_in,
            revenue,
          },
        };
      }

      return axiosInstance.get(url, config);
    } catch (err) {
      if (err.response) throw err;
      return axiosInstance.get(url, config);
    }
  },

  async post(url, payload, config = {}) {
    try {
      if (url === "/providers") {
        const data = await addFirestoreProvider(payload);
        return { data };
      }

      if (url === "/pools") {
        const data = await addFirestorePool(payload);
        return { data };
      }

      if (url === "/bookings") {
        const data = await createFirestoreBooking(payload);
        return { data };
      }

      if (url === "/reviews") {
        const data = await addFirestoreReview(payload);
        return { data };
      }

      if (url === "/messages") {
        const data = await createFirestoreMessage(payload);
        return { data };
      }

      if (url === "/users/sync") {
        await syncFirestoreUser(payload);
        return { data: { ok: true } };
      }

      return axiosInstance.post(url, payload, config);
    } catch (err) {
      if (err.response) throw err;
      return axiosInstance.post(url, payload, config);
    }
  },

  async put(url, payload, config = {}) {
    try {
      if (url.startsWith("/bookings/") && url.endsWith("/status")) {
        const bid = url.split("/")[2];
        await updateFirestoreBookingStatus(bid, payload.status);
        return { data: { ok: true, status: payload.status } };
      }
      if (url.startsWith("/messages/") && url.endsWith("/status")) {
        const mid = url.split("/")[2];
        await updateFirestoreMessageStatus(mid, payload.status);
        return { data: { ok: true, status: payload.status } };
      }
      if (url.startsWith("/providers/")) {
        const pid = url.replace("/providers/", "");
        const data = await updateFirestoreProvider(pid, payload);
        return { data };
      }
      if (url.startsWith("/pools/")) {
        const pid = url.replace("/pools/", "");
        const data = await updateFirestorePool(pid, payload);
        return { data };
      }
      return axiosInstance.put(url, payload, config);
    } catch (err) {
      if (err.response) throw err;
      return axiosInstance.put(url, payload, config);
    }
  },

  async delete(url, config = {}) {
    try {
      if (url.startsWith("/messages/")) {
        const mid = url.replace("/messages/", "");
        await deleteFirestoreMessage(mid);
        return { data: { ok: true } };
      }
      if (url.startsWith("/providers/")) {
        const pid = url.replace("/providers/", "");
        await deleteFirestoreProvider(pid);
        return { data: { ok: true } };
      }
      if (url.startsWith("/pools/")) {
        const pid = url.replace("/pools/", "");
        await deleteFirestorePool(pid);
        return { data: { ok: true } };
      }
      if (url.startsWith("/reviews/")) {
        const rid = url.replace("/reviews/", "");
        await deleteFirestoreReview(rid);
        return { data: { ok: true } };
      }
      return axiosInstance.delete(url, config);
    } catch (err) {
      if (err.response) throw err;
      return axiosInstance.delete(url, config);
    }
  },
};

export const ADMIN_TOKEN_KEY = "swimhub_admin_token";

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function adminHeaders() {
  return { "X-Admin-Token": getAdminToken() || "" };
}

export const PROVIDER_TYPES = [
  { value: "sekolah", label: "Sekolah Renang" },
  { value: "club", label: "Klub Renang" },
  { value: "coach", label: "Coach Privat" },
  { value: "terapi", label: "Terapi Air" },
];

export function typeLabel(v) {
  const f = PROVIDER_TYPES.find((t) => t.value === v);
  return f ? f.label : v;
}

export function formatRupiah(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}

export function directionsUrl({ lat, lng, address, name, maps_url } = {}) {
  const direct = (maps_url || "").trim();
  if (direct && (direct.startsWith("http://") || direct.startsWith("https://"))) {
    return direct;
  }
  if (lat && lng) return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const q = encodeURIComponent(address || name || "");
  return `https://www.google.com/maps/dir/?api=1&destination=${q}`;
}

/**
 * Extracts latitude and longitude from Google Maps URLs (if present in the URL string)
 */
export function extractCoordinatesFromMapsUrl(url) {
  if (!url || typeof url !== "string") return null;
  // Format 1: @-6.218571,106.802542
  const atMatch = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };
  }
  // Format 2: ?q=-6.218571,106.802542 or &ll=-6.218571,106.802542
  const qMatch = url.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (qMatch) {
    return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };
  }
  return null;
}

/**
 * Extracts direct photo image URL from Google Maps photo URLs
 */
export function extractImageUrlFromMapsUrl(url) {
  if (!url || typeof url !== "string") return null;
  const match = url.match(/!6s(https?[^!]+)/i);
  if (match) {
    try {
      let img = decodeURIComponent(match[1]);
      img = img.replace(/=w\d+-h\d+[^&?]*/, "=w1200-h800-k-no");
      return img;
    } catch (_) {}
  }
  return null;
}

export function normalizePhoneID(phone) {
  let p = String(phone || "").replace(/[^0-9]/g, "");
  if (p.startsWith("0")) p = "62" + p.slice(1);
  else if (p.startsWith("8")) p = "62" + p;
  return p;
}

export function waLink(phone, message) {
  const p = normalizePhoneID(phone);
  return `https://wa.me/${p}?text=${encodeURIComponent(message)}`;
}
