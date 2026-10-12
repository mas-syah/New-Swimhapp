import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import crypto from "crypto";

function getPort(): number {
  const portArgIndex = process.argv.indexOf("--port");
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const p = parseInt(process.argv[portArgIndex + 1], 10);
    if (!isNaN(p)) return p;
  }
  if (process.env.PORT) {
    const p = parseInt(process.env.PORT, 10);
    if (!isNaN(p)) return p;
  }
  return 3000;
}

const PORT = getPort();
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || "renang2026";
const activeAdminSessions = new Set<string>();

// ---------- Interfaces ----------
interface TicketType {
  name: string;
  price: number;
  price_weekday?: number;
  price_weekend?: number;
}

interface Provider {
  id: string;
  name: string;
  type: string; // sekolah | club | coach | terapi
  city: string;
  address: string;
  description: string;
  image: string;
  price_from: number;
  price_unit: string;
  phone: string;
  whatsapp: string;
  rating: number;
  review_count: number;
  specialties: string[];
  schedule: string;
  verified: boolean;
  lat: number;
  lng: number;
  instagram?: string;
  threads?: string;
  facebook?: string;
  tiktok?: string;
  website?: string;
  maps_url?: string;
  created_at: string;
}

interface Pool {
  id: string;
  name: string;
  city: string;
  address: string;
  description: string;
  image: string;
  gallery: string[];
  facilities: string[];
  open_hours: string;
  phone: string;
  depth: string;
  length: string;
  rating: number;
  review_count: number;
  ticket_types: TicketType[];
  time_slots: string[];
  lat: number;
  lng: number;
  maps_url?: string;
  instagram?: string;
  threads?: string;
  booking_disabled?: boolean;
  created_at: string;
}

interface BookingItem {
  ticket_type: string;
  name?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Booking {
  id: string;
  code: string;
  ticket_code: string;
  pool_id: string;
  pool_name: string;
  customer_name: string;
  customer_phone: string;
  user_id?: string;
  user_email?: string;
  date: string;
  time_slot: string;
  ticket_type: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  items?: BookingItem[];
  day_type?: "weekday" | "weekend";
  status: "confirmed" | "checked_in" | "cancelled";
  created_at: string;
}

interface Review {
  id: string;
  target_type: "provider" | "pool";
  target_id: string;
  name: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  category: "general" | "ticket_help" | "partner_pool" | "partner_coach" | "report_error";
  target_type?: "pool" | "provider";
  target_id?: string;
  target_name?: string;
  error_type?: string;
  message: string;
  status: "unread" | "replied" | "archived";
  created_at: string;
}

let contactMessages: ContactMessage[] = [];

// ---------- Initial Seed Data ----------
const initialProviders: Provider[] = [
  {
    id: "prov-1",
    name: "Tirta Swim Academy",
    type: "sekolah",
    city: "Jakarta",
    address: "Jl. Kemang Raya No. 21, Jakarta Selatan",
    description: "Sekolah renang bersertifikasi untuk semua usia. Kelas terstruktur dari pemula hingga mahir dengan pelatih berpengalaman.",
    image: "https://images.unsplash.com/photo-1560090995-01632a28895b?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    price_from: 250000,
    price_unit: "bulan",
    phone: "081234567001",
    whatsapp: "6281234567001",
    rating: 5.0,
    review_count: 1,
    specialties: ["Anak-anak", "Dewasa", "Gaya Bebas", "Gaya Dada"],
    schedule: "Senin - Sabtu, 08:00 - 20:00",
    verified: true,
    lat: -6.2607,
    lng: 106.8140,
    instagram: "tirtaswim",
    facebook: "",
    tiktok: "",
    website: "",
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-2",
    name: "Neptune Swimming Club",
    type: "club",
    city: "Bandung",
    address: "Jl. Dago No. 88, Bandung",
    description: "Klub renang kompetitif dengan program latihan atlet dan komunitas hobi. Bergabunglah dengan komunitas perenang aktif.",
    image: "https://images.unsplash.com/photo-1530138897365-a9615c610099?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    price_from: 350000,
    price_unit: "bulan",
    phone: "081234567002",
    whatsapp: "6281234567002",
    rating: 0,
    review_count: 0,
    specialties: ["Kompetisi", "Komunitas", "Latihan Atlet"],
    schedule: "Selasa, Kamis, Sabtu, 16:00 - 21:00",
    verified: true,
    lat: -6.8850,
    lng: 107.6130,
    instagram: "neptuneswim",
    facebook: "",
    tiktok: "",
    website: "",
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-3",
    name: "Coach Rendra Aquatic",
    type: "coach",
    city: "Jakarta",
    address: "Area Jakarta & sekitarnya (privat)",
    description: "Pelatih renang privat bersertifikat nasional. Fokus pada teknik personal dan perbaikan gaya untuk hasil cepat.",
    image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    price_from: 200000,
    price_unit: "sesi",
    phone: "081234567003",
    whatsapp: "6281234567003",
    rating: 0,
    review_count: 0,
    specialties: ["Privat", "Teknik Lanjutan", "Persiapan Lomba"],
    schedule: "Fleksibel sesuai kesepakatan",
    verified: true,
    lat: -6.2088,
    lng: 106.8456,
    instagram: "coachrendra",
    facebook: "",
    tiktok: "",
    website: "",
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-4",
    name: "AquaHeal Therapy Center",
    type: "terapi",
    city: "Surabaya",
    address: "Jl. Raya Gubeng No. 12, Surabaya",
    description: "Pusat terapi air (hidroterapi) untuk rehabilitasi, relaksasi otot, dan pemulihan cedera dengan terapis profesional.",
    image: "https://images.unsplash.com/photo-1783479839540-133313b3496b?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    price_from: 300000,
    price_unit: "sesi",
    phone: "081234567004",
    whatsapp: "6281234567004",
    rating: 0,
    review_count: 0,
    specialties: ["Hidroterapi", "Rehabilitasi", "Relaksasi", "Lansia"],
    schedule: "Senin - Jumat, 09:00 - 17:00",
    verified: true,
    lat: -7.2650,
    lng: 112.7510,
    instagram: "aquaheal",
    facebook: "",
    tiktok: "",
    website: "",
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-5",
    name: "Dolphin Kids Swim School",
    type: "sekolah",
    city: "Bandung",
    address: "Jl. Setiabudi No. 45, Bandung",
    description: "Spesialis sekolah renang anak dengan metode bermain yang aman dan menyenangkan. Kolam khusus anak tersedia.",
    image: "https://images.unsplash.com/photo-1560089000-7433a4ebbd64?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    price_from: 280000,
    price_unit: "bulan",
    phone: "081234567005",
    whatsapp: "6281234567005",
    rating: 0,
    review_count: 0,
    specialties: ["Anak-anak", "Balita", "Water Play"],
    schedule: "Setiap hari, 08:00 - 18:00",
    verified: true,
    lat: -6.8630,
    lng: 107.6045,
    instagram: "dolphinkids",
    facebook: "",
    tiktok: "",
    website: "",
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-6",
    name: "Coach Maya Performance",
    type: "coach",
    city: "Surabaya",
    address: "Area Surabaya (privat)",
    description: "Pelatih renang wanita spesialis pemula dewasa dan penakut air. Sabar, telaten, dan hasil terbukti.",
    image: "https://images.unsplash.com/photo-1593055497705-59a84c5928b2?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    price_from: 180000,
    price_unit: "sesi",
    phone: "081234567006",
    whatsapp: "6281234567006",
    rating: 0,
    review_count: 0,
    specialties: ["Pemula Dewasa", "Anti Takut Air", "Privat Wanita"],
    schedule: "Fleksibel",
    verified: true,
    lat: -7.2900,
    lng: 112.7500,
    instagram: "coachmaya",
    facebook: "",
    tiktok: "",
    website: "",
    created_at: new Date().toISOString(),
  },
];

const initialPools: Pool[] = [
  {
    id: "pool-1",
    name: "Senayan Aquatic Center",
    city: "Jakarta",
    address: "Kompleks GBK, Jl. Pintu Satu Senayan, Jakarta",
    description: "Kolam renang standar olimpiade dengan fasilitas lengkap. Cocok untuk latihan serius maupun rekreasi keluarga.",
    image: "https://images.unsplash.com/photo-1558658862-77693bcc4e97?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    gallery: [
      "https://images.unsplash.com/photo-1771947550396-1fb9b5adb698?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
      "https://images.unsplash.com/photo-1693852657003-bdcf9f784be4?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    ],
    facilities: ["Kolam Olimpiade 50m", "Kolam Anak", "Ruang Ganti", "Loker", "Kantin", "Parkir Luas"],
    open_hours: "06:00 - 21:00",
    phone: "0215678001",
    depth: "1.4m - 3m",
    length: "50m",
    rating: 5.0,
    review_count: 1,
    lat: -6.2185,
    lng: 106.8017,
    ticket_types: [
      { name: "Dewasa", price: 50000, price_weekday: 50000, price_weekend: 65000 },
      { name: "Anak", price: 30000, price_weekday: 30000, price_weekend: 40000 },
      { name: "Member", price: 35000, price_weekday: 35000, price_weekend: 35000 },
    ],
    time_slots: [
      "06:00 - 08:00",
      "08:00 - 10:00",
      "10:00 - 12:00",
      "13:00 - 15:00",
      "15:00 - 17:00",
      "18:00 - 20:00",
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: "pool-2",
    name: "Bandung Splash Pool",
    city: "Bandung",
    address: "Jl. Cihampelas No. 160, Bandung",
    description: "Kolam renang rekreasi dengan seluncuran air dan area santai. Favorit keluarga di akhir pekan.",
    image: "https://images.unsplash.com/photo-1784704161960-26770b684595?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    gallery: [
      "https://images.unsplash.com/photo-1558658862-77693bcc4e97?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    ],
    facilities: ["Seluncuran Air", "Kolam Arus", "Kolam Anak", "Gazebo", "Kantin", "Mushola"],
    open_hours: "07:00 - 20:00",
    phone: "0225678002",
    depth: "0.6m - 1.8m",
    length: "25m",
    rating: 0,
    review_count: 0,
    lat: -6.8926,
    lng: 107.6060,
    ticket_types: [
      { name: "Dewasa", price: 45000, price_weekday: 45000, price_weekend: 60000 },
      { name: "Anak", price: 25000, price_weekday: 25000, price_weekend: 35000 },
    ],
    time_slots: [
      "07:00 - 09:00",
      "09:00 - 11:00",
      "11:00 - 13:00",
      "14:00 - 16:00",
      "16:00 - 18:00",
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: "pool-3",
    name: "Surabaya Ocean Pool",
    city: "Surabaya",
    address: "Jl. Kertajaya Indah No. 5, Surabaya",
    description: "Kolam renang indoor ber-AC dengan air hangat. Nyaman digunakan sepanjang tahun tanpa terganggu cuaca.",
    image: "https://images.unsplash.com/photo-1771947550396-1fb9b5adb698?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    gallery: [
      "https://images.unsplash.com/photo-1693852657003-bdcf9f784be4?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    ],
    facilities: ["Indoor Ber-AC", "Air Hangat", "Kolam Semi-Olimpiade", "Ruang Ganti", "Loker", "Cafe"],
    open_hours: "06:00 - 22:00",
    phone: "0315678003",
    depth: "1.2m - 2m",
    length: "25m",
    rating: 0,
    review_count: 0,
    lat: -7.2790,
    lng: 112.7810,
    ticket_types: [
      { name: "Dewasa", price: 55000, price_weekday: 55000, price_weekend: 70000 },
      { name: "Anak", price: 35000, price_weekday: 35000, price_weekend: 45000 },
    ],
    time_slots: [
      "06:00 - 08:00",
      "08:00 - 10:00",
      "10:00 - 12:00",
      "13:00 - 15:00",
      "15:00 - 17:00",
      "19:00 - 21:00",
    ],
    created_at: new Date().toISOString(),
  },
];

const initialReviews: Review[] = [
  {
    id: "rev-1",
    target_type: "provider",
    target_id: "prov-1",
    name: "Budi Santoso",
    rating: 5,
    comment: "Pelatih sangat sabar dan metodenya sangat mudah dipahami pemula. Sangat recommended!",
    created_at: new Date().toISOString(),
  },
  {
    id: "rev-2",
    target_type: "pool",
    target_id: "pool-1",
    name: "Rina Wijaya",
    rating: 5,
    comment: "Air kolam bersih, fasilitas ruang ganti dan shower sangat terawat. Standar olimpiade terbaik!",
    created_at: new Date().toISOString(),
  },
];

// In-Memory Data Store
let providers: Provider[] = [...initialProviders];
let pools: Pool[] = [...initialPools];
let bookings: Booking[] = [];
let reviews: Review[] = [...initialReviews];

function genCode(prefix = "TKT") {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let str = "";
  for (let i = 0; i < 6; i++) {
    str += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${str}`;
}

function slugify(text: string): string {
  if (!text) return "";
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getPoolSlug(pool: Pool): string {
  if (!pool) return "";
  const nameSlug = slugify(pool.name);
  const citySlug = pool.city ? slugify(pool.city) : "";
  return citySlug && !nameSlug.includes(citySlug) ? `${nameSlug}-${citySlug}` : nameSlug || pool.id;
}

function getProviderSlug(provider: Provider): string {
  if (!provider) return "";
  const nameSlug = slugify(provider.name);
  const citySlug = provider.city ? slugify(provider.city) : "";
  return citySlug && !nameSlug.includes(citySlug) ? `${nameSlug}-${citySlug}` : nameSlug || provider.id;
}

function matchesSlugOrId(item: { id: string; name: string; city?: string }, param: string): boolean {
  if (!item || !param) return false;
  const p = String(param).toLowerCase().trim();
  if (String(item.id).toLowerCase() === p) return true;
  const nameSlug = slugify(item.name);
  const citySlug = item.city ? slugify(item.city) : "";
  const fullSlug = citySlug && !nameSlug.includes(citySlug) ? `${nameSlug}-${citySlug}` : nameSlug;
  return fullSlug === p || nameSlug === p;
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = req.headers["x-admin-token"] as string;
  if (!token) {
    return res.status(401).json({ detail: "Akses admin tidak valid" });
  }
  // Validate against active session token or valid server passcode
  if (activeAdminSessions.has(token) || (ADMIN_PASSCODE && token === ADMIN_PASSCODE)) {
    return next();
  }
  return res.status(401).json({ detail: "Akses admin tidak valid atau sesi berakhir" });
}

function recomputeRating(target_type: "provider" | "pool", target_id: string) {
  const targetReviews = reviews.filter((r) => r.target_type === target_type && r.target_id === target_id);
  const count = targetReviews.length;
  const avg = count > 0 ? Math.round((targetReviews.reduce((sum, r) => sum + r.rating, 0) / count) * 10) / 10 : 0;

  if (target_type === "provider") {
    const item = providers.find((p) => p.id === target_id);
    if (item) {
      item.review_count = count;
      item.rating = avg;
    }
  } else {
    const item = pools.find((p) => p.id === target_id);
    if (item) {
      item.review_count = count;
      item.rating = avg;
    }
  }
}

async function startServer() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const apiRouter = express.Router();

  // Root API
  apiRouter.get("/", (req, res) => {
    res.json({ message: "SwimHub API" });
  });

  // Admin login
  apiRouter.post("/admin/login", (req, res) => {
    const { passcode } = req.body;
    if (!passcode || !ADMIN_PASSCODE || passcode !== ADMIN_PASSCODE) {
      return res.status(401).json({ detail: "Passcode salah atau tidak valid" });
    }
    const sessionToken = crypto.randomUUID();
    activeAdminSessions.add(sessionToken);
    return res.json({ token: sessionToken });
  });

  // Admin logout
  apiRouter.post("/admin/logout", (req, res) => {
    const token = req.headers["x-admin-token"] as string;
    if (token) {
      activeAdminSessions.delete(token);
    }
    return res.json({ ok: true });
  });

  // Seed endpoint
  apiRouter.post("/seed", (req, res) => {
    if (providers.length === 0) providers = [...initialProviders];
    if (pools.length === 0) pools = [...initialPools];
    res.json({ ok: true, seeded: true, providers: providers.length, pools: pools.length });
  });

  // Helper for RESTful pagination
  function sendPaginated<T>(res: express.Response, req: express.Request, items: T[]) {
    const pageStr = req.query.page as string | undefined;
    const limitStr = (req.query.limit || req.query.per_page) as string | undefined;
    const total = items.length;

    if (!pageStr) {
      res.setHeader("X-Total-Count", total.toString());
      return res.json(items);
    }

    const page = Math.max(1, parseInt(pageStr, 10) || 1);
    const limit = Math.max(1, parseInt(limitStr || "10", 10) || 10);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const paginated = items.slice(start, start + limit);

    res.setHeader("X-Total-Count", total.toString());
    res.setHeader("X-Total-Pages", totalPages.toString());
    res.setHeader("X-Current-Page", page.toString());
    res.setHeader("X-Per-Page", limit.toString());

    return res.json(paginated);
  }

  // Providers
  apiRouter.get("/providers", (req, res) => {
    const { type, city, q } = req.query as { type?: string; city?: string; q?: string };
    let filtered = [...providers];

    if (type && type !== "all") {
      filtered = filtered.filter((p) => p.type === type);
    }
    if (city && city !== "all") {
      filtered = filtered.filter((p) => p.city.toLowerCase() === city.toLowerCase());
    }
    if (q) {
      const qLower = q.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(qLower) ||
          p.description.toLowerCase().includes(qLower) ||
          p.city.toLowerCase().includes(qLower)
      );
    }
    sendPaginated(res, req, filtered);
  });

  apiRouter.get("/providers/:pid", (req, res) => {
    const doc = providers.find((p) => matchesSlugOrId(p, req.params.pid));
    if (!doc) return res.status(404).json({ detail: "Penyedia tidak ditemukan" });
    res.json(doc);
  });

  apiRouter.post("/providers", requireAdmin, (req, res) => {
    const obj: Provider = {
      ...req.body,
      id: req.body.id || `prov-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
      rating: req.body.rating ?? 0,
      review_count: 0,
    };
    providers.push(obj);
    res.json(obj);
  });

  apiRouter.put("/providers/:pid", requireAdmin, (req, res) => {
    const idx = providers.findIndex((p) => p.id === req.params.pid);
    if (idx === -1) return res.status(404).json({ detail: "Penyedia tidak ditemukan" });
    providers[idx] = { ...providers[idx], ...req.body };
    res.json(providers[idx]);
  });

  apiRouter.delete("/providers/:pid", requireAdmin, (req, res) => {
    const idx = providers.findIndex((p) => p.id === req.params.pid);
    if (idx === -1) return res.status(404).json({ detail: "Penyedia tidak ditemukan" });
    providers.splice(idx, 1);
    res.json({ ok: true });
  });

  // Pools
  apiRouter.get("/pools", (req, res) => {
    const { city, q } = req.query as { city?: string; q?: string };
    let filtered = [...pools];

    if (city && city !== "all") {
      filtered = filtered.filter((p) => p.city.toLowerCase() === city.toLowerCase());
    }
    if (q) {
      const qLower = q.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(qLower) ||
          p.description.toLowerCase().includes(qLower) ||
          p.city.toLowerCase().includes(qLower)
      );
    }
    sendPaginated(res, req, filtered);
  });

  apiRouter.get("/pools/:pid", (req, res) => {
    const doc = pools.find((p) => matchesSlugOrId(p, req.params.pid));
    if (!doc) return res.status(404).json({ detail: "Kolam tidak ditemukan" });
    res.json(doc);
  });

  apiRouter.post("/pools", requireAdmin, (req, res) => {
    const obj: Pool = {
      ...req.body,
      id: req.body.id || `pool-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
      rating: req.body.rating ?? 0,
      review_count: 0,
      gallery: req.body.gallery || [],
      facilities: req.body.facilities || [],
      ticket_types: req.body.ticket_types || [],
      time_slots: req.body.time_slots || [],
      booking_disabled: Boolean(req.body.booking_disabled),
    };
    pools.push(obj);
    res.json(obj);
  });

  apiRouter.put("/pools/:pid", requireAdmin, (req, res) => {
    const idx = pools.findIndex((p) => p.id === req.params.pid);
    if (idx === -1) return res.status(404).json({ detail: "Kolam tidak ditemukan" });
    pools[idx] = {
      ...pools[idx],
      ...req.body,
      booking_disabled: req.body.booking_disabled !== undefined
        ? Boolean(req.body.booking_disabled)
        : Boolean(pools[idx].booking_disabled),
    };
    res.json(pools[idx]);
  });

  apiRouter.delete("/pools/:pid", requireAdmin, (req, res) => {
    const idx = pools.findIndex((p) => p.id === req.params.pid);
    if (idx === -1) return res.status(404).json({ detail: "Kolam tidak ditemukan" });
    pools.splice(idx, 1);
    res.json({ ok: true });
  });

  // Bookings
  apiRouter.post("/bookings", (req, res) => {
    const payload = req.body;
    const pool = pools.find((p) => p.id === payload.pool_id);
    if (!pool) return res.status(404).json({ detail: "Kolam tidak ditemukan" });

    if (pool.booking_disabled) {
      return res.status(400).json({
        detail: "Pemesanan e-tiket online untuk kolam ini sedang dinonaktifkan oleh pengelola.",
      });
    }

    // Determine weekend vs weekday from visit date
    const visitDate = new Date((payload.date || "") + "T00:00:00");
    const day = isNaN(visitDate.getTime()) ? new Date().getDay() : visitDate.getDay();
    const isWeekend = day === 0 || day === 6; // 0 = Sunday, 6 = Saturday
    const dayType: "weekday" | "weekend" = isWeekend ? "weekend" : "weekday";

    let items: BookingItem[] = [];
    let totalPrice = 0;
    let totalQty = 0;
    let ticketTypeStr = "";

    if (Array.isArray(payload.items) && payload.items.length > 0) {
      for (const item of payload.items) {
        const itemQty = Number(item.quantity) || 0;
        if (itemQty <= 0) continue;
        const tt = pool.ticket_types?.find((t) => t.name === (item.ticket_type || item.name));
        const itemUnitPrice = isWeekend
          ? (tt?.price_weekend ?? tt?.price_weekday ?? tt?.price ?? item.unit_price ?? 0)
          : (tt?.price_weekday ?? tt?.price ?? item.unit_price ?? 0);
        const itemTotal = itemUnitPrice * itemQty;
        const typeName = item.ticket_type || item.name || "Reguler";
        items.push({
          ticket_type: typeName,
          name: typeName,
          quantity: itemQty,
          unit_price: itemUnitPrice,
          total_price: itemTotal,
        });
        totalQty += itemQty;
        totalPrice += itemTotal;
      }
      ticketTypeStr = items.map((i) => `${i.quantity}x ${i.ticket_type}`).join(", ");
    } else {
      // Single ticket type backwards-compatibility
      let unitPrice = 0;
      for (const tt of pool.ticket_types || []) {
        if (tt.name === payload.ticket_type) {
          unitPrice = isWeekend
            ? (tt.price_weekend ?? tt.price_weekday ?? tt.price ?? 0)
            : (tt.price_weekday ?? tt.price ?? 0);
          break;
        }
      }
      totalQty = Number(payload.quantity) || 1;
      totalPrice = unitPrice * totalQty;
      ticketTypeStr = payload.ticket_type || "Reguler";
      items = [
        {
          ticket_type: ticketTypeStr,
          name: ticketTypeStr,
          quantity: totalQty,
          unit_price: unitPrice,
          total_price: totalPrice,
        },
      ];
    }

    if (totalQty < 1) return res.status(400).json({ detail: "Jumlah tiket minimal 1" });

    const code = genCode();
    const obj: Booking = {
      id: crypto.randomUUID(),
      code,
      ticket_code: code,
      pool_id: payload.pool_id,
      pool_name: pool.name,
      customer_name: payload.customer_name,
      customer_phone: payload.customer_phone,
      user_id: payload.user_id || undefined,
      user_email: payload.user_email || undefined,
      date: payload.date,
      time_slot: payload.time_slot || "Bebas Jam Buka",
      ticket_type: ticketTypeStr,
      quantity: totalQty,
      unit_price: items[0]?.unit_price || 0,
      total_price: totalPrice,
      items,
      day_type: dayType,
      status: "confirmed",
      created_at: new Date().toISOString(),
    };
    bookings.unshift(obj);
    res.json(obj);
  });

  apiRouter.get("/bookings/:code", (req, res) => {
    const codeUpper = req.params.code.toUpperCase();
    const doc = bookings.find(
      (b) => b.code.toUpperCase() === codeUpper || (b.ticket_code && b.ticket_code.toUpperCase() === codeUpper)
    );
    if (!doc) return res.status(404).json({ detail: "Tiket tidak ditemukan" });
    res.json({ ...doc, ticket_code: doc.code || doc.ticket_code });
  });

  apiRouter.get("/bookings", (req, res) => {
    const { user_id, user_email } = req.query;
    if (user_id || user_email) {
      const filtered = bookings.filter(
        (b) =>
          (user_id && b.user_id === user_id) ||
          (user_email && (b.user_email === user_email || b.customer_phone === user_email))
      );
      return res.json(filtered);
    }
    return requireAdmin(req, res, () => {
      sendPaginated(res, req, bookings);
    });
  });

  apiRouter.put("/bookings/:bid/status", requireAdmin, (req, res) => {
    const doc = bookings.find((b) => b.id === req.params.bid);
    if (!doc) return res.status(404).json({ detail: "Booking tidak ditemukan" });
    doc.status = req.body.status;
    res.json(doc);
  });

  // Reviews
  apiRouter.get("/reviews", (req, res) => {
    const { target_type, target_id } = req.query as { target_type: "provider" | "pool"; target_id: string };
    const docs = reviews.filter((r) => r.target_type === target_type && r.target_id === target_id);
    res.json(docs);
  });

  // Review security: Rate limit map (IP -> timestamps)
  const reviewRateLimits = new Map<string, number[]>();

  apiRouter.post("/reviews", (req, res) => {
    const payload = req.body || {};

    // 1. Anti-Bot Honeypot Trap: silently ignore bots without giving them error feedback
    if (payload.hp_check || payload.website_hp) {
      return res.status(200).json({ detail: "Ulasan berhasil diterima" });
    }

    // 2. IP-based Rate Limiting (Maksimal 3 ulasan per 3 menit per IP)
    const clientIp = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "anonymous";
    const now = Date.now();
    const timestamps = (reviewRateLimits.get(clientIp) || []).filter((t) => now - t < 3 * 60 * 1000);
    if (timestamps.length >= 3) {
      return res.status(429).json({ detail: "Terlalu banyak permintaan ulasan. Silakan coba lagi dalam beberapa menit." });
    }
    timestamps.push(now);
    reviewRateLimits.set(clientIp, timestamps);

    // 3. Target Type Validation
    if (!["provider", "pool"].includes(payload.target_type)) {
      return res.status(400).json({ detail: "Tipe target tidak valid" });
    }

    // 4. Rating Validation
    if (typeof payload.rating !== "number" || payload.rating < 1 || payload.rating > 5) {
      return res.status(400).json({ detail: "Rating harus berupa angka antara 1-5" });
    }

    // 5. Name Validation & Sanitization (2 - 60 karakter)
    const rawName = String(payload.name || "").trim();
    if (!rawName || rawName.length < 2) {
      return res.status(400).json({ detail: "Nama wajib diisi minimal 2 karakter" });
    }
    if (rawName.length > 60) {
      return res.status(400).json({ detail: "Nama maksimal 60 karakter" });
    }
    // Sanitize XSS characters from name
    const sanitizedName = rawName.replace(/[<>]/g, "");

    // 6. Comment Validation & Anti-Spam Link Checking (maksimal 500 karakter)
    const rawComment = String(payload.comment || "").trim();
    if (rawComment.length > 500) {
      return res.status(400).json({ detail: "Komentar maksimal 500 karakter" });
    }
    if (/https?:\/\/|www\.|\.xyz|\.top|t\.me|wa\.me/i.test(rawComment)) {
      return res.status(400).json({ detail: "Komentar tidak boleh memuat tautan atau link eksternal" });
    }
    // Sanitize XSS characters from comment
    const sanitizedComment = rawComment.replace(/[<>]/g, "");

    const targetExists =
      payload.target_type === "provider"
        ? providers.some((p) => p.id === payload.target_id)
        : pools.some((p) => p.id === payload.target_id);

    if (!targetExists) {
      return res.status(404).json({ detail: "Target tidak ditemukan" });
    }

    const obj: Review = {
      id: crypto.randomUUID(),
      target_type: payload.target_type,
      target_id: payload.target_id,
      name: sanitizedName,
      rating: payload.rating,
      comment: sanitizedComment,
      created_at: new Date().toISOString(),
    };
    reviews.unshift(obj);
    recomputeRating(payload.target_type, payload.target_id);
    res.json(obj);
  });

  apiRouter.get("/admin/reviews", requireAdmin, (req, res) => {
    const provMap = new Map(providers.map((p) => [p.id, p.name]));
    const poolMap = new Map(pools.map((p) => [p.id, p.name]));

    const enriched = reviews.map((r) => {
      const lookup = r.target_type === "provider" ? provMap : poolMap;
      return {
        ...r,
        target_name: lookup.get(r.target_id) || "(dihapus)",
      };
    });
    sendPaginated(res, req, enriched);
  });

  apiRouter.delete("/reviews/:rid", requireAdmin, (req, res) => {
    const idx = reviews.findIndex((r) => r.id === req.params.rid);
    if (idx === -1) return res.status(404).json({ detail: "Ulasan tidak ditemukan" });
    const [removed] = reviews.splice(idx, 1);
    recomputeRating(removed.target_type, removed.target_id);
    res.json({ ok: true });
  });

  // Contact Messages
  apiRouter.get("/messages", requireAdmin, (req, res) => {
    sendPaginated(res, req, contactMessages);
  });

  apiRouter.post("/messages", (req, res) => {
    const payload = req.body;
    if (!payload.name || !payload.message) {
      return res.status(400).json({ detail: "Nama dan pesan wajib diisi" });
    }
    const msg: ContactMessage = {
      id: crypto.randomUUID(),
      name: String(payload.name).trim().slice(0, 100),
      phone: String(payload.phone || "").trim().slice(0, 30),
      email: String(payload.email || "").trim().slice(0, 100),
      category: payload.category || "general",
      target_type: payload.target_type || undefined,
      target_id: payload.target_id || undefined,
      target_name: payload.target_name ? String(payload.target_name).trim().slice(0, 150) : undefined,
      error_type: payload.error_type ? String(payload.error_type).trim().slice(0, 100) : undefined,
      message: String(payload.message).trim().slice(0, 2000),
      status: "unread",
      created_at: new Date().toISOString(),
    };
    contactMessages.unshift(msg);
    res.json(msg);
  });

  apiRouter.put("/messages/:id/status", requireAdmin, (req, res) => {
    const msg = contactMessages.find((m) => m.id === req.params.id);
    if (!msg) return res.status(404).json({ detail: "Pesan tidak ditemukan" });
    msg.status = req.body.status || msg.status;
    res.json({ ok: true, status: msg.status });
  });

  apiRouter.delete("/messages/:id", requireAdmin, (req, res) => {
    const idx = contactMessages.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ detail: "Pesan tidak ditemukan" });
    contactMessages.splice(idx, 1);
    res.json({ ok: true });
  });

  // Users / Members
  apiRouter.get("/users", requireAdmin, (_req, res) => {
    res.json([]);
  });

  // Meta
  apiRouter.get("/meta", (req, res) => {
    const provCities = providers.map((p) => p.city);
    const poolCities = pools.map((p) => p.city);
    const cities = Array.from(new Set([...provCities, ...poolCities])).sort();
    res.json({ cities });
  });

  // Stats
  apiRouter.get("/stats", requireAdmin, (req, res) => {
    const confirmed = bookings.filter((b) => b.status === "confirmed").length;
    const checked_in = bookings.filter((b) => b.status === "checked_in").length;
    const revenue = bookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + (b.total_price || 0), 0);

    res.json({
      providers: providers.length,
      pools: pools.length,
      bookings: bookings.length,
      confirmed,
      checked_in,
      revenue,
    });
  });

  // Healthcheck endpoints for container probes
  app.get("/healthz", (_req, res) => {
    res.status(200).send("OK");
  });
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Robots.txt for Search Engines and AI Crawlers (AEO / GEO)
  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain");
    res.send(
`User-agent: *
Allow: /
Disallow: /api/admin
Disallow: /admin

# Allow Generative Engine & Answer Engine Crawlers
User-agent: Google-Extended
Allow: /

User-agent: GPTBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: /sitemap.xml
`
    );
  });

  // Dynamic Sitemap for SEO & GEO Indexing
  app.get("/sitemap.xml", (req, res) => {
    const host = req.get("host") || "swimhub.id";
    const protocol = req.protocol === "https" || req.get("x-forwarded-proto") === "https" ? "https" : "http";
    const baseUrl = `${protocol}://${host}`;
    const today = new Date().toISOString().split("T")[0];

    const staticUrls = [
      { loc: `${baseUrl}/`, priority: "1.0", changefreq: "daily" },
      { loc: `${baseUrl}/pools`, priority: "0.9", changefreq: "daily" },
      { loc: `${baseUrl}/providers`, priority: "0.9", changefreq: "daily" },
      { loc: `${baseUrl}/check-ticket`, priority: "0.8", changefreq: "weekly" },
      { loc: `${baseUrl}/about`, priority: "0.7", changefreq: "monthly" },
      { loc: `${baseUrl}/legal`, priority: "0.5", changefreq: "monthly" },
    ];

    const poolUrls = pools.map((p) => ({
      loc: `${baseUrl}/pools/${getPoolSlug(p)}`,
      priority: "0.8",
      changefreq: "weekly",
    }));

    const providerUrls = providers.map((p) => ({
      loc: `${baseUrl}/providers/${getProviderSlug(p)}`,
      priority: "0.8",
      changefreq: "weekly",
    }));

    const allUrls = [...staticUrls, ...poolUrls, ...providerUrls];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

    res.type("application/xml");
    res.send(xml);
  });

  // Mount API router
  app.use("/api", apiRouter);

  // Global error handler
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("Server unhandled error:", err);
    res.status(500).json({ detail: "Terjadi kesalahan pada server" });
  });

  // Vite middleware in dev, static files in production
  const distPath = path.join(process.cwd(), "dist");
  const indexPath = path.join(distPath, "index.html");
  let hasDist = fs.existsSync(indexPath);
  const isProduction = process.env.NODE_ENV === "production";

  if (isProduction) {
    if (!hasDist) {
      try {
        console.log("dist/index.html not found, running vite build...");
        const { execSync } = await import("child_process");
        execSync("npx vite build", { stdio: "inherit" });
        hasDist = fs.existsSync(indexPath);
      } catch (err) {
        console.error("Auto-build failed on startup:", err);
      }
    }

    if (hasDist) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(indexPath);
      });
    } else {
      app.get("*", (_req, res) => {
        res.status(200).send("<!DOCTYPE html><html><head><title>SwimHub</title></head><body><h1>SwimHub</h1><p>Aplikasi sedang dimuat, silakan muat ulang halaman...</p><script>setTimeout(()=>location.reload(),2000)</script></body></html>");
      });
    }
  } else {
    try {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true, hmr: false },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } catch (err) {
      console.error("Vite middleware error:", err);
      if (hasDist) {
        app.use(express.static(distPath));
        app.get("*", (_req, res) => res.sendFile(indexPath));
      }
    }
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`SwimHub server running on http://0.0.0.0:${PORT} (PID: ${process.pid})`);
  });

  process.on("SIGTERM", () => {
    console.log("SIGTERM received, closing server...");
    server.close(() => {
      process.exit(0);
    });
  });
}

startServer();
