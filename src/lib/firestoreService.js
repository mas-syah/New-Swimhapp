import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db, auth } from "./firebase";
import { matchesSlugOrId } from "./utils";

export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Purge any legacy localStorage tickets to enforce Firestore-only storage
try {
  if (typeof window !== "undefined" && window.localStorage) {
    localStorage.removeItem("swimhub_local_bookings");
  }
} catch (_) {}

// Initial Seed Data to ensure instant readiness
const initialProviders = [
  {
    id: "prov-1",
    name: "Tirta Swim Academy",
    type: "sekolah",
    city: "Jakarta",
    address: "Jl. Kemang Raya No. 21, Jakarta Selatan",
    description: "Sekolah renang bersertifikasi untuk semua usia. Kelas terstruktur dari pemula hingga mahir dengan pelatih berpengalaman.",
    image: "/src/assets/images/swim_school_academy_1791295991334.jpg",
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
    lng: 106.814,
    instagram: "tirtaswim",
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-2",
    name: "Neptune Swimming Club",
    type: "club",
    city: "Bandung",
    address: "Jl. Dago No. 88, Bandung",
    description: "Klub renang kompetitif dengan program latihan atlet dan komunitas hobi. Bergabunglah dengan komunitas perenang aktif.",
    image: "/src/assets/images/olympic_pool_lanes_1791295967246.jpg",
    price_from: 350000,
    price_unit: "bulan",
    phone: "081234567002",
    whatsapp: "6281234567002",
    rating: 0,
    review_count: 0,
    specialties: ["Kompetisi", "Komunitas", "Latihan Atlet"],
    schedule: "Selasa, Kamis, Sabtu, 16:00 - 21:00",
    verified: true,
    lat: -6.885,
    lng: 107.613,
    instagram: "neptuneswim",
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-3",
    name: "Coach Rendra Aquatic",
    type: "coach",
    city: "Jakarta",
    address: "Area Jakarta & sekitarnya (privat)",
    description: "Pelatih renang privat bersertifikat nasional. Fokus pada teknik personal dan perbaikan gaya untuk hasil cepat.",
    image: "/src/assets/images/coach_training_pool_1791295954945.jpg",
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
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-4",
    name: "AquaHeal Therapy Center",
    type: "terapi",
    city: "Surabaya",
    address: "Jl. Raya Gubeng No. 12, Surabaya",
    description: "Pusat terapi air (hidroterapi) untuk rehabilitasi, relaksasi otot, dan pemulihan cedera dengan terapis profesional.",
    image: "/src/assets/images/hydrotherapy_pool_1791295980251.jpg",
    price_from: 300000,
    price_unit: "sesi",
    phone: "081234567004",
    whatsapp: "6281234567004",
    rating: 0,
    review_count: 0,
    specialties: ["Hidroterapi", "Rehabilitasi", "Relaksasi", "Lansia"],
    schedule: "Senin - Jumat, 09:00 - 17:00",
    verified: true,
    lat: -7.265,
    lng: 112.751,
    instagram: "aquaheal",
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-5",
    name: "Dolphin Kids Swim School",
    type: "sekolah",
    city: "Bandung",
    address: "Jl. Setiabudi No. 45, Bandung",
    description: "Spesialis sekolah renang anak dengan metode bermain yang aman dan menyenangkan. Kolam khusus anak tersedia.",
    image: "/src/assets/images/swim_school_academy_1791295991334.jpg",
    price_from: 280000,
    price_unit: "bulan",
    phone: "081234567005",
    whatsapp: "6281234567005",
    rating: 0,
    review_count: 0,
    specialties: ["Anak-anak", "Balita", "Water Play"],
    schedule: "Setiap hari, 08:00 - 18:00",
    verified: true,
    lat: -6.863,
    lng: 107.6045,
    instagram: "dolphinkids",
    created_at: new Date().toISOString(),
  },
  {
    id: "prov-6",
    name: "Coach Maya Performance",
    type: "coach",
    city: "Surabaya",
    address: "Area Surabaya (privat)",
    description: "Pelatih renang wanita spesialis pemula dewasa dan penakut air. Sabar, telaten, dan hasil terbukti.",
    image: "/src/assets/images/coach_training_pool_1791295954945.jpg",
    price_from: 180000,
    price_unit: "sesi",
    phone: "081234567006",
    whatsapp: "6281234567006",
    rating: 0,
    review_count: 0,
    specialties: ["Pemula Dewasa", "Anti Takut Air", "Privat Wanita"],
    schedule: "Fleksibel",
    verified: true,
    lat: -7.29,
    lng: 112.75,
    instagram: "coachmaya",
    created_at: new Date().toISOString(),
  },
];

const initialPools = [
  {
    id: "pool-1",
    name: "Senayan Aquatic Center",
    city: "Jakarta",
    address: "Kompleks GBK, Jl. Pintu Satu Senayan, Jakarta",
    description: "Kolam renang standar olimpiade dengan fasilitas lengkap. Cocok untuk latihan serius maupun rekreasi keluarga.",
    image: "/src/assets/images/hero_aquatic_center_1791295943396.jpg",
    gallery: [
      "/src/assets/images/olympic_pool_lanes_1791295967246.jpg",
      "/src/assets/images/hero_aquatic_center_1791295943396.jpg",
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
    image: "/src/assets/images/olympic_pool_lanes_1791295967246.jpg",
    gallery: [
      "/src/assets/images/hero_aquatic_center_1791295943396.jpg",
    ],
    facilities: ["Seluncuran Air", "Kolam Arus", "Kolam Anak", "Gazebo", "Kantin", "Mushola"],
    open_hours: "07:00 - 20:00",
    phone: "0225678002",
    depth: "0.6m - 1.8m",
    length: "25m",
    rating: 0,
    review_count: 0,
    lat: -6.8926,
    lng: 107.606,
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
    image: "/src/assets/images/hydrotherapy_pool_1791295980251.jpg",
    gallery: [
      "/src/assets/images/hero_aquatic_center_1791295943396.jpg",
    ],
    facilities: ["Indoor Ber-AC", "Air Hangat", "Kolam Semi-Olimpiade", "Ruang Ganti", "Loker", "Cafe"],
    open_hours: "06:00 - 22:00",
    phone: "0315678003",
    depth: "1.2m - 2m",
    length: "25m",
    rating: 0,
    review_count: 0,
    lat: -7.279,
    lng: 112.781,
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

// Initial Seed Data to ensure instant readiness
export const initialReviews = [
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

// Helper: Seed initial data if Firestore collection is empty
export async function ensureFirestoreSeeded() {
  try {
    const provSnap = await getDocs(collection(db, "providers"));
    if (provSnap.empty) {
      for (const p of initialProviders) {
        await setDoc(doc(db, "providers", p.id), p);
      }
      for (const p of initialPools) {
        await setDoc(doc(db, "pools", p.id), p);
      }
    }
    const revSnap = await getDocs(collection(db, "reviews"));
    if (revSnap.empty) {
      for (const r of initialReviews) {
        await setDoc(doc(db, "reviews", r.id), r);
      }
    }
  } catch (err) {
    console.warn("Seeding check:", err);
  }
}

// Auto seed once
ensureFirestoreSeeded();

// ================= PROVIDERS =================
export async function getFirestoreProviders({ type, city, q } = {}) {
  const path = "providers";
  try {
    const snap = await getDocs(collection(db, path));
    let list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (list.length === 0) {
      list = [...initialProviders];
    }

    if (type && type !== "all") {
      list = list.filter((p) => p.type === type);
    }
    if (city && city !== "all") {
      list = list.filter((p) => p.city?.toLowerCase() === city.toLowerCase());
    }
    if (q) {
      const qLower = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(qLower) ||
          p.description?.toLowerCase().includes(qLower) ||
          p.city?.toLowerCase().includes(qLower)
      );
    }
    return list;
  } catch (err) {
    console.warn("Firestore providers read notice, using fallback data:", err);
    let list = [...initialProviders];
    if (type && type !== "all") list = list.filter((p) => p.type === type);
    if (city && city !== "all") list = list.filter((p) => p.city?.toLowerCase() === city.toLowerCase());
    if (q) {
      const qLower = q.toLowerCase();
      list = list.filter((p) => (p.name || "").toLowerCase().includes(qLower));
    }
    return list;
  }
}

export async function getFirestoreProviderById(pid) {
  try {
    const snap = await getDoc(doc(db, "providers", pid));
    if (snap.exists()) return { id: snap.id, ...snap.data() };
  } catch (err) {
    // Continue to slug-based lookup
  }

  try {
    const all = await getFirestoreProviders();
    const match = all.find((p) => matchesSlugOrId(p, pid));
    if (match) return match;
  } catch (err) {
    console.warn("Firestore provider slug lookup fallback notice:", err);
  }

  return initialProviders.find((p) => matchesSlugOrId(p, pid)) || null;
}

export async function addFirestoreProvider(data) {
  const path = "providers";
  try {
    const id = data.id || `prov-${crypto.randomUUID()}`;
    const payload = {
      ...data,
      id,
      created_at: new Date().toISOString(),
      rating: data.rating ?? 0,
      review_count: 0,
    };
    await setDoc(doc(db, "providers", id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateFirestoreProvider(pid, data) {
  const path = `providers/${pid}`;
  try {
    await updateDoc(doc(db, "providers", pid), data);
    return { id: pid, ...data };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreProvider(pid) {
  const path = `providers/${pid}`;
  try {
    await deleteDoc(doc(db, "providers", pid));
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ================= POOLS =================
export async function getFirestorePools({ city, q } = {}) {
  const path = "pools";
  try {
    const snap = await getDocs(collection(db, path));
    let list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (list.length === 0) {
      list = [...initialPools];
    }

    if (city && city !== "all") {
      list = list.filter((p) => p.city?.toLowerCase() === city.toLowerCase());
    }
    if (q) {
      const qLower = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(qLower) ||
          p.description?.toLowerCase().includes(qLower) ||
          p.city?.toLowerCase().includes(qLower)
      );
    }
    return list;
  } catch (err) {
    console.warn("Firestore pools read notice, using fallback data:", err);
    let list = [...initialPools];
    if (city && city !== "all") list = list.filter((p) => p.city?.toLowerCase() === city.toLowerCase());
    if (q) {
      const qLower = q.toLowerCase();
      list = list.filter((p) => (p.name || "").toLowerCase().includes(qLower));
    }
    return list;
  }
}

export async function getFirestorePoolById(pid) {
  try {
    const snap = await getDoc(doc(db, "pools", pid));
    if (snap.exists()) return { id: snap.id, ...snap.data() };
  } catch (err) {
    // Continue to slug-based lookup
  }

  try {
    const all = await getFirestorePools();
    const match = all.find((p) => matchesSlugOrId(p, pid));
    if (match) return match;
  } catch (err) {
    console.warn("Firestore pool slug lookup fallback notice:", err);
  }

  return initialPools.find((p) => matchesSlugOrId(p, pid)) || null;
}

export async function addFirestorePool(data) {
  const path = "pools";
  try {
    const id = data.id || `pool-${crypto.randomUUID()}`;
    const payload = {
      ...data,
      id,
      created_at: new Date().toISOString(),
      rating: data.rating ?? 0,
      review_count: 0,
      gallery: data.gallery || [],
      facilities: data.facilities || [],
      ticket_types: data.ticket_types || [],
      time_slots: data.time_slots || [],
      booking_disabled: Boolean(data.booking_disabled),
    };
    await setDoc(doc(db, "pools", id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateFirestorePool(pid, data) {
  const path = `pools/${pid}`;
  try {
    await updateDoc(doc(db, "pools", pid), data);
    return { id: pid, ...data };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteFirestorePool(pid) {
  const path = `pools/${pid}`;
  try {
    await deleteDoc(doc(db, "pools", pid));
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ================= BOOKINGS =================
function genCode(prefix = "TKT") {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let str = "";
  for (let i = 0; i < 6; i++) {
    str += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${str}`;
}

export async function createFirestoreBooking(payload) {
  const path = "bookings";
  try {
    let pool = null;
    try {
      pool = await getFirestorePoolById(payload.pool_id);
    } catch (e) {
      console.warn("Could not fetch pool from firestore:", e);
    }
    if (!pool) {
      pool = initialPools.find((p) => p.id === payload.pool_id);
    }

    if (pool && pool.booking_disabled) {
      throw new Error("Pemesanan e-tiket online untuk kolam ini sedang dinonaktifkan oleh pengelola.");
    }

    const poolName = pool?.name || payload.pool_name || "Kolam Renang";

    // Determine weekend vs weekday from visit date
    const visitDate = new Date((payload.date || "") + "T00:00:00");
    const day = isNaN(visitDate.getTime()) ? new Date().getDay() : visitDate.getDay();
    const isWeekend = day === 0 || day === 6; // 0 = Sunday, 6 = Saturday
    const dayType = isWeekend ? "weekend" : "weekday";

    let items = [];
    let totalPrice = 0;
    let totalQty = 0;
    let ticketTypeStr = "";

    if (Array.isArray(payload.items) && payload.items.length > 0) {
      for (const item of payload.items) {
        const itemQty = Number(item.quantity) || 0;
        if (itemQty <= 0) continue;
        const tt = pool?.ticket_types?.find((t) => t.name === (item.ticket_type || item.name));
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
      let unitPrice = 0;
      for (const tt of pool?.ticket_types || []) {
        if (tt.name === payload.ticket_type) {
          if (isWeekend) {
            unitPrice = tt.price_weekend ?? tt.price_weekday ?? tt.price ?? 0;
          } else {
            unitPrice = tt.price_weekday ?? tt.price ?? 0;
          }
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

    if (totalQty < 1) {
      throw new Error("Jumlah tiket minimal 1");
    }

    const id = crypto.randomUUID();
    const code = genCode();

    const booking = {
      id,
      code,
      ticket_code: code,
      pool_id: payload.pool_id,
      pool_name: poolName,
      customer_name: payload.customer_name,
      customer_phone: payload.customer_phone,
      user_id: payload.user_id || null,
      user_email: payload.user_email || null,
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

    // Simpan eksklusif ke database Firestore
    await setDoc(doc(db, "bookings", id), booking);

    // Sinkronisasi data member ke koleksi users di Firestore
    if (payload.user_id) {
      try {
        await syncFirestoreUser({
          uid: payload.user_id,
          displayName: payload.customer_name,
          email: payload.user_email,
          phoneNumber: payload.customer_phone,
        });
      } catch (_) {}
    }

    // Pastikan cache lokal lama dibersihkan agar hanya tersimpan di Firebase
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        localStorage.removeItem("swimhub_local_bookings");
      }
    } catch (_) {}

    return booking;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function getFirestoreBookingByCode(code) {
  const path = "bookings";
  const codeUpper = (code || "").trim().toUpperCase();
  if (!codeUpper) return null;

  try {
    const q = query(collection(db, "bookings"), where("code", "==", codeUpper));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const docData = snap.docs[0];
      const data = docData.data();
      return { id: docData.id, ...data, ticket_code: data.code || data.ticket_code || codeUpper };
    }
  } catch (err) {
    console.warn("Firestore get booking error:", err);
    handleFirestoreError(err, OperationType.GET, path);
  }

  return null;
}

export async function getFirestoreBookings() {
  const path = "bookings";
  try {
    const snap = await getDocs(collection(db, "bookings"));
    const list = snap.docs.map((d) => {
      const data = d.data();
      return { id: d.id, ...data, ticket_code: data.code || data.ticket_code };
    });
    list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    return list;
  } catch (err) {
    console.warn("Firestore list bookings error:", err);
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateFirestoreBookingStatus(bid, status) {
  const path = `bookings/${bid}`;
  try {
    await updateDoc(doc(db, "bookings", bid), { status });
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ================= REVIEWS =================
export async function getFirestoreReviews(targetType, targetId) {
  const path = "reviews";
  try {
    let q;
    if (targetType && targetId) {
      q = query(
        collection(db, "reviews"),
        where("target_type", "==", targetType),
        where("target_id", "==", targetId)
      );
    } else {
      q = collection(db, "reviews");
    }
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function recomputeFirestoreRating(targetType, targetId) {
  if (!targetType || !targetId) return;
  try {
    const reviews = await getFirestoreReviews(targetType, targetId);
    const count = reviews.length;
    const avg =
      count > 0
        ? Math.round((reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / count) * 10) / 10
        : 0;

    const collectionName = targetType === "provider" ? "providers" : "pools";
    await updateDoc(doc(db, collectionName, targetId), {
      review_count: count,
      rating: avg,
    });
  } catch (err) {
    console.warn("recomputeFirestoreRating failed:", err);
  }
}

export async function addFirestoreReview(payload) {
  const path = "reviews";
  try {
    const id = crypto.randomUUID();
    const review = {
      id,
      target_type: payload.target_type,
      target_id: payload.target_id,
      name: payload.name.trim(),
      rating: Number(payload.rating),
      comment: payload.comment || "",
      created_at: new Date().toISOString(),
    };
    await setDoc(doc(db, "reviews", id), review);
    // Recompute target rating & review_count
    await recomputeFirestoreRating(payload.target_type, payload.target_id);
    return review;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function getAllFirestoreReviews() {
  const path = "reviews";
  try {
    const snap = await getDocs(collection(db, "reviews"));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteFirestoreReview(rid) {
  const path = `reviews/${rid}`;
  try {
    let targetType = null;
    let targetId = null;
    try {
      const snap = await getDoc(doc(db, "reviews", rid));
      if (snap.exists()) {
        const d = snap.data();
        targetType = d.target_type;
        targetId = d.target_id;
      }
    } catch (e) {
      console.warn("Could not read review before delete:", e);
    }

    await deleteDoc(doc(db, "reviews", rid));

    if (targetType && targetId) {
      await recomputeFirestoreRating(targetType, targetId);
    }
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Contact Messages
export async function createFirestoreMessage(payload) {
  const path = "contact_messages";
  try {
    const id = `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newDoc = {
      id,
      name: (payload.name || "").trim(),
      phone: (payload.phone || "").trim(),
      email: (payload.email || "").trim(),
      category: payload.category || "general",
      target_type: payload.target_type || null,
      target_id: payload.target_id || null,
      target_name: payload.target_name || null,
      error_type: payload.error_type || null,
      message: (payload.message || "").trim(),
      status: "unread",
      created_at: new Date().toISOString(),
    };
    await setDoc(doc(db, "contact_messages", id), newDoc);
    return newDoc;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function getFirestoreMessages() {
  const path = "contact_messages";
  try {
    const snap = await getDocs(collection(db, "contact_messages"));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateFirestoreMessageStatus(id, status) {
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, "contact_messages", id), { status });
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreMessage(id) {
  const path = `contact_messages/${id}`;
  try {
    await deleteDoc(doc(db, "contact_messages", id));
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ================= USERS / MEMBERS =================
export async function syncFirestoreUser(userData) {
  if (!userData?.uid) return;
  const path = `users/${userData.uid}`;
  try {
    const userRef = doc(db, "users", userData.uid);
    const snap = await getDoc(userRef);
    const now = new Date().toISOString();
    if (snap.exists()) {
      await updateDoc(userRef, {
        displayName: userData.displayName || snap.data().displayName || "Member SwimHub",
        email: userData.email || snap.data().email || "",
        photoURL: userData.photoURL || snap.data().photoURL || "",
        phoneNumber: userData.phoneNumber || snap.data().phoneNumber || "",
        last_active: now,
      });
    } else {
      await setDoc(userRef, {
        id: userData.uid,
        displayName: userData.displayName || "Member SwimHub",
        email: userData.email || "",
        photoURL: userData.photoURL || "",
        phoneNumber: userData.phoneNumber || "",
        created_at: now,
        last_active: now,
      });
    }
  } catch (err) {
    console.warn("syncFirestoreUser warning:", err);
  }
}

export async function getFirestoreUsers() {
  const path = "users";
  try {
    const snap = await getDocs(collection(db, "users"));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort(
      (a, b) =>
        new Date(b.last_active || b.created_at || 0) -
        new Date(a.last_active || a.created_at || 0)
    );
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}


