import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Lock,
  LogOut,
  Users,
  Waves,
  Ticket,
  Star,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  TrendingUp,
  LayoutDashboard,
  ShieldAlert,
  Search,
  FileSpreadsheet,
  Filter,
  X,
  RotateCcw,
  Mail,
  MessageCircle,
  Home,
  ArrowLeft,
  UserCheck,
  User,
  Calendar,
  Phone,
  ExternalLink,
  Eye,
  Copy,
  Check,
  Clock,
  MapPin,
  QrCode,
  DollarSign,
} from "lucide-react";
import { CsvImportModal } from "@/components/CsvImportModal";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { Pagination } from "@/components/Pagination";
import {
  api,
  getAdminToken,
  setAdminToken,
  adminHeaders,
  formatRupiah,
  PROVIDER_TYPES,
  typeLabel,
  waLink,
  extractCoordinatesFromMapsUrl,
  extractImageUrlFromMapsUrl,
} from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { getPoolSlug, getProviderSlug } from "@/lib/utils";

export function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState("overview"); // overview | providers | pools | bookings | reviews | messages

  // Data states
  const [stats, setStats] = useState(null);
  const [providers, setProviders] = useState([]);
  const [pools, setPools] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messageSearch, setMessageSearch] = useState("");
  const [messageCategoryFilter, setMessageCategoryFilter] = useState("all");
  const [messageStatusFilter, setMessageStatusFilter] = useState("all");
  const [members, setMembers] = useState([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberFilter, setMemberFilter] = useState("all"); // all | has_active | has_booking | no_booking
  const [memberSort, setMemberSort] = useState("recent"); // recent | most_bookings | highest_spent | name
  const [selectedMemberForTickets, setSelectedMemberForTickets] = useState(null);
  const [showMemberTicketsModal, setShowMemberTicketsModal] = useState(false);
  const [copiedMemberTicketCode, setCopiedMemberTicketCode] = useState(null);
  const [loading, setLoading] = useState(false);

  // Modal forms
  const [showProviderModal, setShowProviderModal] = useState(false);
  const [providerForm, setProviderForm] = useState({
    name: "",
    type: "sekolah",
    city: "Jakarta",
    address: "",
    description: "",
    image: "/src/assets/images/swim_school_academy_1791295991334.jpg",
    price_from: 250000,
    price_unit: "bulan",
    phone: "081234567001",
    whatsapp: "6281234567001",
    specialties: "Anak-anak, Dewasa",
    schedule: "Senin - Sabtu",
    verified: true,
    lat: -6.2,
    lng: 106.8,
    maps_url: "",
    instagram: "",
    threads: "",
  });

  const [showPoolModal, setShowPoolModal] = useState(false);
  const [poolForm, setPoolForm] = useState({
    name: "",
    city: "Jakarta",
    address: "",
    description: "",
    image: "/src/assets/images/hero_aquatic_center_1791295943396.jpg",
    gallery: [
      "/src/assets/images/olympic_pool_lanes_1791295967246.jpg",
    ],
    length: "50m",
    depth: "1.4m - 2m",
    open_hours: "06:00 - 21:00",
    phone: "0215678000",
    instagram: "",
    threads: "",
    facilities: "Kolam Olimpiade, Ruang Ganti, Loker",
    ticket_types: [
      { name: "Dewasa", price: 50000, price_weekday: 50000, price_weekend: 65000 },
      { name: "Anak", price: 30000, price_weekday: 30000, price_weekend: 40000 },
    ],
    has_time_slots: false,
    time_slots_str: "07:00 - 10:00, 10:00 - 13:00, 14:00 - 17:00, 18:00 - 21:00",
    booking_disabled: false,
    lat: -6.21,
    lng: 106.8,
    maps_url: "",
  });

  // Edit States & Forms
  const [editingProvider, setEditingProvider] = useState(null);
  const [showEditProviderModal, setShowEditProviderModal] = useState(false);

  const [editingPool, setEditingPool] = useState(null);
  const [showEditPoolModal, setShowEditPoolModal] = useState(false);

  // CSV Import / Export states
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvEntityType, setCsvEntityType] = useState("providers"); // "providers" | "pools"

  // Filter & Search states
  // Tab 2: Providers
  const [providerSearch, setProviderSearch] = useState("");
  const [providerTypeFilter, setProviderTypeFilter] = useState("all");
  const [providerVerifiedFilter, setProviderVerifiedFilter] = useState("all");
  const [providerCityFilter, setProviderCityFilter] = useState("all");

  // Tab 3: Pools
  const [poolSearch, setPoolSearch] = useState("");
  const [poolCityFilter, setPoolCityFilter] = useState("all");
  const [poolBookingFilter, setPoolBookingFilter] = useState("all"); // all | active | disabled

  // Tab 4: Bookings
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [bookingDateFilter, setBookingDateFilter] = useState("all");
  const [selectedBookingDetail, setSelectedBookingDetail] = useState(null);

  // Tab 5: Reviews
  const [reviewSearch, setReviewSearch] = useState("");
  const [reviewRatingFilter, setReviewRatingFilter] = useState("all");
  const [reviewTypeFilter, setReviewTypeFilter] = useState("all");

  // Unique cities list for dropdown filters
  const providerCities = useMemo(() => {
    return Array.from(new Set(providers.map((p) => p.city).filter(Boolean))).sort();
  }, [providers]);

  const poolCities = useMemo(() => {
    return Array.from(new Set(pools.map((p) => p.city).filter(Boolean))).sort();
  }, [pools]);

  // Computed Filtered Lists
  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      if (providerSearch.trim()) {
        const query = providerSearch.toLowerCase();
        const nameMatch = (p.name || "").toLowerCase().includes(query);
        const cityMatch = (p.city || "").toLowerCase().includes(query);
        const addressMatch = (p.address || "").toLowerCase().includes(query);
        const specMatch = Array.isArray(p.specialties)
          ? p.specialties.some((s) => s.toLowerCase().includes(query))
          : (p.specialties || "").toLowerCase().includes(query);
        if (!nameMatch && !cityMatch && !addressMatch && !specMatch) return false;
      }
      if (providerTypeFilter !== "all" && p.type !== providerTypeFilter) {
        return false;
      }
      if (providerVerifiedFilter === "verified" && !p.verified) {
        return false;
      }
      if (providerVerifiedFilter === "unverified" && p.verified) {
        return false;
      }
      if (providerCityFilter !== "all" && p.city !== providerCityFilter) {
        return false;
      }
      return true;
    });
  }, [providers, providerSearch, providerTypeFilter, providerVerifiedFilter, providerCityFilter]);

  const filteredPools = useMemo(() => {
    return pools.filter((p) => {
      if (poolSearch.trim()) {
        const query = poolSearch.toLowerCase();
        const nameMatch = (p.name || "").toLowerCase().includes(query);
        const cityMatch = (p.city || "").toLowerCase().includes(query);
        const addressMatch = (p.address || "").toLowerCase().includes(query);
        const facMatch = Array.isArray(p.facilities)
          ? p.facilities.some((f) => f.toLowerCase().includes(query))
          : (p.facilities || "").toLowerCase().includes(query);
        if (!nameMatch && !cityMatch && !addressMatch && !facMatch) return false;
      }
      if (poolCityFilter !== "all" && p.city !== poolCityFilter) {
        return false;
      }
      if (poolBookingFilter === "active" && p.booking_disabled) {
        return false;
      }
      if (poolBookingFilter === "disabled" && !p.booking_disabled) {
        return false;
      }
      return true;
    });
  }, [pools, poolSearch, poolCityFilter, poolBookingFilter]);

  const filteredBookings = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    return bookings.filter((b) => {
      if (bookingSearch.trim()) {
        const query = bookingSearch.toLowerCase();
        const codeMatch = (b.code || b.ticket_code || "").toLowerCase().includes(query);
        const nameMatch = (b.customer_name || "").toLowerCase().includes(query);
        const phoneMatch = (b.customer_phone || "").toLowerCase().includes(query);
        const poolMatch = (b.pool_name || "").toLowerCase().includes(query);
        if (!codeMatch && !nameMatch && !phoneMatch && !poolMatch) return false;
      }
      if (bookingStatusFilter !== "all" && b.status !== bookingStatusFilter) {
        return false;
      }
      if (bookingDateFilter === "today" && b.date !== todayStr) {
        return false;
      }
      return true;
    });
  }, [bookings, bookingSearch, bookingStatusFilter, bookingDateFilter]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (reviewSearch.trim()) {
        const query = reviewSearch.toLowerCase();
        const targetMatch = (r.target_name || "").toLowerCase().includes(query);
        const nameMatch = (r.name || "").toLowerCase().includes(query);
        const commentMatch = (r.comment || "").toLowerCase().includes(query);
        if (!targetMatch && !nameMatch && !commentMatch) return false;
      }
      if (reviewRatingFilter !== "all" && Number(r.rating) !== Number(reviewRatingFilter)) {
        return false;
      }
      if (reviewTypeFilter !== "all" && r.target_type !== reviewTypeFilter) {
        return false;
      }
      return true;
    });
  }, [reviews, reviewSearch, reviewRatingFilter, reviewTypeFilter]);

  const unreadMessagesCount = useMemo(() => {
    return messages.filter((m) => m.status === "unread").length;
  }, [messages]);

  const filteredMessages = useMemo(() => {
    return messages.filter((m) => {
      if (messageSearch.trim()) {
        const query = messageSearch.toLowerCase();
        const nameMatch = (m.name || "").toLowerCase().includes(query);
        const phoneMatch = (m.phone || "").toLowerCase().includes(query);
        const emailMatch = (m.email || "").toLowerCase().includes(query);
        const msgMatch = (m.message || "").toLowerCase().includes(query);
        if (!nameMatch && !phoneMatch && !emailMatch && !msgMatch) return false;
      }
      if (messageCategoryFilter !== "all" && m.category !== messageCategoryFilter) {
        return false;
      }
      if (messageStatusFilter !== "all" && m.status !== messageStatusFilter) {
        return false;
      }
      return true;
    });
  }, [messages, messageSearch, messageCategoryFilter, messageStatusFilter]);

  // Check existing token
  useEffect(() => {
    const token = getAdminToken();
    if (token) {
      setIsLoggedIn(true);
      loadAdminData();
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoginError("");
      const res = await api.post("/admin/login", { passcode });
      setAdminToken(res.data.token);
      setIsLoggedIn(true);
      toast.success("Berhasil masuk portal admin");
      loadAdminData();
    } catch (err) {
      setLoginError(err.response?.data?.detail || "Passcode salah!");
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setIsLoggedIn(false);
    toast.info("Anda telah keluar dari admin");
  };

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, provRes, poolRes, bookRes, revRes, msgRes, usersRes] = await Promise.all([
        api.get("/stats", { headers: adminHeaders() }),
        api.get("/providers"),
        api.get("/pools"),
        api.get("/bookings", { headers: adminHeaders() }),
        api.get("/admin/reviews", { headers: adminHeaders() }),
        api.get("/messages", { headers: adminHeaders() }),
        api.get("/users").catch(() => ({ data: [] })),
      ]);
      setStats(statsRes.data);
      setProviders(provRes.data);
      setPools(poolRes.data);
      setBookings(bookRes.data);
      setReviews(revRes.data);
      setMessages(msgRes?.data || []);
      setMembers(usersRes?.data || []);
    } catch (err) {
      console.error("Gagal mengambil data admin", err);
      if (err.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  // Enriched Members Directory (combines /users with actual bookings activity)
  const enrichedMembers = useMemo(() => {
    const userMap = new Map();

    // 1. Tambahkan seluruh member terdaftar dari koleksi /users Firestore
    for (const u of members) {
      const key = (u.id || u.uid || u.email || "").toLowerCase();
      if (!key) continue;
      userMap.set(key, {
        id: u.id || u.uid,
        displayName: u.displayName || u.name || "Member SwimHub",
        email: u.email || "",
        photoURL: u.photoURL || "",
        phoneNumber: u.phoneNumber || u.phone || "",
        created_at: u.created_at || "",
        last_active: u.last_active || u.created_at || "",
        isRegisteredAccount: true,
        bookings: [],
        totalSpent: 0,
        activeTickets: 0,
      });
    }

    // 2. Hubungkan atau tambahkan data dari koleksi bookings
    for (const b of bookings) {
      const uIdKey = b.user_id ? b.user_id.toLowerCase() : "";
      const uEmailKey = b.user_email ? b.user_email.toLowerCase() : "";
      const uPhoneKey = b.customer_phone ? b.customer_phone.replace(/[^0-9]/g, "") : "";

      let memberEntry = null;
      if (uIdKey && userMap.has(uIdKey)) {
        memberEntry = userMap.get(uIdKey);
      } else if (uEmailKey && userMap.has(uEmailKey)) {
        memberEntry = userMap.get(uEmailKey);
      }

      if (!memberEntry) {
        const primaryKey = uIdKey || uEmailKey || uPhoneKey || (b.customer_name || "cust").toLowerCase();
        memberEntry = {
          id: b.user_id || `cust-${b.id}`,
          displayName: b.customer_name || "Pengunjung Kolam",
          email: b.user_email || "",
          photoURL: "",
          phoneNumber: b.customer_phone || "",
          created_at: b.created_at || new Date().toISOString(),
          last_active: b.created_at || new Date().toISOString(),
          isRegisteredAccount: Boolean(b.user_id),
          bookings: [],
          totalSpent: 0,
          activeTickets: 0,
        };
        userMap.set(primaryKey, memberEntry);
      }

      if (!memberEntry.phoneNumber && b.customer_phone) {
        memberEntry.phoneNumber = b.customer_phone;
      }
      if (!memberEntry.email && b.user_email) {
        memberEntry.email = b.user_email;
      }

      memberEntry.bookings.push(b);
      if (b.status !== "cancelled") {
        memberEntry.totalSpent += Number(b.total_price || 0);
      }
      if (b.status === "confirmed") {
        memberEntry.activeTickets += 1;
      }
      if (b.created_at && (!memberEntry.last_active || new Date(b.created_at) > new Date(memberEntry.last_active))) {
        memberEntry.last_active = b.created_at;
      }
    }

    // Sort bookings descending per member
    for (const m of userMap.values()) {
      m.bookings.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }

    return Array.from(userMap.values());
  }, [members, bookings]);

  // Filter & sort members
  const filteredMembers = useMemo(() => {
    return enrichedMembers
      .filter((m) => {
        if (memberSearch.trim()) {
          const q = memberSearch.toLowerCase();
          const matchName = (m.displayName || "").toLowerCase().includes(q);
          const matchEmail = (m.email || "").toLowerCase().includes(q);
          const matchPhone = (m.phoneNumber || "").toLowerCase().includes(q);
          if (!matchName && !matchEmail && !matchPhone) return false;
        }

        if (memberFilter === "has_active") {
          return m.activeTickets > 0;
        }
        if (memberFilter === "no_booking") {
          return m.bookings.length === 0;
        }
        if (memberFilter === "has_booking") {
          return m.bookings.length > 0;
        }
        return true;
      })
      .sort((a, b) => {
        if (memberSort === "most_bookings") {
          return b.bookings.length - a.bookings.length;
        }
        if (memberSort === "highest_spent") {
          return b.totalSpent - a.totalSpent;
        }
        if (memberSort === "name") {
          return (a.displayName || "").localeCompare(b.displayName || "");
        }
        return new Date(b.last_active || b.created_at || 0) - new Date(a.last_active || a.created_at || 0);
      });
  }, [enrichedMembers, memberSearch, memberFilter, memberSort]);

  const membersWithBookingsCount = useMemo(() => {
    return enrichedMembers.filter((m) => m.bookings.length > 0).length;
  }, [enrichedMembers]);

  const totalMemberTickets = useMemo(() => {
    return enrichedMembers.reduce((sum, m) => sum + m.bookings.reduce((s, b) => s + (b.quantity || 1), 0), 0);
  }, [enrichedMembers]);

  const totalMemberSpent = useMemo(() => {
    return enrichedMembers.reduce((sum, m) => sum + m.totalSpent, 0);
  }, [enrichedMembers]);

  // Pagination states for all Admin listing tabs (10 items per page)
  const ADMIN_PAGE_SIZE = 10;
  const [providerPage, setProviderPage] = useState(1);
  const [poolPage, setPoolPage] = useState(1);
  const [bookingPage, setBookingPage] = useState(1);
  const [memberPage, setMemberPage] = useState(1);
  const [reviewPage, setReviewPage] = useState(1);
  const [messagePage, setMessagePage] = useState(1);

  // Auto-reset page numbers when searches or filters change
  useEffect(() => { setProviderPage(1); }, [providerSearch, providerTypeFilter, providerVerifiedFilter, providerCityFilter]);
  useEffect(() => { setPoolPage(1); }, [poolSearch, poolCityFilter]);
  useEffect(() => { setBookingPage(1); }, [bookingSearch, bookingStatusFilter, bookingDateFilter]);
  useEffect(() => { setMemberPage(1); }, [memberSearch, memberFilter, memberSort]);
  useEffect(() => { setReviewPage(1); }, [reviewSearch, reviewRatingFilter, reviewTypeFilter]);
  useEffect(() => { setMessagePage(1); }, [messageSearch, messageCategoryFilter, messageStatusFilter]);

  // Sliced lists for current active page
  const paginatedProviders = useMemo(() => {
    const start = (providerPage - 1) * ADMIN_PAGE_SIZE;
    return filteredProviders.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredProviders, providerPage]);

  const paginatedPools = useMemo(() => {
    const start = (poolPage - 1) * ADMIN_PAGE_SIZE;
    return filteredPools.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredPools, poolPage]);

  const paginatedBookings = useMemo(() => {
    const start = (bookingPage - 1) * ADMIN_PAGE_SIZE;
    return filteredBookings.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredBookings, bookingPage]);

  const paginatedReviews = useMemo(() => {
    const start = (reviewPage - 1) * ADMIN_PAGE_SIZE;
    return filteredReviews.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredReviews, reviewPage]);

  const paginatedMessages = useMemo(() => {
    const start = (messagePage - 1) * ADMIN_PAGE_SIZE;
    return filteredMessages.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredMessages, messagePage]);

  const paginatedMembers = useMemo(() => {
    const start = (memberPage - 1) * ADMIN_PAGE_SIZE;
    return filteredMembers.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredMembers, memberPage]);

  // Provider CRUD
  const handleSaveProvider = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...providerForm,
        price_from: Number(providerForm.price_from),
        specialties: typeof providerForm.specialties === "string"
          ? providerForm.specialties.split(",").map((s) => s.trim())
          : providerForm.specialties,
        lat: Number(providerForm.lat) || -6.2,
        lng: Number(providerForm.lng) || 106.8,
        maps_url: providerForm.maps_url?.trim() || "",
        instagram: providerForm.instagram?.trim() || "",
        threads: providerForm.threads?.trim() || "",
      };

      await api.post("/providers", payload, { headers: adminHeaders() });
      toast.success("Penyedia les renang berhasil ditambahkan");
      setShowProviderModal(false);
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Gagal menyimpan penyedia");
    }
  };

  const handleDeleteProvider = async (pid) => {
    if (!window.confirm("Yakin ingin menghapus penyedia ini?")) return;
    try {
      await api.delete(`/providers/${pid}`, { headers: adminHeaders() });
      toast.success("Penyedia dihapus");
      loadAdminData();
    } catch (err) {
      toast.error("Gagal menghapus");
    }
  };

  const openEditProvider = (p) => {
    setEditingProvider({
      ...p,
      maps_url: p.maps_url || p.google_maps_url || "",
      verified: p.verified !== undefined ? Boolean(p.verified) : true,
      specialties: Array.isArray(p.specialties) ? p.specialties.join(", ") : p.specialties || "",
      instagram: p.instagram || "",
      threads: p.threads || "",
    });
    setShowEditProviderModal(true);
  };

  const handleUpdateProvider = async (e) => {
    e.preventDefault();
    if (!editingProvider) return;
    try {
      const payload = {
        ...editingProvider,
        price_from: Number(editingProvider.price_from),
        specialties: typeof editingProvider.specialties === "string"
          ? editingProvider.specialties.split(",").map((s) => s.trim()).filter(Boolean)
          : editingProvider.specialties,
        lat: Number(editingProvider.lat) || -6.2,
        lng: Number(editingProvider.lng) || 106.8,
        maps_url: editingProvider.maps_url?.trim() || "",
        instagram: editingProvider.instagram?.trim() || "",
        threads: editingProvider.threads?.trim() || "",
      };

      await api.put(`/providers/${editingProvider.id}`, payload, { headers: adminHeaders() });
      const targetSlug = getProviderSlug(payload);
      toast.success("Penyedia les renang berhasil diperbarui!", {
        action: {
          label: "Buka Halaman",
          onClick: () => window.open(`/providers/${targetSlug}`, "_blank"),
        },
      });
      setShowEditProviderModal(false);
      setEditingProvider(null);
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Gagal memperbarui penyedia");
    }
  };

  // Pool CRUD
  const handleSavePool = async (e) => {
    e.preventDefault();
    try {
      const formattedTickets = (poolForm.ticket_types && poolForm.ticket_types.length > 0)
        ? poolForm.ticket_types.filter((t) => t.name.trim()).map((t) => {
            const pw = Number(t.price_weekday ?? t.price) || 0;
            const pe = Number(t.price_weekend ?? t.price ?? pw) || pw;
            return {
              name: t.name.trim(),
              price: pw,
              price_weekday: pw,
              price_weekend: pe,
            };
          })
        : [
            { name: "Dewasa", price: 50000, price_weekday: 50000, price_weekend: 65000 },
            { name: "Anak", price: 30000, price_weekday: 30000, price_weekend: 40000 },
          ];

      const formattedGallery = Array.isArray(poolForm.gallery)
        ? poolForm.gallery.map((g) => (typeof g === "string" ? g.trim() : "")).filter(Boolean)
        : [];

      const payload = {
        name: poolForm.name,
        city: poolForm.city,
        address: poolForm.address,
        description: poolForm.description,
        image: poolForm.image,
        gallery: formattedGallery,
        length: poolForm.length,
        depth: poolForm.depth,
        open_hours: poolForm.open_hours,
        phone: poolForm.phone,
        instagram: poolForm.instagram?.trim() || "",
        threads: poolForm.threads?.trim() || "",
        facilities: typeof poolForm.facilities === "string"
          ? poolForm.facilities.split(",").map((s) => s.trim())
          : poolForm.facilities,
        ticket_types: formattedTickets,
        time_slots: poolForm.has_time_slots
          ? (poolForm.time_slots_str || "").split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        booking_disabled: Boolean(poolForm.booking_disabled),
        lat: Number(poolForm.lat) || -6.21,
        lng: Number(poolForm.lng) || 106.8,
        maps_url: poolForm.maps_url?.trim() || "",
      };

      await api.post("/pools", payload, { headers: adminHeaders() });
      toast.success("Kolam renang berhasil ditambahkan");
      setShowPoolModal(false);
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Gagal menyimpan kolam");
    }
  };

  const handleDeletePool = async (pid) => {
    if (!window.confirm("Yakin ingin menghapus kolam ini?")) return;
    try {
      await api.delete(`/pools/${pid}`, { headers: adminHeaders() });
      toast.success("Kolam dihapus");
      loadAdminData();
    } catch (err) {
      toast.error("Gagal menghapus");
    }
  };

  const openEditPool = (p) => {
    const loadedTicketTypes = Array.isArray(p.ticket_types) && p.ticket_types.length > 0
      ? p.ticket_types.map((t) => {
          const pw = Number(t.price_weekday ?? t.price) || 0;
          const pe = Number(t.price_weekend ?? t.price ?? pw) || pw;
          return {
            name: t.name || "",
            price: pw,
            price_weekday: pw,
            price_weekend: pe,
          };
        })
      : [
          { name: "Dewasa", price: 50000, price_weekday: 50000, price_weekend: 65000 },
          { name: "Anak", price: 30000, price_weekday: 30000, price_weekend: 40000 },
        ];

    const loadedGallery = Array.isArray(p.gallery)
      ? p.gallery.filter(Boolean)
      : [];

    const loadedTimeSlots = Array.isArray(p.time_slots) ? p.time_slots : [];

    setEditingPool({
      ...p,
      maps_url: p.maps_url || p.google_maps_url || "",
      gallery: loadedGallery,
      ticket_types: loadedTicketTypes,
      has_time_slots: loadedTimeSlots.length > 0,
      time_slots_str: loadedTimeSlots.join(", "),
      facilities: Array.isArray(p.facilities) ? p.facilities.join(", ") : p.facilities || "",
      booking_disabled: Boolean(p.booking_disabled),
      instagram: p.instagram || "",
      threads: p.threads || "",
    });
    setShowEditPoolModal(true);
  };

  const handleUpdatePool = async (e) => {
    e.preventDefault();
    if (!editingPool) return;
    try {
      const formattedTickets = (editingPool.ticket_types && editingPool.ticket_types.length > 0)
        ? editingPool.ticket_types.filter((t) => t.name.trim()).map((t) => {
            const pw = Number(t.price_weekday ?? t.price) || 0;
            const pe = Number(t.price_weekend ?? t.price ?? pw) || pw;
            return {
              name: t.name.trim(),
              price: pw,
              price_weekday: pw,
              price_weekend: pe,
            };
          })
        : [
            { name: "Dewasa", price: 50000, price_weekday: 50000, price_weekend: 65000 },
            { name: "Anak", price: 30000, price_weekday: 30000, price_weekend: 40000 },
          ];

      const formattedGallery = Array.isArray(editingPool.gallery)
        ? editingPool.gallery.map((g) => (typeof g === "string" ? g.trim() : "")).filter(Boolean)
        : [];

      const finalTimeSlots = editingPool.has_time_slots
        ? (editingPool.time_slots_str || "").split(",").map((s) => s.trim()).filter(Boolean)
        : [];

      const payload = {
        ...editingPool,
        gallery: formattedGallery,
        instagram: editingPool.instagram?.trim() || "",
        threads: editingPool.threads?.trim() || "",
        facilities: typeof editingPool.facilities === "string"
          ? editingPool.facilities.split(",").map((s) => s.trim()).filter(Boolean)
          : editingPool.facilities,
        ticket_types: formattedTickets,
        time_slots: finalTimeSlots,
        booking_disabled: Boolean(editingPool.booking_disabled),
        lat: Number(editingPool.lat) || -6.21,
        lng: Number(editingPool.lng) || 106.8,
        maps_url: editingPool.maps_url?.trim() || "",
      };

      await api.put(`/pools/${editingPool.id}`, payload, { headers: adminHeaders() });
      const targetSlug = getPoolSlug(payload);
      toast.success("Data kolam renang berhasil diperbarui!", {
        action: {
          label: "Buka Halaman",
          onClick: () => window.open(`/pools/${targetSlug}`, "_blank"),
        },
      });
      setShowEditPoolModal(false);
      setEditingPool(null);
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Gagal memperbarui kolam");
    }
  };

  // Booking status update
  const handleUpdateBookingStatus = async (bid, status) => {
    try {
      await api.put(`/bookings/${bid}/status`, { status }, { headers: adminHeaders() });
      toast.success(`Status tiket diubah menjadi ${status}`);
      loadAdminData();
    } catch (err) {
      toast.error("Gagal memperbarui status");
    }
  };

  // Delete Review
  const handleDeleteReview = async (rid) => {
    if (!window.confirm("Hapus ulasan ini?")) return;
    try {
      await api.delete(`/reviews/${rid}`, { headers: adminHeaders() });
      toast.success("Ulasan berhasil dihapus");
      loadAdminData();
    } catch (err) {
      toast.error("Gagal menghapus ulasan");
    }
  };

  // Message actions
  const handleUpdateMessageStatus = async (mid, status) => {
    try {
      await api.put(`/messages/${mid}/status`, { status }, { headers: adminHeaders() });
      toast.success(status === "replied" ? "Pesan ditandai selesai" : "Status pesan diperbarui");
      loadAdminData();
    } catch (err) {
      toast.error("Gagal memperbarui status pesan");
    }
  };

  const handleDeleteMessage = async (mid) => {
    if (!window.confirm("Hapus pesan ini dari dashboard?")) return;
    try {
      await api.delete(`/messages/${mid}`, { headers: adminHeaders() });
      toast.success("Pesan berhasil dihapus");
      loadAdminData();
    } catch (err) {
      toast.error("Gagal menghapus pesan");
    }
  };

  // Login view if not authenticated
  if (!isLoggedIn) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 bg-[#F8FAFC]">
        <div className="w-full max-w-md p-8 bg-white rounded-[32px] border border-slate-200 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-full bg-[#0B2A6F] text-[#D4FF00] flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-[#0B2A6F]">
              Portal Administrator
            </h1>
            <p className="text-xs text-slate-500">
              Masukkan kode akses admin untuk mengelola direktori dan tiket.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4" data-testid="admin-login-form">
            <div>
              <label className="text-xs font-semibold text-[#0B2A6F] block mb-1.5">
                Passcode Admin
              </label>
              <Input
                type="password"
                placeholder="Masukkan passcode admin"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                required
                className="h-11 rounded-full border-slate-200 bg-slate-50 text-xs"
                data-testid="admin-passcode-input"
              />
              {loginError && <p className="text-xs text-red-600 mt-1 font-medium">{loginError}</p>}
            </div>

            <Button
              type="submit"
              variant="navy"
              className="w-full h-11 rounded-full font-bold gap-2 text-sm shadow-md"
              data-testid="admin-login-submit"
            >
              Masuk Dashboard
            </Button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <Link
              to="/"
              className="text-xs font-semibold text-slate-500 hover:text-[#0B2A6F] inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Halaman Utama</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC]">
      {/* Dark Mobile Admin Header & Tabs */}
      <aside className="w-full bg-[#0B2A6F] text-white p-4 shrink-0 border-b border-black/10">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4FF00]">
              Pusat Kontrol
            </span>
            <h2 className="font-bold text-lg text-white">SwimHub Admin</h2>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to="/"
              className="text-white/80 hover:text-white hover:bg-white/10 gap-1.5 text-xs h-8 px-3 rounded-full inline-flex items-center transition-colors"
              title="Kembali ke Website Utama"
            >
              <Home className="w-3.5 h-3.5 text-[#D4FF00]" />
              <span className="hidden sm:inline">Lihat Website</span>
            </Link>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-white/80 hover:text-white hover:bg-white/10 gap-1.5 text-xs h-8 px-3 rounded-full"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-300" />
              <span>Keluar</span>
            </Button>
          </div>
        </div>

        <nav className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-semibold scrollbar-none">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all shrink-0 ${
              activeTab === "overview" ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-xs" : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Statistik</span>
          </button>

          <button
            onClick={() => setActiveTab("providers")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all shrink-0 ${
              activeTab === "providers" ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-xs" : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Pelatih ({providers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("pools")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all shrink-0 ${
              activeTab === "pools" ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-xs" : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <Waves className="w-3.5 h-3.5" />
            <span>Kolam ({pools.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("bookings")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all shrink-0 ${
              activeTab === "bookings" ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-xs" : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Tiket ({bookings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("members")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all shrink-0 ${
              activeTab === "members" ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-xs" : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Member ({enrichedMembers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("reviews")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all shrink-0 ${
              activeTab === "reviews" ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-xs" : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Ulasan ({reviews.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("messages")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all shrink-0 ${
              activeTab === "messages" ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-xs" : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Pesan ({messages.length})</span>
            {unreadMessagesCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold leading-none">
                {unreadMessagesCount}
              </span>
            )}
          </button>
        </nav>
      </aside>

      {/* Light Content Area */}
      <main className="flex-1 p-4 sm:p-6 space-y-6">
        {/* Tab 1: Overview */}
        {activeTab === "overview" && stats && (
          <div className="space-y-8 animate-in fade-in">
            <div>
              <h2 className="text-2xl font-bold text-[#0B2A6F]">
                Ringkasan Kinerja & Data
              </h2>
              <p className="text-xs text-slate-500">
                Statistik terkini direktori, tiket, member, dan transaksi SwimHub
              </p>
            </div>

            {/* High density metric cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Pendapatan Tiket</span>
                <div className="font-bold text-2xl text-[#FF5722] mt-1 tabular-nums">
                  {formatRupiah(stats.revenue)}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Dari seluruh booking aktif</span>
                </div>
              </div>

              <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Tiket Dipesan</span>
                <div className="font-bold text-2xl text-[#0B2A6F] mt-1 tabular-nums">
                  {stats.bookings}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {stats.confirmed} Aktif · {stats.checked_in} Checked-in
                </div>
              </div>

              <div
                onClick={() => setActiveTab("members")}
                className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-xs cursor-pointer hover:border-[#0B2A6F]/40 hover:shadow-sm transition-all"
                title="Buka Tab Kelola Member"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Member Terdaftar</span>
                  <UserCheck className="w-4 h-4 text-[#0B2A6F]" />
                </div>
                <div className="font-bold text-2xl text-[#0B2A6F] mt-1 tabular-nums">
                  {enrichedMembers.length}
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold mt-1">
                  {membersWithBookingsCount} Bertransaksi Aktif
                </div>
              </div>

              <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Penyedia Les Renang</span>
                <div className="font-bold text-2xl text-[#0B2A6F] mt-1 tabular-nums">
                  {stats.providers}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Sekolah, Club, Coach, Terapi</div>
              </div>

              <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Fasilitas Kolam</span>
                <div className="font-bold text-2xl text-[#0B2A6F] mt-1 tabular-nums">
                  {stats.pools}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Olimpiade, Rekreasi, Indoor</div>
              </div>
            </div>

            {/* Recent Bookings in Overview */}
            <div className="bg-white rounded-[28px] p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#0B2A6F]">
                  Pemesanan Tiket Terbaru
                </h3>
                <Button variant="outline" size="sm" onClick={() => setActiveTab("bookings")} className="text-xs rounded-full border-slate-200">
                  Lihat Semua
                </Button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-[#0B2A6F] font-bold uppercase tracking-wider rounded-xl">
                    <tr>
                      <th className="p-3 rounded-l-xl">Kode</th>
                      <th className="p-3">Kolam</th>
                      <th className="p-3">Pemesan</th>
                      <th className="p-3">Tgl Kunjungan</th>
                      <th className="p-3">Jumlah</th>
                      <th className="p-3">Total</th>
                      <th className="p-3 rounded-r-xl">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bookings.slice(0, 5).map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-[#0B2A6F]">{b.code || b.ticket_code}</td>
                        <td className="p-3 font-semibold text-slate-800">{b.pool_name}</td>
                        <td className="p-3">{b.customer_name}</td>
                        <td className="p-3">{b.date}</td>
                        <td className="p-3">{b.quantity} org</td>
                        <td className="p-3 font-bold text-[#FF6B00]">{formatRupiah(b.total_price)}</td>
                        <td className="p-3">
                          <Badge variant={b.status === "confirmed" ? "lime" : "secondary"}>
                            {b.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Providers */}
        {activeTab === "providers" && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#0B2A6F]">
                  Kelola Pelatih & Sekolah Renang
                </h2>
                <p className="text-xs text-slate-500">
                  Tambah baru, kelola spesialisasi, atau hapus profil penyedia
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCsvEntityType("providers");
                    setShowCsvModal(true);
                  }}
                  className="gap-1.5 font-bold border-blue-200 text-[#006BFF] hover:bg-blue-50"
                  data-testid="import-csv-providers-btn"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Impor / Ekspor CSV
                </Button>
                <Button
                  variant="coral"
                  size="sm"
                  onClick={() => setShowProviderModal(true)}
                  className="gap-1.5 font-bold"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Penyedia Baru
                </Button>
              </div>
            </div>

            {/* Filter Toolbar: Providers */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    type="text"
                    value={providerSearch}
                    onChange={(e) => setProviderSearch(e.target.value)}
                    placeholder="Cari nama pelatih, sekolah, spesialisasi..."
                    className="pl-9 pr-8 h-9 text-xs rounded-xl bg-slate-50/70 border-slate-200 focus:bg-white"
                  />
                  {providerSearch && (
                    <button
                      onClick={() => setProviderSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={providerTypeFilter}
                    onChange={(e) => setProviderTypeFilter(e.target.value)}
                    className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  >
                    <option value="all">Semua Kategori</option>
                    <option value="pelatih">Pelatih Privat</option>
                    <option value="sekolah">Sekolah Renang</option>
                    <option value="club">Club Renang</option>
                    <option value="terapi">Terapi Air</option>
                  </select>

                  <select
                    value={providerVerifiedFilter}
                    onChange={(e) => setProviderVerifiedFilter(e.target.value)}
                    className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  >
                    <option value="all">Semua Status</option>
                    <option value="verified">✓ Terverifikasi</option>
                    <option value="unverified">Belum Verifikasi</option>
                  </select>

                  {providerCities.length > 0 && (
                    <select
                      value={providerCityFilter}
                      onChange={(e) => setProviderCityFilter(e.target.value)}
                      className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                    >
                      <option value="all">Semua Kota</option>
                      {providerCities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                  Menampilkan <strong className="text-[#0B2A6F] font-bold">{filteredProviders.length}</strong> dari {providers.length}
                </span>

                {(providerSearch || providerTypeFilter !== "all" || providerVerifiedFilter !== "all" || providerCityFilter !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setProviderSearch("");
                      setProviderTypeFilter("all");
                      setProviderVerifiedFilter("all");
                      setProviderCityFilter("all");
                    }}
                    className="h-8 px-2 text-[11px] text-red-600 hover:bg-red-50 hover:text-red-700 gap-1 rounded-lg"
                    title="Reset Filter"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
              {filteredProviders.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#006BFF] flex items-center justify-center mx-auto mb-3">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm">Tidak ada penyedia yang sesuai</h3>
                  <p className="text-xs text-slate-500 mt-1">Coba sesuaikan kata kunci pencarian atau reset filter.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setProviderSearch("");
                      setProviderTypeFilter("all");
                      setProviderVerifiedFilter("all");
                      setProviderCityFilter("all");
                    }}
                    className="mt-4 text-xs font-semibold rounded-full gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Semua Filter
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Nama & Kategori</th>
                        <th className="p-4">Kota</th>
                        <th className="p-4">Tarif</th>
                        <th className="p-4">Kontak</th>
                        <th className="p-4">Rating</th>
                        <th className="p-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedProviders.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/80">
                          <td className="p-4">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm text-[#0A192F]">{p.name}</span>
                              <a
                                href={`/providers/${getProviderSlug(p)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#006BFF] hover:bg-blue-100 text-[10px] font-bold transition-colors"
                                title="Buka Halaman Detail Pelatih (Tab Baru)"
                              >
                                <span>Lihat</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                              {p.verified ? (
                                <VerifiedBadge
                                  size="pill"
                                  showText={true}
                                  text="Terverifikasi"
                                  trainerName={p.name}
                                />
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
                                  Belum Verifikasi
                                </span>
                              )}
                            </div>
                            <Badge variant="ocean" className="text-[10px] mt-1">{typeLabel(p.type)}</Badge>
                          </td>
                          <td className="p-4 text-slate-600">{p.city}</td>
                          <td className="p-4 font-bold text-[#FF5722]">
                            {formatRupiah(p.price_from)}/{p.price_unit}
                          </td>
                          <td className="p-4 text-slate-600">
                            <div>WA: {p.whatsapp}</div>
                            <div className="text-slate-400">Tel: {p.phone}</div>
                          </td>
                          <td className="p-4 font-bold text-amber-600">
                            {p.review_count > 0 && p.rating > 0 ? `★ ${p.rating} (${p.review_count})` : "- (0)"}
                          </td>
                          <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                            <a
                              href={`/providers/${getProviderSlug(p)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block align-middle"
                              title="Buka Halaman Detail Pelatih (Tab Baru)"
                            >
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2.5 rounded-lg border-slate-200 text-slate-700 hover:text-[#0B2A6F] hover:bg-slate-50 gap-1.5 text-xs font-semibold cursor-pointer"
                              >
                                <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" />
                                <span>Lihat Halaman</span>
                              </Button>
                            </a>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditProvider(p)}
                              className="h-8 px-2.5 rounded-lg border-blue-200 text-[#006BFF] hover:bg-blue-50 gap-1.5 text-xs font-semibold"
                              title="Edit Data Penyedia"
                              data-testid={`edit-provider-btn-${p.id}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteProvider(p.id)}
                              className="h-8 w-8 p-0 rounded-lg"
                              title="Hapus Penyedia"
                              data-testid={`delete-provider-btn-${p.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination for Providers */}
              {filteredProviders.length > 0 && (
                <div className="px-4 border-t border-slate-100 bg-slate-50/50">
                  <Pagination
                    currentPage={providerPage}
                    totalPages={Math.max(1, Math.ceil(filteredProviders.length / ADMIN_PAGE_SIZE))}
                    totalItems={filteredProviders.length}
                    pageSize={ADMIN_PAGE_SIZE}
                    onPageChange={setProviderPage}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Pools */}
        {activeTab === "pools" && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#0B2A6F]">
                  Kelola Fasilitas Kolam Renang
                </h2>
                <p className="text-xs text-slate-500">
                  Atur tarif tiket masuk, kedalaman, jadwal, dan galeri kolam
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCsvEntityType("pools");
                    setShowCsvModal(true);
                  }}
                  className="gap-1.5 font-bold border-blue-200 text-[#006BFF] hover:bg-blue-50"
                  data-testid="import-csv-pools-btn"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Impor / Ekspor CSV
                </Button>
                <Button
                  variant="coral"
                  size="sm"
                  onClick={() => setShowPoolModal(true)}
                  className="gap-1.5 font-bold"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Kolam Baru
                </Button>
              </div>
            </div>

            {/* Filter Toolbar: Pools */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    type="text"
                    value={poolSearch}
                    onChange={(e) => setPoolSearch(e.target.value)}
                    placeholder="Cari nama kolam renang, alamat, fasilitas..."
                    className="pl-9 pr-8 h-9 text-xs rounded-xl bg-slate-50/70 border-slate-200 focus:bg-white"
                  />
                  {poolSearch && (
                    <button
                      onClick={() => setPoolSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {poolCities.length > 0 && (
                  <select
                    value={poolCityFilter}
                    onChange={(e) => setPoolCityFilter(e.target.value)}
                    className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  >
                    <option value="all">Semua Kota</option>
                    {poolCities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={poolBookingFilter}
                  onChange={(e) => setPoolBookingFilter(e.target.value)}
                  className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  data-testid="pool-booking-status-filter"
                >
                  <option value="all">Semua Status Tiket</option>
                  <option value="active">Tiket Aktif</option>
                  <option value="disabled">Tiket Disabled</option>
                </select>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                  Menampilkan <strong className="text-[#0B2A6F] font-bold">{filteredPools.length}</strong> dari {pools.length}
                </span>

                {(poolSearch || poolCityFilter !== "all" || poolBookingFilter !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setPoolSearch("");
                      setPoolCityFilter("all");
                      setPoolBookingFilter("all");
                    }}
                    className="h-8 px-2 text-[11px] text-red-600 hover:bg-red-50 hover:text-red-700 gap-1 rounded-lg"
                    title="Reset Filter"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
              {filteredPools.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#006BFF] flex items-center justify-center mx-auto mb-3">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm">Tidak ada kolam yang sesuai</h3>
                  <p className="text-xs text-slate-500 mt-1">Coba sesuaikan kata kunci pencarian atau reset filter.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPoolSearch("");
                      setPoolCityFilter("all");
                    }}
                    className="mt-4 text-xs font-semibold rounded-full gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Filter
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Nama Kolam</th>
                        <th className="p-4">Kota & Alamat</th>
                        <th className="p-4">Spesifikasi</th>
                        <th className="p-4">Tiket Masuk</th>
                        <th className="p-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedPools.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/80">
                          <td className="p-4">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-sm text-[#0A192F]">{p.name}</span>
                              <a
                                href={`/pools/${getPoolSlug(p)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#006BFF] hover:bg-blue-100 text-[10px] font-bold transition-colors"
                                title="Buka Halaman Detail Kolam (Tab Baru)"
                              >
                                <span>Lihat</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                              {p.booking_disabled ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold border border-amber-200" title="Form tiket dimatikan untuk publik">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                  <span>Tiket Disabled</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  <span>Tiket Aktif</span>
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400">{p.open_hours}</div>
                          </td>
                          <td className="p-4 text-slate-600 max-w-xs truncate">{p.address}</td>
                          <td className="p-4 text-slate-600">
                            <div>Pjg: {p.length}</div>
                            <div>Dlm: {p.depth}</div>
                          </td>
                          <td className="p-4">
                            {p.booking_disabled ? (
                              <div className="space-y-1">
                                <span className="inline-block text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                  Pemesanan Online Nonaktif
                                </span>
                                <div className="text-[10px] text-slate-400">
                                  Mode Hotel / Tiket di Loket
                                </div>
                              </div>
                            ) : (
                              (p.ticket_types || []).map((tt, i) => {
                                const pw = tt.price_weekday ?? tt.price ?? 0;
                                const pe = tt.price_weekend ?? tt.price ?? pw;
                                const hasDiff = pe !== pw;

                                return (
                                  <div key={i} className="text-[11px] py-0.5">
                                    <span className="font-semibold text-slate-700">{tt.name}:</span>{" "}
                                    <span className="text-[#0B2A6F] font-bold">Wkd: {formatRupiah(pw)}</span>
                                    {hasDiff ? (
                                      <span className="text-[#FF5722] font-bold ml-1.5">
                                        Wke: {formatRupiah(pe)}
                                      </span>
                                    ) : (
                                      <span className="text-slate-400 text-[10px] ml-1">(Flat)</span>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </td>
                          <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                            <a
                              href={`/pools/${getPoolSlug(p)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block align-middle"
                              title="Buka Halaman Detail Kolam (Tab Baru)"
                            >
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2.5 rounded-lg border-slate-200 text-slate-700 hover:text-[#0B2A6F] hover:bg-slate-50 gap-1.5 text-xs font-semibold cursor-pointer"
                              >
                                <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" />
                                <span>Lihat Halaman</span>
                              </Button>
                            </a>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditPool(p)}
                              className="h-8 px-2.5 rounded-lg border-blue-200 text-[#006BFF] hover:bg-blue-50 gap-1.5 text-xs font-semibold"
                              title="Edit Fasilitas Kolam"
                              data-testid={`edit-pool-btn-${p.id}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeletePool(p.id)}
                              className="h-8 w-8 p-0 rounded-lg"
                              title="Hapus Kolam"
                              data-testid={`delete-pool-btn-${p.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination for Pools */}
              {filteredPools.length > 0 && (
                <div className="px-4 border-t border-slate-100 bg-slate-50/50">
                  <Pagination
                    currentPage={poolPage}
                    totalPages={Math.max(1, Math.ceil(filteredPools.length / ADMIN_PAGE_SIZE))}
                    totalItems={filteredPools.length}
                    pageSize={ADMIN_PAGE_SIZE}
                    onPageChange={setPoolPage}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Bookings */}
        {activeTab === "bookings" && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#0B2A6F]">
                  Daftar Pemesanan E-Tiket
                </h2>
                <p className="text-xs text-slate-500">
                  Verifikasi kode dan ubah status kedatangan pengunjung di kolam
                </p>
              </div>
            </div>

            {/* Filter Toolbar: Bookings */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Cari kode tiket, nama pemesan, no HP, kolam..."
                    className="pl-9 pr-8 h-9 text-xs rounded-xl bg-slate-50/70 border-slate-200 focus:bg-white font-mono placeholder:font-sans"
                  />
                  {bookingSearch && (
                    <button
                      onClick={() => setBookingSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={bookingStatusFilter}
                    onChange={(e) => setBookingStatusFilter(e.target.value)}
                    className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  >
                    <option value="all">Semua Status</option>
                    <option value="confirmed">Aktif (Menunggu Check-In)</option>
                    <option value="checked_in">Sudah Check-In</option>
                    <option value="cancelled">Dibatalkan</option>
                  </select>

                  <select
                    value={bookingDateFilter}
                    onChange={(e) => setBookingDateFilter(e.target.value)}
                    className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  >
                    <option value="all">Semua Tanggal</option>
                    <option value="today">Kunjungan Hari Ini</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                  Menampilkan <strong className="text-[#0B2A6F] font-bold">{filteredBookings.length}</strong> dari {bookings.length}
                </span>

                {(bookingSearch || bookingStatusFilter !== "all" || bookingDateFilter !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setBookingSearch("");
                      setBookingStatusFilter("all");
                      setBookingDateFilter("all");
                    }}
                    className="h-8 px-2 text-[11px] text-red-600 hover:bg-red-50 hover:text-red-700 gap-1 rounded-lg"
                    title="Reset Filter"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
              {filteredBookings.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#006BFF] flex items-center justify-center mx-auto mb-3">
                    <Ticket className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm">Tidak ada tiket yang sesuai</h3>
                  <p className="text-xs text-slate-500 mt-1">Coba sesuaikan kode tiket atau filter pencarian.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setBookingSearch("");
                      setBookingStatusFilter("all");
                      setBookingDateFilter("all");
                    }}
                    className="mt-4 text-xs font-semibold rounded-full gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Filter
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Kode Tiket</th>
                        <th className="p-4">Kolam & Sesi</th>
                        <th className="p-4">Pemesan</th>
                        <th className="p-4">Tanggal Kunjungan</th>
                        <th className="p-4">Biaya</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Tindakan Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/80">
                          <td className="p-4 font-mono font-bold text-sm text-[#006BFF]">
                            <div className="flex items-center gap-1.5">
                              <span>{b.code || b.ticket_code}</span>
                              <a
                                href={`/check-ticket?code=${b.code || b.ticket_code}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 rounded-md text-slate-400 hover:text-[#006BFF] hover:bg-blue-50 transition-colors"
                                title="Buka Halaman E-Tiket Resmi (Tab Baru)"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-800">{b.pool_name}</span>
                              <a
                                href={`/pools/${getPoolSlug({ id: b.pool_id, name: b.pool_name })}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0284C7] bg-sky-50 px-2 py-0.5 rounded-full hover:bg-sky-100 transition-colors"
                                title="Buka Halaman Kolam (Tab Baru)"
                              >
                                <span>Kolam</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            </div>
                            <div className="text-[11px] text-slate-400">{b.time_slot}</div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {b.items && b.items.length > 0 ? (
                                b.items.map((it, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0B2A6F] border border-blue-200"
                                  >
                                    {it.quantity}x {it.ticket_type || it.name}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[11px] font-semibold text-[#0B2A6F]">
                                  {b.ticket_type} ({b.quantity} org)
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-semibold text-slate-800">{b.customer_name}</div>
                            <div className="text-[11px] text-slate-500">{b.customer_phone}</div>
                          </td>
                          <td className="p-4 font-medium">
                            <div>{b.date}</div>
                            {b.day_type ? (
                              <span className={`inline-block text-[10px] font-bold px-1.5 py-0.2 rounded-full mt-0.5 ${
                                b.day_type === "weekend" ? "bg-amber-100 text-amber-800" : "bg-blue-50 text-blue-700"
                              }`}>
                                {b.day_type === "weekend" ? "Weekend" : "Weekday"}
                              </span>
                            ) : null}
                          </td>
                          <td className="p-4 font-bold text-[#FF5722]">{formatRupiah(b.total_price)}</td>
                          <td className="p-4">
                            <Badge variant={b.status === "confirmed" ? "success" : b.status === "checked_in" ? "secondary" : "destructive"}>
                              {b.status === "confirmed" ? "Aktif" : b.status === "checked_in" ? "Checked-in" : "Batal"}
                            </Badge>
                          </td>
                          <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                            <a
                              href={`/check-ticket?code=${b.code || b.ticket_code}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block align-middle"
                              title="Buka Halaman E-Tiket Resmi (Tab Baru)"
                            >
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-[11px] h-8 px-2.5 rounded-lg border-blue-200 text-[#0B2A6F] hover:bg-blue-50 font-bold gap-1 cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3 text-[#0284C7]" />
                                <span>E-Tiket</span>
                              </Button>
                            </a>
                            <a
                              href={`/pools/${getPoolSlug({ id: b.pool_id, name: b.pool_name })}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block align-middle"
                              title="Buka Halaman Detail Kolam (Tab Baru)"
                            >
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-[11px] h-8 px-2.5 rounded-lg border-slate-200 text-slate-700 hover:text-[#0B2A6F] hover:bg-slate-50 font-semibold gap-1 cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3 text-[#0284C7]" />
                                <span>Detail Kolam</span>
                              </Button>
                            </a>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedBookingDetail(b)}
                              className="text-[11px] h-8 px-2.5 rounded-lg border-slate-200 hover:bg-slate-100 font-bold"
                            >
                              Detail
                            </Button>
                            {b.status === "confirmed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUpdateBookingStatus(b.id, "checked_in")}
                                className="text-[11px] h-8 px-2.5 rounded-lg border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 font-bold"
                              >
                                Check-In
                              </Button>
                            )}
                            {b.status !== "cancelled" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleUpdateBookingStatus(b.id, "cancelled")}
                                className="text-[11px] h-8 px-2 rounded-lg text-red-600 hover:bg-red-50 font-semibold"
                              >
                                Batalkan
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination for Bookings */}
              {filteredBookings.length > 0 && (
                <div className="px-4 border-t border-slate-100 bg-slate-50/50">
                  <Pagination
                    currentPage={bookingPage}
                    totalPages={Math.max(1, Math.ceil(filteredBookings.length / ADMIN_PAGE_SIZE))}
                    totalItems={filteredBookings.length}
                    pageSize={ADMIN_PAGE_SIZE}
                    onPageChange={setBookingPage}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: Reviews */}
        {activeTab === "reviews" && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#0B2A6F]">
                  Moderasi Ulasan Pengguna
                </h2>
                <p className="text-xs text-slate-500">
                  Tinjau atau hapus ulasan publik yang tidak pantas
                </p>
              </div>
            </div>

            {/* Filter Toolbar: Reviews */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    type="text"
                    value={reviewSearch}
                    onChange={(e) => setReviewSearch(e.target.value)}
                    placeholder="Cari target fasilitas, pengulas, atau komentar..."
                    className="pl-9 pr-8 h-9 text-xs rounded-xl bg-slate-50/70 border-slate-200 focus:bg-white"
                  />
                  {reviewSearch && (
                    <button
                      onClick={() => setReviewSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={reviewTypeFilter}
                    onChange={(e) => setReviewTypeFilter(e.target.value)}
                    className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  >
                    <option value="all">Semua Tipe Target</option>
                    <option value="provider">Pelatih / Penyedia</option>
                    <option value="pool">Kolam Renang</option>
                  </select>

                  <select
                    value={reviewRatingFilter}
                    onChange={(e) => setReviewRatingFilter(e.target.value)}
                    className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  >
                    <option value="all">Semua Rating Bintang</option>
                    <option value="5">★ 5 Bintang</option>
                    <option value="4">★ 4 Bintang</option>
                    <option value="3">★ 3 Bintang</option>
                    <option value="2">★ 2 Bintang</option>
                    <option value="1">★ 1 Bintang</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                  Menampilkan <strong className="text-[#0B2A6F] font-bold">{filteredReviews.length}</strong> dari {reviews.length}
                </span>

                {(reviewSearch || reviewTypeFilter !== "all" || reviewRatingFilter !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setReviewSearch("");
                      setReviewTypeFilter("all");
                      setReviewRatingFilter("all");
                    }}
                    className="h-8 px-2 text-[11px] text-red-600 hover:bg-red-50 hover:text-red-700 gap-1 rounded-lg"
                    title="Reset Filter"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
              {filteredReviews.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-3">
                    <Star className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm">Tidak ada ulasan yang sesuai</h3>
                  <p className="text-xs text-slate-500 mt-1">Coba sesuaikan kata kunci pencarian atau filter rating.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setReviewSearch("");
                      setReviewTypeFilter("all");
                      setReviewRatingFilter("all");
                    }}
                    className="mt-4 text-xs font-semibold rounded-full gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Filter
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Target Fasilitas/Pelatih</th>
                        <th className="p-4">Pengulas</th>
                        <th className="p-4">Rating</th>
                        <th className="p-4">Komentar</th>
                        <th className="p-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedReviews.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50/80">
                          <td className="p-4">
                            <div className="font-bold text-slate-800">{r.target_name}</div>
                            <Badge variant="outline" className="text-[10px] mt-0.5">
                              {r.target_type === "provider" ? "Penyedia" : "Kolam"}
                            </Badge>
                          </td>
                          <td className="p-4 font-semibold text-slate-700">{r.name}</td>
                          <td className="p-4 font-bold text-amber-500">★ {r.rating}</td>
                          <td className="p-4 max-w-sm text-slate-600 italic">"{r.comment}"</td>
                          <td className="p-4 text-right">
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteReview(r.id)}
                              className="h-8 w-8 p-0 rounded-lg"
                              title="Hapus Ulasan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination for Reviews */}
              {filteredReviews.length > 0 && (
                <div className="px-4 border-t border-slate-100 bg-slate-50/50">
                  <Pagination
                    currentPage={reviewPage}
                    totalPages={Math.max(1, Math.ceil(filteredReviews.length / ADMIN_PAGE_SIZE))}
                    totalItems={filteredReviews.length}
                    pageSize={ADMIN_PAGE_SIZE}
                    onPageChange={setReviewPage}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 6: Messages */}
        {activeTab === "messages" && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#0B2A6F]">
                  Pesan Masuk & Pengajuan Kemitraan
                </h2>
                <p className="text-xs text-slate-500">
                  Daftar pesan dari formulir kontak, kendala tiket, dan pendaftaran kolam/pelatih baru
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-[#0B2A6F]">
                  Total: <strong>{messages.length}</strong>
                </div>
                {unreadMessagesCount > 0 && (
                  <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    Belum Dibaca: <strong>{unreadMessagesCount}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Filter Toolbar: Messages */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    type="text"
                    value={messageSearch}
                    onChange={(e) => setMessageSearch(e.target.value)}
                    placeholder="Cari pengirim, WhatsApp, email, atau isi pesan..."
                    className="pl-9 pr-8 h-9 text-xs rounded-xl bg-slate-50/70 border-slate-200 focus:bg-white"
                  />
                  {messageSearch && (
                    <button
                      onClick={() => setMessageSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={messageCategoryFilter}
                    onChange={(e) => setMessageCategoryFilter(e.target.value)}
                    className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  >
                    <option value="all">Semua Kategori</option>
                    <option value="report_error">Laporan Kesalahan Data</option>
                    <option value="general">Pertanyaan Umum</option>
                    <option value="ticket_help">Bantuan E-Tiket</option>
                    <option value="partner_pool">Daftarkan Kolam Renang</option>
                    <option value="partner_coach">Daftarkan Pelatih / Sekolah</option>
                  </select>

                  <select
                    value={messageStatusFilter}
                    onChange={(e) => setMessageStatusFilter(e.target.value)}
                    className="h-9 px-3 text-xs font-semibold rounded-xl bg-slate-50/70 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                  >
                    <option value="all">Semua Status</option>
                    <option value="unread">Belum Selesai</option>
                    <option value="replied">Selesai Dibalas</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                  Menampilkan <strong className="text-[#0B2A6F] font-bold">{filteredMessages.length}</strong> dari {messages.length}
                </span>

                {(messageSearch || messageCategoryFilter !== "all" || messageStatusFilter !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setMessageSearch("");
                      setMessageCategoryFilter("all");
                      setMessageStatusFilter("all");
                    }}
                    className="h-8 px-2 text-[11px] text-red-600 hover:bg-red-50 hover:text-red-700 gap-1 rounded-lg"
                    title="Reset Filter"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>

            {/* Messages List */}
            {filteredMessages.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0B2A6F] flex items-center justify-center mx-auto mb-3">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800 text-sm">Belum ada pesan yang sesuai</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Pesan yang dikirim pengunjung melalui formulir halaman Tentang & Kontak akan muncul di sini.
                </p>
                {(messageSearch || messageCategoryFilter !== "all" || messageStatusFilter !== "all") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setMessageSearch("");
                      setMessageCategoryFilter("all");
                      setMessageStatusFilter("all");
                    }}
                    className="mt-4 text-xs font-semibold rounded-full gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Filter
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {paginatedMessages.map((m) => {
                  const isUnread = m.status === "unread";
                  const categoryName = {
                    general: "Pertanyaan Umum",
                    ticket_help: "Bantuan E-Tiket",
                    partner_pool: "Kemitraan Kolam Renang",
                    partner_coach: "Kemitraan Pelatih / Sekolah",
                    report_error: "Laporan Kesalahan Data",
                  }[m.category] || "Pesan Umum";

                  const cleanPhone = (m.phone || "").replace(/[^0-9]/g, "");
                  const waNumber = cleanPhone.startsWith("0") ? `62${cleanPhone.slice(1)}` : cleanPhone;
                  const waReplyText = encodeURIComponent(
                    `Halo ${m.name || "Bapak/Ibu"}, terima kasih telah menghubungi SwimHub terkait ${categoryName}.\n\nKami siap membantu pertanyaan/pengajuan Anda:`
                  );

                  return (
                    <div
                      key={m.id}
                      className={`p-5 rounded-2xl bg-white border transition-all shadow-xs ${
                        isUnread ? "border-blue-300 ring-1 ring-blue-100" : "border-slate-200"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                            isUnread ? "bg-[#0B2A6F] text-white" : "bg-slate-100 text-slate-600"
                          }`}>
                            {(m.name || "U")[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">{m.name}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                m.category === "report_error"
                                  ? "bg-rose-100 text-rose-800 border border-rose-200"
                                  : m.category === "partner_pool"
                                  ? "bg-blue-100 text-[#0B2A6F]"
                                  : m.category === "partner_coach"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : m.category === "ticket_help"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-slate-100 text-slate-700"
                              }`}>
                                {categoryName}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {m.created_at ? new Date(m.created_at).toLocaleString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }) : "-"}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Badge variant={isUnread ? "destructive" : "secondary"} className="text-[10px]">
                            {isUnread ? "Belum Selesai" : "Selesai"}
                          </Badge>
                        </div>
                      </div>

                      {/* Target Info banner for report_error */}
                      {(m.target_name || m.target_id || m.error_type) && (
                        <div className="mt-3 p-2.5 rounded-xl bg-rose-50/70 border border-rose-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-rose-900">
                              Target: {m.target_name || m.target_id}
                            </span>
                            {m.error_type && (
                              <span className="px-2 py-0.5 rounded-md bg-white border border-rose-200 text-rose-700 text-[10px] font-bold">
                                {m.error_type}
                              </span>
                            )}
                          </div>
                          {m.target_id && (
                            <a
                              href={`/${m.target_type === "pool" ? "pools" : "providers"}/${m.target_id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-rose-700 hover:text-rose-900 underline font-semibold inline-flex items-center gap-1"
                            >
                              <span>Buka Halaman</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      )}

                      {/* Contacts info */}
                      <div className="py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        {m.phone && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-400 font-medium">WhatsApp:</span>
                            <strong className="text-slate-800">{m.phone}</strong>
                          </div>
                        )}
                        {m.email && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-400 font-medium">Email:</span>
                            <strong className="text-slate-800">{m.email}</strong>
                          </div>
                        )}
                      </div>

                      {/* Message Body */}
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {m.message}
                      </div>

                      {/* Actions toolbar */}
                      <div className="pt-3.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {waNumber && (
                            <a
                              href={`https://wa.me/${waNumber}?text=${waReplyText}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold gap-1.5 inline-flex items-center shadow-2xs transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Balas WhatsApp</span>
                            </a>
                          )}

                          {m.email && (
                            <a
                              href={`mailto:${m.email}?subject=${encodeURIComponent(`Balasan SwimHub: ${categoryName}`)}`}
                              className="h-8 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold gap-1.5 inline-flex items-center transition-colors"
                            >
                              <Mail className="w-3.5 h-3.5 text-slate-500" />
                              <span>Balas Email</span>
                            </a>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUpdateMessageStatus(m.id, isUnread ? "replied" : "unread")}
                            className="h-8 text-xs text-slate-600 hover:text-slate-900"
                          >
                            {isUnread ? "Tandai Selesai" : "Tandai Belum Selesai"}
                          </Button>

                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteMessage(m.id)}
                            className="h-8 w-8 p-0 rounded-lg"
                            title="Hapus Pesan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination for Messages */}
            {filteredMessages.length > 0 && (
              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <Pagination
                  currentPage={messagePage}
                  totalPages={Math.max(1, Math.ceil(filteredMessages.length / ADMIN_PAGE_SIZE))}
                  totalItems={filteredMessages.length}
                  pageSize={ADMIN_PAGE_SIZE}
                  onPageChange={setMessagePage}
                />
              </div>
            )}
          </div>
        )}

        {/* Tab: Members (Kelola Member & Pengguna) */}
        {activeTab === "members" && (
          <div className="space-y-6 animate-in fade-in" data-testid="admin-members-tab">
            {/* Header & Subtitle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-[#0B2A6F]">
                    Kelola Member & Pengguna
                  </h2>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0B2A6F]">
                    {enrichedMembers.length} Member
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Daftar akun member terdaftar di database Firebase dan perenang yang pernah memesan tiket di SwimHub
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadAdminData}
                  disabled={loading}
                  className="rounded-full text-xs font-bold gap-1.5 border-slate-200 hover:bg-slate-50"
                  title="Perbarui data member dari Firebase"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#0B2A6F]" : ""}`} />
                  <span>Segarkan Data</span>
                </Button>
              </div>
            </div>

            {/* Metric Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Total Member</span>
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#0B2A6F] flex items-center justify-center">
                    <UserCheck className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-[#0B2A6F] tabular-nums">
                  {enrichedMembers.length}
                </div>
                <p className="text-[11px] text-slate-400">
                  Akun Google & pengguna aktif
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Member Bertransaksi</span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-emerald-700 tabular-nums">
                  {membersWithBookingsCount}
                </div>
                <p className="text-[11px] text-slate-400">
                  Pernah memesan tiket kolam
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Tiket Dipesan Member</span>
                  <div className="w-7 h-7 rounded-lg bg-sky-50 text-[#0284C7] flex items-center justify-center">
                    <Ticket className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-[#0B2A6F] tabular-nums">
                  {totalMemberTickets}
                </div>
                <p className="text-[11px] text-slate-400">
                  Akumulasi seluruh pengunjung
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Total Perputaran</span>
                  <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-[#FF5722] tabular-nums">
                  {formatRupiah(totalMemberSpent)}
                </div>
                <p className="text-[11px] text-slate-400">
                  Nilai total transaksi e-tiket
                </p>
              </div>
            </div>

            {/* Search and Filters Toolbar */}
            <div className="p-3.5 sm:p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    placeholder="Cari nama member, email, atau nomor WhatsApp..."
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    className="pl-9 h-10 text-xs rounded-xl bg-slate-50 border-slate-200 focus:bg-white"
                  />
                  {memberSearch && (
                    <button
                      type="button"
                      onClick={() => setMemberSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={memberFilter}
                    onChange={(e) => setMemberFilter(e.target.value)}
                    className="h-10 px-3 text-xs font-semibold rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none"
                  >
                    <option value="all">Semua Member ({enrichedMembers.length})</option>
                    <option value="has_active">Tiket Aktif ({enrichedMembers.filter((m) => m.activeTickets > 0).length})</option>
                    <option value="has_booking">Pernah Pesan ({membersWithBookingsCount})</option>
                    <option value="no_booking">Belum Pesan ({enrichedMembers.filter((m) => m.bookings.length === 0).length})</option>
                  </select>

                  <select
                    value={memberSort}
                    onChange={(e) => setMemberSort(e.target.value)}
                    className="h-10 px-3 text-xs font-semibold rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none"
                  >
                    <option value="recent">Terbaru Aktif</option>
                    <option value="most_bookings">Paling Banyak Tiket</option>
                    <option value="highest_spent">Nilai Belanja Terbesar</option>
                    <option value="name">Nama (A-Z)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 text-[11px] text-slate-500">
                <span>
                  Menampilkan <strong className="text-[#0B2A6F] font-bold">{filteredMembers.length}</strong> member
                </span>
                {(memberSearch || memberFilter !== "all" || memberSort !== "recent") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setMemberSearch("");
                      setMemberFilter("all");
                      setMemberSort("recent");
                    }}
                    className="h-7 px-2 text-[11px] text-red-600 hover:bg-red-50"
                  >
                    <RotateCcw className="w-3 h-3 mr-1" />
                    Reset
                  </Button>
                )}
              </div>
            </div>

            {/* Member Table */}
            {filteredMembers.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center shadow-sm space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0B2A6F] flex items-center justify-center mx-auto shadow-2xs">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-900 text-base">
                    Tidak ada member yang sesuai
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Coba sesuaikan kata kunci pencarian atau ubah filter untuk menemukan member yang Anda cari.
                  </p>
                </div>
                {(memberSearch || memberFilter !== "all") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setMemberSearch("");
                      setMemberFilter("all");
                    }}
                    className="rounded-full text-xs font-bold gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Filter</span>
                  </Button>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs" data-testid="members-table-container">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left" data-testid="members-table">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                      <tr>
                        <th className="p-4 pl-6">Member & Akun</th>
                        <th className="p-4">Statistik Tiket</th>
                        <th className="p-4">Total Belanja</th>
                        <th className="p-4">Aktivitas Terakhir</th>
                        <th className="p-4 pr-6 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedMembers.map((member) => {
                        const cleanPhone = (member.phoneNumber || "").replace(/[^0-9]/g, "");
                        const waNumber = cleanPhone.startsWith("0") ? `62${cleanPhone.slice(1)}` : cleanPhone;
                        const waGreeting = encodeURIComponent(
                          `Halo ${member.displayName || "Kak"}, kami dari SwimHub. Terima kasih telah menjadi member resmi kami! Ada yang bisa kami bantu seputar tiket atau jadwal renang Anda?`
                        );
                        const totalTickets = member.bookings.reduce((s, b) => s + (b.quantity || 1), 0);

                        return (
                          <tr
                            key={member.id}
                            className="hover:bg-blue-50/30 transition-colors group"
                            data-testid={`member-row-${member.id}`}
                          >
                            {/* 1. Member Profile & Combined Contact */}
                            <td className="p-4 pl-6">
                              <div className="flex items-start gap-3">
                                {member.photoURL ? (
                                  <img
                                    src={member.photoURL}
                                    alt={member.displayName}
                                    className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-2xs shrink-0 mt-0.5"
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B2A6F] to-[#0284C7] text-[#D4FF00] font-black text-sm flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                                    {(member.displayName || "M")[0].toUpperCase()}
                                  </div>
                                )}

                                <div className="min-w-0 space-y-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-extrabold text-sm text-slate-900 group-hover:text-[#0B2A6F] transition-colors truncate max-w-[220px]">
                                      {member.displayName || "Member SwimHub"}
                                    </span>
                                    {member.isRegisteredAccount && (
                                      <span className="px-1.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[#0B2A6F] text-[9px] font-bold shrink-0">
                                        Google
                                      </span>
                                    )}
                                  </div>

                                  {/* Gabungan Email & Nomor Telepon */}
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
                                    {member.email && (
                                      <span className="inline-flex items-center gap-1 truncate max-w-[220px]" title={member.email}>
                                        <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                        <span className="truncate">{member.email}</span>
                                      </span>
                                    )}
                                    {member.phoneNumber && (
                                      <span className="inline-flex items-center gap-1 font-medium">
                                        <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                                        <span>{member.phoneNumber}</span>
                                      </span>
                                    )}
                                    {!member.email && !member.phoneNumber && (
                                      <span className="text-slate-400 italic">Kontak belum ada</span>
                                    )}
                                  </div>

                                  <div className="text-[10px] text-slate-400 font-mono">
                                    ID: {member.id.slice(0, 14)}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* 3. Ticket Stats */}
                            <td className="p-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-800">
                                    {member.bookings.length} Pesanan
                                  </span>
                                  <span className="text-slate-300">•</span>
                                  <span className="font-semibold text-slate-600">
                                    {totalTickets} Tiket
                                  </span>
                                </div>
                                {member.activeTickets > 0 ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    <span>{member.activeTickets} Tiket Aktif</span>
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-slate-400">
                                    {member.bookings.length === 0 ? "Belum ada pesanan" : "Tidak ada tiket aktif"}
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* 4. Total Spent */}
                            <td className="p-4">
                              <div className="font-black text-sm text-[#FF5722] tabular-nums">
                                {formatRupiah(member.totalSpent)}
                              </div>
                              <span className="text-[10px] text-slate-400">
                                dari {member.bookings.length} transaksi
                              </span>
                            </td>

                            {/* 5. Last Activity */}
                            <td className="p-4 text-slate-600">
                              <div className="font-semibold text-slate-800">
                                {member.last_active
                                  ? new Date(member.last_active).toLocaleDateString("id-ID", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })
                                  : "-"}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {member.last_active
                                  ? new Date(member.last_active).toLocaleTimeString("id-ID", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : ""}
                              </div>
                            </td>

                            {/* 6. Actions */}
                            <td className="p-4 pr-6 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                {member.bookings.length > 0 && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedMemberForTickets(member);
                                      setShowMemberTicketsModal(true);
                                    }}
                                    className="h-8 px-2.5 rounded-lg border-blue-200 text-[#0B2A6F] hover:bg-blue-50 font-bold text-xs gap-1"
                                    title="Lihat riwayat tiket member ini"
                                    data-testid={`view-tickets-btn-${member.id}`}
                                  >
                                    <Ticket className="w-3.5 h-3.5 text-[#0284C7]" />
                                    <span>Tiket ({member.bookings.length})</span>
                                  </Button>
                                )}

                                {waNumber && (
                                  <a
                                    href={`https://wa.me/${waNumber}?text=${waGreeting}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-8 w-8 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 inline-flex items-center justify-center transition-colors"
                                    title={`Kirim pesan WhatsApp ke ${member.displayName}`}
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                )}

                                {member.email && (
                                  <a
                                    href={`mailto:${member.email}?subject=${encodeURIComponent("Informasi SwimHub")}`}
                                    className="h-8 w-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center transition-colors"
                                    title={`Kirim email ke ${member.email}`}
                                  >
                                    <Mail className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination for Members */}
                {filteredMembers.length > 0 && (
                  <div className="px-6 border-t border-slate-100 bg-slate-50/50">
                    <Pagination
                      currentPage={memberPage}
                      totalPages={Math.max(1, Math.ceil(filteredMembers.length / ADMIN_PAGE_SIZE))}
                      totalItems={filteredMembers.length}
                      pageSize={ADMIN_PAGE_SIZE}
                      onPageChange={setMemberPage}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add Provider Modal */}
      <Dialog open={showProviderModal} onOpenChange={setShowProviderModal}>
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader className="shrink-0 pb-2 border-b border-slate-100">
            <DialogTitle>Tambah Penyedia Les Renang</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveProvider} className="flex-1 flex flex-col min-h-0 pt-2">
            <div className="flex-1 overflow-y-auto pr-1 space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Nama Tempat/Pelatih *</label>
                <Input
                  value={providerForm.name}
                  onChange={(e) => setProviderForm({ ...providerForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Tipe *</label>
                  <select
                    value={providerForm.type}
                    onChange={(e) => setProviderForm({ ...providerForm, type: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                  >
                    {PROVIDER_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Kota *</label>
                  <Input
                    value={providerForm.city}
                    onChange={(e) => setProviderForm({ ...providerForm, city: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Alamat Lengkap</label>
                <Input
                  value={providerForm.address}
                  onChange={(e) => setProviderForm({ ...providerForm, address: e.target.value })}
                  placeholder="Jl. ..."
                />
              </div>

              {/* Koordinat GPS & Link Google Maps */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#006BFF]" />
                    <span>Lokasi & Navigasi Google Maps</span>
                  </label>
                  <span className="text-[10px] text-slate-500 font-medium">
                    Titik pin & petunjuk arah
                  </span>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Link Google Maps (Share Link / URL Langsung)
                  </label>
                  <Input
                    type="url"
                    placeholder="Contoh: https://maps.app.goo.gl/pFSnBUhAnFw2Sncq9"
                    value={providerForm.maps_url || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      const coords = extractCoordinatesFromMapsUrl(val);
                      if (coords) {
                        setProviderForm({ ...providerForm, maps_url: val, lat: coords.lat, lng: coords.lng });
                      } else {
                        setProviderForm({ ...providerForm, maps_url: val });
                      }
                    }}
                    className="bg-white text-xs"
                    data-testid="add-provider-maps-url"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    💡 <em>Bisa langsung pakai link Google Maps</em> (contoh: <code>https://maps.app.goo.gl/...</code>). Tombol <strong>Petunjuk Arah</strong> di aplikasi akan langsung membuka link ini!
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-200/70">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Latitude (Garis Lintang)
                    </label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="Contoh: -6.2185"
                      value={providerForm.lat ?? ""}
                      onChange={(e) => setProviderForm({ ...providerForm, lat: e.target.value })}
                      className="bg-white font-mono text-xs"
                      data-testid="add-provider-lat"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Longitude (Garis Bujur)
                    </label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="Contoh: 106.8025"
                      value={providerForm.lng ?? ""}
                      onChange={(e) => setProviderForm({ ...providerForm, lng: e.target.value })}
                      className="bg-white font-mono text-xs"
                      data-testid="add-provider-lng"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  * Koordinat Latitude & Longitude otomatis terisi jika link memuat koordinat, dan digunakan untuk menandai pin di Peta Interaktif.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Harga Mulai (Rp)</label>
                  <Input
                    type="number"
                    value={providerForm.price_from}
                    onChange={(e) => setProviderForm({ ...providerForm, price_from: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Satuan Harga</label>
                  <Input
                    value={providerForm.price_unit}
                    onChange={(e) => setProviderForm({ ...providerForm, price_unit: e.target.value })}
                    placeholder="sesi / bulan"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">WhatsApp *</label>
                  <Input
                    value={providerForm.whatsapp}
                    onChange={(e) => setProviderForm({ ...providerForm, whatsapp: e.target.value })}
                    placeholder="6281234..."
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Spesialisasi (koma)</label>
                  <Input
                    value={providerForm.specialties}
                    onChange={(e) => setProviderForm({ ...providerForm, specialties: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Akun Instagram</label>
                  <Input
                    value={providerForm.instagram || ""}
                    onChange={(e) => setProviderForm({ ...providerForm, instagram: e.target.value })}
                    placeholder="@username"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Akun Threads</label>
                  <Input
                    value={providerForm.threads || ""}
                    onChange={(e) => setProviderForm({ ...providerForm, threads: e.target.value })}
                    placeholder="@username"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Deskripsi</label>
                <Textarea
                  value={providerForm.description}
                  onChange={(e) => setProviderForm({ ...providerForm, description: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  type="checkbox"
                  id="add-provider-verified"
                  checked={Boolean(providerForm.verified)}
                  onChange={(e) => setProviderForm({ ...providerForm, verified: e.target.checked })}
                  className="w-4 h-4 rounded text-[#0B2A6F] border-slate-300 focus:ring-[#0B2A6F]"
                />
                <label htmlFor="add-provider-verified" className="text-xs text-slate-700 cursor-pointer select-none">
                  <span className="font-bold block">Status Terverifikasi (Certified Pro)</span>
                  <span className="text-[11px] text-slate-500">Tampilkan lencana hijau "Terverifikasi" di kartu pencarian dan profil frontend</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 shrink-0 bg-white">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowProviderModal(false)}>
                Batal
              </Button>
              <Button type="submit" variant="default" size="sm">
                Simpan Penyedia
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Pool Modal */}
      <Dialog open={showPoolModal} onOpenChange={setShowPoolModal}>
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader className="shrink-0 pb-2 border-b border-slate-100">
            <DialogTitle>Tambah Kolam Renang</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSavePool} className="flex-1 flex flex-col min-h-0 pt-2">
            <div className="flex-1 overflow-y-auto pr-1 space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Nama Kolam *</label>
                <Input
                  value={poolForm.name}
                  onChange={(e) => setPoolForm({ ...poolForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Kota *</label>
                  <Input
                    value={poolForm.city}
                    onChange={(e) => setPoolForm({ ...poolForm, city: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Jam Buka</label>
                  <Input
                    value={poolForm.open_hours}
                    onChange={(e) => setPoolForm({ ...poolForm, open_hours: e.target.value })}
                    placeholder="06:00 - 21:00"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Alamat</label>
                <Input
                  value={poolForm.address}
                  onChange={(e) => setPoolForm({ ...poolForm, address: e.target.value })}
                />
              </div>

              {/* Koordinat GPS & Link Google Maps */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#006BFF]" />
                    <span>Lokasi & Navigasi Google Maps</span>
                  </label>
                  <span className="text-[10px] text-slate-500 font-medium">
                    Titik pin & petunjuk arah
                  </span>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Link Google Maps (Share Link / URL Langsung)
                  </label>
                  <Input
                    type="url"
                    placeholder="Contoh: https://maps.app.goo.gl/pFSnBUhAnFw2Sncq9"
                    value={poolForm.maps_url || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      const coords = extractCoordinatesFromMapsUrl(val);
                      if (coords) {
                        setPoolForm({ ...poolForm, maps_url: val, lat: coords.lat, lng: coords.lng });
                      } else {
                        setPoolForm({ ...poolForm, maps_url: val });
                      }
                    }}
                    className="bg-white text-xs"
                    data-testid="add-pool-maps-url"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    💡 <em>Bisa langsung pakai link Google Maps</em> (contoh: <code>https://maps.app.goo.gl/...</code>). Tombol <strong>Petunjuk Arah</strong> di aplikasi akan langsung membuka link ini!
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-200/70">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Latitude (Garis Lintang)
                    </label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="Contoh: -6.2185"
                      value={poolForm.lat ?? ""}
                      onChange={(e) => setPoolForm({ ...poolForm, lat: e.target.value })}
                      className="bg-white font-mono text-xs"
                      data-testid="add-pool-lat"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Longitude (Garis Bujur)
                    </label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="Contoh: 106.8025"
                      value={poolForm.lng ?? ""}
                      onChange={(e) => setPoolForm({ ...poolForm, lng: e.target.value })}
                      className="bg-white font-mono text-xs"
                      data-testid="add-pool-lng"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  * Koordinat Latitude & Longitude otomatis terisi jika link memuat koordinat, dan digunakan untuk menandai pin di Peta Interaktif.
                </p>
              </div>

              {/* Pengaturan Mode Pemesanan Tiket (Disable Mode) */}
              <div
                className={`p-3.5 rounded-2xl border transition-all ${
                  poolForm.booking_disabled
                    ? "bg-amber-50/90 border-amber-300 ring-1 ring-amber-300/40"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <label className="flex items-start justify-between gap-3 cursor-pointer">
                  <div className="space-y-1 select-none flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-800">
                        Mode Disable: Nonaktifkan Form Pemesanan Tiket
                      </span>
                      {poolForm.booking_disabled ? (
                        <span className="text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full">
                          Aktif (Form Tiket Dimatikan)
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          Normal (Form Tiket Terbuka)
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Aktifkan mode ini jika kolam tidak melayani e-tiket online (misal: kolam renang hotel khusus tamu menginap, klub khusus member, atau tiket dibeli langsung di tempat). Di halaman pengunjung, form tiket akan disembunyikan dan diganti dengan informasi akses serta kontak langsung pengelola.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(poolForm.booking_disabled)}
                    onChange={(e) =>
                      setPoolForm({ ...poolForm, booking_disabled: e.target.checked })
                    }
                    className="w-5 h-5 rounded text-[#0B2A6F] border-slate-300 focus:ring-[#0B2A6F] cursor-pointer shrink-0 mt-0.5"
                    data-testid="add-pool-booking-disabled-toggle"
                  />
                </label>
              </div>

              <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-700">Tipe Paket & Harga Tiket</label>
                    {poolForm.booking_disabled && (
                      <span className="text-[10px] text-amber-600 font-semibold">(Nonaktif untuk publik)</span>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-6 text-[11px] px-2 rounded-md border-blue-200 text-[#006BFF] hover:bg-blue-50"
                    onClick={() => setPoolForm({
                      ...poolForm,
                      ticket_types: [...(poolForm.ticket_types || []), { name: "", price: 0, price_weekday: 0, price_weekend: 0 }]
                    })}
                  >
                    + Tambah Tipe Tiket
                  </Button>
                </div>
                <div className="space-y-2">
                  {(poolForm.ticket_types || []).map((tt, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="Nama Tipe (mis. Dewasa, Anak, Member)"
                          value={tt.name}
                          onChange={(e) => {
                            const updated = [...poolForm.ticket_types];
                            updated[idx] = { ...updated[idx], name: e.target.value };
                            setPoolForm({ ...poolForm, ticket_types: updated });
                          }}
                          className="flex-1 bg-white font-semibold text-xs"
                        />
                        {poolForm.ticket_types.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = poolForm.ticket_types.filter((_, i) => i !== idx);
                              setPoolForm({ ...poolForm, ticket_types: updated });
                            }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-colors shrink-0"
                            title="Hapus tipe tiket"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                            Tarif Weekday (Senin–Jumat)
                          </label>
                          <Input
                            type="number"
                            placeholder="Rp Weekday"
                            value={tt.price_weekday ?? tt.price}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              const updated = [...poolForm.ticket_types];
                              updated[idx] = {
                                ...updated[idx],
                                price: val,
                                price_weekday: val,
                                price_weekend: updated[idx].price_weekend ?? val,
                              };
                              setPoolForm({ ...poolForm, ticket_types: updated });
                            }}
                            className="bg-white text-xs tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                            Tarif Weekend (Sabtu–Minggu)
                          </label>
                          <Input
                            type="number"
                            placeholder="Rp Weekend"
                            value={tt.price_weekend ?? tt.price}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              const updated = [...poolForm.ticket_types];
                              updated[idx] = {
                                ...updated[idx],
                                price_weekend: val,
                              };
                              setPoolForm({ ...poolForm, ticket_types: updated });
                            }}
                            className="bg-white text-xs tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Model Sesi Tiket */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Model Sesi Tiket
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPoolForm({ ...poolForm, has_time_slots: false })}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      !poolForm.has_time_slots
                        ? "border-[#006BFF] bg-blue-50/80 text-[#0B2A6F] font-bold"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <div className="text-xs font-bold">Bebas Jam Buka (All Day)</div>
                    <div className="text-[10px] text-slate-500 font-normal mt-0.5">Pengunjung bebas masuk kapan saja selama jam operasional</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPoolForm({ ...poolForm, has_time_slots: true })}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      poolForm.has_time_slots
                        ? "border-[#006BFF] bg-blue-50/80 text-[#0B2A6F] font-bold"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <div className="text-xs font-bold">Pakai Sesi Waktu</div>
                    <div className="text-[10px] text-slate-500 font-normal mt-0.5">Pengunjung memilih salah satu sesi/slot waktu</div>
                  </button>
                </div>

                {poolForm.has_time_slots && (
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Daftar Sesi Waktu (pisahkan koma)
                    </label>
                    <Input
                      value={poolForm.time_slots_str || ""}
                      onChange={(e) => setPoolForm({ ...poolForm, time_slots_str: e.target.value })}
                      placeholder="07:00 - 10:00, 10:00 - 13:00, 14:00 - 17:00, 18:00 - 21:00"
                      className="bg-white text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Panjang Kolam</label>
                  <Input
                    value={poolForm.length}
                    onChange={(e) => setPoolForm({ ...poolForm, length: e.target.value })}
                    placeholder="50m"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Kedalaman</label>
                  <Input
                    value={poolForm.depth}
                    onChange={(e) => setPoolForm({ ...poolForm, depth: e.target.value })}
                    placeholder="1.2m - 2.5m"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Fasilitas (pisahkan dengan koma)</label>
                <Input
                  value={poolForm.facilities}
                  onChange={(e) => setPoolForm({ ...poolForm, facilities: e.target.value })}
                  placeholder="Kolam Olimpiade, Loker, Kantin"
                />
              </div>

              {/* Foto Utama & Galeri */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">URL Foto Utama (Sampul) *</label>
                <div className="flex items-center gap-2">
                  <Input
                    value={poolForm.image}
                    onChange={(e) => {
                      const val = e.target.value;
                      const extracted = extractImageUrlFromMapsUrl(val);
                      setPoolForm({ ...poolForm, image: extracted || val });
                    }}
                    placeholder="https://... atau /src/assets/images/..."
                    required
                  />
                  {poolForm.image && (
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                      <img src={poolForm.image} alt="Preview" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    </div>
                  )}
                </div>
              </div>

              {/* Galeri Foto Tambahan */}
              <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block">Galeri Foto Tambahan (Opsional)</label>
                    <span className="text-[11px] text-slate-500">Tampil sebagai galeri thumbnail di halaman detail kolam</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-6 text-[11px] px-2 rounded-md border-blue-200 text-[#006BFF] hover:bg-blue-50"
                    onClick={() => setPoolForm({
                      ...poolForm,
                      gallery: [...(poolForm.gallery || []), ""]
                    })}
                  >
                    + Tambah Foto
                  </Button>
                </div>
                {(poolForm.gallery && poolForm.gallery.length > 0) ? (
                  <div className="space-y-2">
                    {poolForm.gallery.map((imgUrl, gIdx) => (
                      <div key={gIdx} className="flex items-center gap-2">
                        <Input
                          placeholder={`URL Foto Galeri #${gIdx + 1} (https://...)`}
                          value={imgUrl}
                          onChange={(e) => {
                            const val = e.target.value;
                            const extracted = extractImageUrlFromMapsUrl(val);
                            const updated = [...poolForm.gallery];
                            updated[gIdx] = extracted || val;
                            setPoolForm({ ...poolForm, gallery: updated });
                          }}
                          className="flex-1 bg-white"
                        />
                        {imgUrl && (
                          <div className="w-9 h-9 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                            <img src={imgUrl} alt={`Galeri ${gIdx}`} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const updated = poolForm.gallery.filter((_, i) => i !== gIdx);
                            setPoolForm({ ...poolForm, gallery: updated });
                          }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-colors"
                          title="Hapus foto galeri"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">Belum ada foto galeri tambahan. Klik "+ Tambah Foto" untuk menambahkan.</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Akun Instagram</label>
                  <Input
                    value={poolForm.instagram || ""}
                    onChange={(e) => setPoolForm({ ...poolForm, instagram: e.target.value })}
                    placeholder="@kolam_renang"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Akun Threads</label>
                  <Input
                    value={poolForm.threads || ""}
                    onChange={(e) => setPoolForm({ ...poolForm, threads: e.target.value })}
                    placeholder="@kolam_renang"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Deskripsi</label>
                <Textarea
                  value={poolForm.description}
                  onChange={(e) => setPoolForm({ ...poolForm, description: e.target.value })}
                  rows={2}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 shrink-0 bg-white">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowPoolModal(false)}>
                Batal
              </Button>
              <Button type="submit" variant="default" size="sm">
                Simpan Kolam
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Provider Modal */}
      <Dialog open={showEditProviderModal} onOpenChange={setShowEditProviderModal}>
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader className="shrink-0 pb-2 border-b border-slate-100 flex flex-row items-center justify-between">
            <DialogTitle>Edit Data Penyedia / Pelatih Renang</DialogTitle>
            {editingProvider && (
              <a
                href={`/providers/${getProviderSlug(editingProvider)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-[#006BFF] text-xs font-bold transition-colors"
                title="Buka halaman detail pelatih di tab baru untuk cek hasil update"
              >
                <span>Lihat Halaman</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </DialogHeader>
          {editingProvider && (
            <form onSubmit={handleUpdateProvider} className="flex-1 flex flex-col min-h-0 pt-2" data-testid="edit-provider-form">
              <div className="flex-1 overflow-y-auto pr-1 space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Nama Tempat/Pelatih *</label>
                  <Input
                    value={editingProvider.name || ""}
                    onChange={(e) => setEditingProvider({ ...editingProvider, name: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Tipe *</label>
                    <select
                      value={editingProvider.type || "sekolah"}
                      onChange={(e) => setEditingProvider({ ...editingProvider, type: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                    >
                      {PROVIDER_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Kota *</label>
                    <Input
                      value={editingProvider.city || ""}
                      onChange={(e) => setEditingProvider({ ...editingProvider, city: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Alamat Lengkap</label>
                  <Input
                    value={editingProvider.address || ""}
                    onChange={(e) => setEditingProvider({ ...editingProvider, address: e.target.value })}
                  />
                </div>

                {/* Koordinat GPS & Link Google Maps */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#006BFF]" />
                      <span>Lokasi & Navigasi Google Maps</span>
                    </label>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Titik pin & petunjuk arah
                    </span>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Link Google Maps (Share Link / URL Langsung)
                    </label>
                    <Input
                      type="url"
                      placeholder="Contoh: https://maps.app.goo.gl/pFSnBUhAnFw2Sncq9"
                      value={editingProvider.maps_url || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        const coords = extractCoordinatesFromMapsUrl(val);
                        if (coords) {
                          setEditingProvider({ ...editingProvider, maps_url: val, lat: coords.lat, lng: coords.lng });
                        } else {
                          setEditingProvider({ ...editingProvider, maps_url: val });
                        }
                      }}
                      className="bg-white text-xs"
                      data-testid="edit-provider-maps-url"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      💡 <em>Bisa langsung pakai link Google Maps</em> (contoh: <code>https://maps.app.goo.gl/...</code>). Tombol <strong>Petunjuk Arah</strong> di aplikasi akan langsung membuka link ini!
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-200/70">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Latitude (Garis Lintang)
                      </label>
                      <Input
                        type="number"
                        step="any"
                        placeholder="Contoh: -6.2185"
                        value={editingProvider.lat ?? ""}
                        onChange={(e) => setEditingProvider({ ...editingProvider, lat: e.target.value })}
                        className="bg-white font-mono text-xs"
                        data-testid="edit-provider-lat"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Longitude (Garis Bujur)
                      </label>
                      <Input
                        type="number"
                        step="any"
                        placeholder="Contoh: 106.8025"
                        value={editingProvider.lng ?? ""}
                        onChange={(e) => setEditingProvider({ ...editingProvider, lng: e.target.value })}
                        className="bg-white font-mono text-xs"
                        data-testid="edit-provider-lng"
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    * Koordinat Latitude & Longitude otomatis terisi jika link memuat koordinat, dan digunakan untuk menandai pin di Peta Interaktif.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Harga Mulai (Rp)</label>
                    <Input
                      type="number"
                      value={editingProvider.price_from || 0}
                      onChange={(e) => setEditingProvider({ ...editingProvider, price_from: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Satuan Harga</label>
                    <Input
                      value={editingProvider.price_unit || "sesi"}
                      onChange={(e) => setEditingProvider({ ...editingProvider, price_unit: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">WhatsApp</label>
                    <Input
                      value={editingProvider.whatsapp || ""}
                      onChange={(e) => setEditingProvider({ ...editingProvider, whatsapp: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Telepon</label>
                    <Input
                      value={editingProvider.phone || ""}
                      onChange={(e) => setEditingProvider({ ...editingProvider, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Jadwal</label>
                    <Input
                      value={editingProvider.schedule || ""}
                      onChange={(e) => setEditingProvider({ ...editingProvider, schedule: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Spesialisasi (koma)</label>
                    <Input
                      value={editingProvider.specialties || ""}
                      onChange={(e) => setEditingProvider({ ...editingProvider, specialties: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Akun Instagram</label>
                    <Input
                      value={editingProvider.instagram || ""}
                      onChange={(e) => setEditingProvider({ ...editingProvider, instagram: e.target.value })}
                      placeholder="@username"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Akun Threads</label>
                    <Input
                      value={editingProvider.threads || ""}
                      onChange={(e) => setEditingProvider({ ...editingProvider, threads: e.target.value })}
                      placeholder="@username"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">URL Gambar Foto</label>
                  <Input
                    value={editingProvider.image || ""}
                    onChange={(e) => setEditingProvider({ ...editingProvider, image: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Deskripsi</label>
                  <Textarea
                    value={editingProvider.description || ""}
                    onChange={(e) => setEditingProvider({ ...editingProvider, description: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <input
                    type="checkbox"
                    id="edit-provider-verified"
                    checked={Boolean(editingProvider.verified)}
                    onChange={(e) => setEditingProvider({ ...editingProvider, verified: e.target.checked })}
                    className="w-4 h-4 rounded text-[#0B2A6F] border-slate-300 focus:ring-[#0B2A6F]"
                  />
                  <label htmlFor="edit-provider-verified" className="text-xs text-slate-700 cursor-pointer select-none">
                    <span className="font-bold block">Status Terverifikasi (Certified Pro)</span>
                    <span className="text-[11px] text-slate-500">Tampilkan lencana hijau "Terverifikasi" di kartu pencarian dan profil frontend</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 shrink-0 bg-white">
                <a
                  href={`/providers/${getProviderSlug(editingProvider)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Buka halaman pelatih di tab baru untuk cek hasil update"
                >
                  <Button type="button" variant="outline" size="sm" className="gap-1.5 text-xs font-semibold text-[#0B2A6F] border-slate-200 hover:bg-slate-50 cursor-pointer">
                    <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" />
                    <span>Cek Halaman Detail</span>
                  </Button>
                </a>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowEditProviderModal(false)}>
                    Batal
                  </Button>
                  <Button type="submit" variant="default" size="sm" data-testid="save-edit-provider-btn">
                    Simpan Perubahan
                  </Button>
                </div>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Pool Modal */}
      <Dialog open={showEditPoolModal} onOpenChange={setShowEditPoolModal}>
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader className="shrink-0 pb-2 border-b border-slate-100 flex flex-row items-center justify-between">
            <DialogTitle>Edit Fasilitas & Tiket Kolam Renang</DialogTitle>
            {editingPool && (
              <a
                href={`/pools/${getPoolSlug(editingPool)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-[#006BFF] text-xs font-bold transition-colors"
                title="Buka halaman detail kolam di tab baru untuk cek hasil update"
              >
                <span>Lihat Halaman</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </DialogHeader>
          {editingPool && (
            <form onSubmit={handleUpdatePool} className="flex-1 flex flex-col min-h-0 pt-2" data-testid="edit-pool-form">
              <div className="flex-1 overflow-y-auto pr-1 space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Nama Kolam *</label>
                  <Input
                    value={editingPool.name || ""}
                    onChange={(e) => setEditingPool({ ...editingPool, name: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Kota *</label>
                    <Input
                      value={editingPool.city || ""}
                      onChange={(e) => setEditingPool({ ...editingPool, city: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Jam Buka</label>
                    <Input
                      value={editingPool.open_hours || ""}
                      onChange={(e) => setEditingPool({ ...editingPool, open_hours: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Alamat</label>
                  <Input
                    value={editingPool.address || ""}
                    onChange={(e) => setEditingPool({ ...editingPool, address: e.target.value })}
                  />
                </div>

                {/* Koordinat GPS & Link Google Maps */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#006BFF]" />
                      <span>Lokasi & Navigasi Google Maps</span>
                    </label>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Titik pin & petunjuk arah
                    </span>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Link Google Maps (Share Link / URL Langsung)
                    </label>
                    <Input
                      type="url"
                      placeholder="Contoh: https://maps.app.goo.gl/pFSnBUhAnFw2Sncq9"
                      value={editingPool.maps_url || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        const coords = extractCoordinatesFromMapsUrl(val);
                        if (coords) {
                          setEditingPool({ ...editingPool, maps_url: val, lat: coords.lat, lng: coords.lng });
                        } else {
                          setEditingPool({ ...editingPool, maps_url: val });
                        }
                      }}
                      className="bg-white text-xs"
                      data-testid="edit-pool-maps-url"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      💡 <em>Bisa langsung pakai link Google Maps</em> (contoh: <code>https://maps.app.goo.gl/...</code>). Tombol <strong>Petunjuk Arah</strong> di aplikasi akan langsung membuka link ini!
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-200/70">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Latitude (Garis Lintang)
                      </label>
                      <Input
                        type="number"
                        step="any"
                        placeholder="Contoh: -6.2185"
                        value={editingPool.lat ?? ""}
                        onChange={(e) => setEditingPool({ ...editingPool, lat: e.target.value })}
                        className="bg-white font-mono text-xs"
                        data-testid="edit-pool-lat"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Longitude (Garis Bujur)
                      </label>
                      <Input
                        type="number"
                        step="any"
                        placeholder="Contoh: 106.8025"
                        value={editingPool.lng ?? ""}
                        onChange={(e) => setEditingPool({ ...editingPool, lng: e.target.value })}
                        className="bg-white font-mono text-xs"
                        data-testid="edit-pool-lng"
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    * Koordinat Latitude & Longitude otomatis terisi jika link memuat koordinat, dan digunakan untuk menandai pin di Peta Interaktif.
                  </p>
                </div>

                {/* Pengaturan Mode Pemesanan Tiket (Disable Mode) */}
                <div
                  className={`p-3.5 rounded-2xl border transition-all ${
                    editingPool.booking_disabled
                      ? "bg-amber-50/90 border-amber-300 ring-1 ring-amber-300/40"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <label className="flex items-start justify-between gap-3 cursor-pointer">
                    <div className="space-y-1 select-none flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-800">
                          Mode Disable: Nonaktifkan Form Pemesanan Tiket
                        </span>
                        {editingPool.booking_disabled ? (
                          <span className="text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full">
                            Aktif (Form Tiket Dimatikan)
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                            Normal (Form Tiket Terbuka)
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Aktifkan mode ini jika kolam tidak melayani e-tiket online (misal: kolam renang hotel khusus tamu menginap, klub khusus member, atau tiket dibeli langsung di tempat). Di halaman pengunjung, form tiket akan disembunyikan dan diganti dengan informasi akses serta kontak langsung pengelola.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(editingPool.booking_disabled)}
                      onChange={(e) =>
                        setEditingPool({ ...editingPool, booking_disabled: e.target.checked })
                      }
                      className="w-5 h-5 rounded text-[#0B2A6F] border-slate-300 focus:ring-[#0B2A6F] cursor-pointer shrink-0 mt-0.5"
                      data-testid="edit-pool-booking-disabled-toggle"
                    />
                  </label>
                </div>

                <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-700">Tipe Paket & Harga Tiket</label>
                      {editingPool.booking_disabled && (
                        <span className="text-[10px] text-amber-600 font-semibold">(Nonaktif untuk publik)</span>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 text-[11px] px-2 rounded-md border-blue-200 text-[#006BFF] hover:bg-blue-50"
                      onClick={() => setEditingPool({
                        ...editingPool,
                        ticket_types: [...(editingPool.ticket_types || []), { name: "", price: 0, price_weekday: 0, price_weekend: 0 }]
                      })}
                    >
                      + Tambah Tipe Tiket
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {(editingPool.ticket_types || []).map((tt, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
                        <div className="flex items-center gap-2">
                          <Input
                            placeholder="Nama Tipe (mis. Dewasa, Anak, Member)"
                            value={tt.name}
                            onChange={(e) => {
                              const updated = [...editingPool.ticket_types];
                              updated[idx] = { ...updated[idx], name: e.target.value };
                              setEditingPool({ ...editingPool, ticket_types: updated });
                            }}
                            className="flex-1 bg-white font-semibold text-xs"
                          />
                          {editingPool.ticket_types.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = editingPool.ticket_types.filter((_, i) => i !== idx);
                                setEditingPool({ ...editingPool, ticket_types: updated });
                              }}
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-colors shrink-0"
                              title="Hapus tipe tiket"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                              Tarif Weekday (Senin–Jumat)
                            </label>
                            <Input
                              type="number"
                              placeholder="Rp Weekday"
                              value={tt.price_weekday ?? tt.price}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 0;
                                const updated = [...editingPool.ticket_types];
                                updated[idx] = {
                                  ...updated[idx],
                                  price: val,
                                  price_weekday: val,
                                  price_weekend: updated[idx].price_weekend ?? val,
                                };
                                setEditingPool({ ...editingPool, ticket_types: updated });
                              }}
                              className="bg-white text-xs tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                              Tarif Weekend (Sabtu–Minggu)
                            </label>
                            <Input
                              type="number"
                              placeholder="Rp Weekend"
                              value={tt.price_weekend ?? tt.price}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 0;
                                const updated = [...editingPool.ticket_types];
                                updated[idx] = {
                                  ...updated[idx],
                                  price_weekend: val,
                                };
                                setEditingPool({ ...editingPool, ticket_types: updated });
                              }}
                              className="bg-white text-xs tabular-nums"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Model Sesi Tiket */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    Model Sesi Tiket
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPool({ ...editingPool, has_time_slots: false })}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                        !editingPool.has_time_slots
                          ? "border-[#006BFF] bg-blue-50/80 text-[#0B2A6F] font-bold"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <div className="text-xs font-bold">Bebas Jam Buka (All Day)</div>
                      <div className="text-[10px] text-slate-500 font-normal mt-0.5">Pengunjung bebas masuk kapan saja selama jam operasional</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPool({ ...editingPool, has_time_slots: true })}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                        editingPool.has_time_slots
                          ? "border-[#006BFF] bg-blue-50/80 text-[#0B2A6F] font-bold"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <div className="text-xs font-bold">Pakai Sesi Waktu</div>
                      <div className="text-[10px] text-slate-500 font-normal mt-0.5">Pengunjung memilih salah satu sesi/slot waktu</div>
                    </button>
                  </div>

                  {editingPool.has_time_slots && (
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        Daftar Sesi Waktu (pisahkan koma)
                      </label>
                      <Input
                        value={editingPool.time_slots_str || ""}
                        onChange={(e) => setEditingPool({ ...editingPool, time_slots_str: e.target.value })}
                        placeholder="07:00 - 10:00, 10:00 - 13:00, 14:00 - 17:00, 18:00 - 21:00"
                        className="bg-white text-xs"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Panjang Kolam</label>
                    <Input
                      value={editingPool.length || ""}
                      onChange={(e) => setEditingPool({ ...editingPool, length: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Kedalaman</label>
                    <Input
                      value={editingPool.depth || ""}
                      onChange={(e) => setEditingPool({ ...editingPool, depth: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Fasilitas (pisahkan dengan koma)</label>
                  <Input
                    value={editingPool.facilities || ""}
                    onChange={(e) => setEditingPool({ ...editingPool, facilities: e.target.value })}
                  />
                </div>

                {/* Foto Utama & Galeri */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">URL Foto Utama (Sampul) *</label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={editingPool.image || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        const extracted = extractImageUrlFromMapsUrl(val);
                        setEditingPool({ ...editingPool, image: extracted || val });
                      }}
                      placeholder="https://... atau /src/assets/images/..."
                      required
                    />
                    {editingPool.image && (
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                        <img src={editingPool.image} alt="Preview" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                      </div>
                    )}
                  </div>
                </div>

                {/* Galeri Foto Tambahan */}
                <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block">Galeri Foto Tambahan (Opsional)</label>
                      <span className="text-[11px] text-slate-500">Tampil sebagai galeri thumbnail di halaman detail kolam</span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 text-[11px] px-2 rounded-md border-blue-200 text-[#006BFF] hover:bg-blue-50"
                      onClick={() => setEditingPool({
                        ...editingPool,
                        gallery: [...(editingPool.gallery || []), ""]
                      })}
                    >
                      + Tambah Foto
                    </Button>
                  </div>
                  {(editingPool.gallery && editingPool.gallery.length > 0) ? (
                    <div className="space-y-2">
                      {editingPool.gallery.map((imgUrl, gIdx) => (
                        <div key={gIdx} className="flex items-center gap-2">
                          <Input
                            placeholder={`URL Foto Galeri #${gIdx + 1} (https://...)`}
                            value={imgUrl}
                            onChange={(e) => {
                              const val = e.target.value;
                              const extracted = extractImageUrlFromMapsUrl(val);
                              const updated = [...(editingPool.gallery || [])];
                              updated[gIdx] = extracted || val;
                              setEditingPool({ ...editingPool, gallery: updated });
                            }}
                            className="flex-1 bg-white"
                          />
                          {imgUrl && (
                            <div className="w-9 h-9 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                              <img src={imgUrl} alt={`Galeri ${gIdx}`} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const updated = (editingPool.gallery || []).filter((_, i) => i !== gIdx);
                              setEditingPool({ ...editingPool, gallery: updated });
                            }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-colors"
                            title="Hapus foto galeri"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400 italic">Belum ada foto galeri tambahan. Klik "+ Tambah Foto" untuk menambahkan.</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Akun Instagram</label>
                    <Input
                      value={editingPool.instagram || ""}
                      onChange={(e) => setEditingPool({ ...editingPool, instagram: e.target.value })}
                      placeholder="@kolam_renang"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Akun Threads</label>
                    <Input
                      value={editingPool.threads || ""}
                      onChange={(e) => setEditingPool({ ...editingPool, threads: e.target.value })}
                      placeholder="@kolam_renang"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Deskripsi</label>
                  <Textarea
                    value={editingPool.description || ""}
                    onChange={(e) => setEditingPool({ ...editingPool, description: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 shrink-0 bg-white">
                <a
                  href={`/pools/${getPoolSlug(editingPool)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Buka halaman kolam di tab baru untuk cek hasil update"
                >
                  <Button type="button" variant="outline" size="sm" className="gap-1.5 text-xs font-semibold text-[#0B2A6F] border-slate-200 hover:bg-slate-50 cursor-pointer">
                    <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" />
                    <span>Cek Halaman Detail</span>
                  </Button>
                </a>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowEditPoolModal(false)}>
                    Batal
                  </Button>
                  <Button type="submit" variant="default" size="sm" data-testid="save-edit-pool-btn">
                    Simpan Perubahan
                  </Button>
                </div>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Booking Detail Modal */}
      <Dialog open={!!selectedBookingDetail} onOpenChange={(open) => !open && setSelectedBookingDetail(null)}>
        <DialogContent className="max-w-md rounded-[28px] p-6 border border-slate-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-[#0B2A6F] flex items-center justify-between">
              <span>Rincian Booking E-Tiket</span>
              <span className="font-mono text-xs bg-blue-50 text-[#006BFF] px-2.5 py-1 rounded-full border border-blue-200">
                {selectedBookingDetail?.code || selectedBookingDetail?.ticket_code}
              </span>
            </DialogTitle>
          </DialogHeader>

          {selectedBookingDetail && (
            <div className="space-y-4 pt-2 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Kolam Renang:</span>
                  <span className="font-bold text-slate-900">{selectedBookingDetail.pool_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Pemesan:</span>
                  <span className="font-bold text-slate-900">{selectedBookingDetail.customer_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">No. Telepon / WA:</span>
                  <span className="font-mono font-semibold text-slate-800">{selectedBookingDetail.customer_phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Tanggal Kunjungan:</span>
                  <span className="font-bold text-slate-900">
                    {selectedBookingDetail.date} ({selectedBookingDetail.day_type === "weekend" ? "Weekend" : "Weekday"})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Sesi:</span>
                  <span className="font-semibold text-slate-800">{selectedBookingDetail.time_slot || "Bebas Jam Buka"}</span>
                </div>
              </div>

              {/* Items Breakdown */}
              <div className="space-y-2">
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block">
                  Komposisi Tiket ({selectedBookingDetail.quantity} Orang)
                </span>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  {selectedBookingDetail.items && selectedBookingDetail.items.length > 0 ? (
                    selectedBookingDetail.items.map((it, idx) => (
                      <div key={idx} className="p-2.5 flex items-center justify-between bg-white text-xs">
                        <div>
                          <div className="font-bold text-slate-800">Tiket {it.ticket_type || it.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {it.quantity} orang × {formatRupiah(it.unit_price)}
                          </div>
                        </div>
                        <span className="font-extrabold text-slate-900 tabular-nums">
                          {formatRupiah(it.total_price)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-2.5 flex items-center justify-between bg-white text-xs">
                      <div>
                        <div className="font-bold text-slate-800">{selectedBookingDetail.ticket_type}</div>
                        <div className="text-[11px] text-slate-400">
                          {selectedBookingDetail.quantity} orang × {formatRupiah(selectedBookingDetail.unit_price)}
                        </div>
                      </div>
                      <span className="font-extrabold text-slate-900 tabular-nums">
                        {formatRupiah(selectedBookingDetail.total_price)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between">
                <span className="font-bold text-[#0B2A6F]">Total Pembayaran:</span>
                <span className="font-extrabold text-base text-[#0B2A6F] tabular-nums">
                  {formatRupiah(selectedBookingDetail.total_price)}
                </span>
              </div>

              {/* Shortcut buttons to view Kolam or E-Tiket */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <a
                  href={`/pools/${getPoolSlug({ id: selectedBookingDetail.pool_id, name: selectedBookingDetail.pool_name })}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                  title="Buka Halaman Detail Kolam di Tab Baru"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full h-8 text-xs font-semibold text-[#0B2A6F] border-slate-200 hover:bg-slate-50 gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" />
                    <span>Lihat Halaman Kolam</span>
                  </Button>
                </a>
                <a
                  href={`/check-ticket?code=${selectedBookingDetail.code || selectedBookingDetail.ticket_code}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                  title="Buka Halaman E-Tiket Publik di Tab Baru"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full h-8 text-xs font-semibold text-[#006BFF] border-blue-200 hover:bg-blue-50 gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka E-Tiket Publik</span>
                  </Button>
                </a>
              </div>

              <div className="flex justify-between items-center pt-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500 font-medium">Status:</span>
                  <Badge variant={selectedBookingDetail.status === "confirmed" ? "success" : selectedBookingDetail.status === "checked_in" ? "secondary" : "destructive"}>
                    {selectedBookingDetail.status === "confirmed" ? "Aktif" : selectedBookingDetail.status === "checked_in" ? "Checked-in" : "Batal"}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  {selectedBookingDetail.status === "confirmed" && (
                    <Button
                      size="sm"
                      onClick={async () => {
                        await handleUpdateBookingStatus(selectedBookingDetail.id, "checked_in");
                        setSelectedBookingDetail((prev) => prev ? { ...prev, status: "checked_in" } : null);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-8 text-xs rounded-lg"
                    >
                      Check-In Sekarang
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedBookingDetail(null)}
                    className="h-8 text-xs rounded-lg"
                  >
                    Tutup
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Detail E-Tiket Member Modal */}
      <Dialog open={showMemberTicketsModal} onOpenChange={setShowMemberTicketsModal}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader className="shrink-0 pb-3 border-b border-slate-100">
            <DialogTitle className="flex items-center gap-2 text-base text-[#0B2A6F]">
              <Ticket className="w-4 h-4 text-[#0284C7]" />
              <span>Riwayat E-Tiket Member: {selectedMemberForTickets?.displayName}</span>
            </DialogTitle>
          </DialogHeader>

          {selectedMemberForTickets && (
            <div className="flex-1 flex flex-col min-h-0 space-y-4 pt-2">
              {/* Profile Bar in Modal */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  {selectedMemberForTickets.photoURL ? (
                    <img
                      src={selectedMemberForTickets.photoURL}
                      alt={selectedMemberForTickets.displayName}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-[#0B2A6F] text-[#D4FF00] font-bold flex items-center justify-center">
                      {(selectedMemberForTickets.displayName || "M")[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="font-extrabold text-slate-900">{selectedMemberForTickets.displayName}</div>
                    <div className="text-[11px] text-slate-500">{selectedMemberForTickets.email || selectedMemberForTickets.phoneNumber || "-"}</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Pesanan</span>
                    <span className="font-extrabold text-[#0B2A6F] text-xs">
                      {selectedMemberForTickets.bookings.length} Pesanan
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Belanja</span>
                    <span className="font-extrabold text-[#FF5722] text-xs">
                      {formatRupiah(selectedMemberForTickets.totalSpent)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tickets List */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-3">
                {selectedMemberForTickets.bookings.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl text-slate-500 text-xs">
                    Member ini belum memiliki riwayat pemesanan e-tiket.
                  </div>
                ) : (
                  selectedMemberForTickets.bookings.map((b) => {
                    const ticketCode = b.code || b.ticket_code;
                    const isCopied = copiedMemberTicketCode === ticketCode;

                    return (
                      <div
                        key={b.id || ticketCode}
                        className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-[#0B2A6F]/30 transition-all space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3 pb-2 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-sm text-[#0B2A6F] tracking-wide">
                                {ticketCode}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(ticketCode);
                                  setCopiedMemberTicketCode(ticketCode);
                                  toast.success(`Kode tiket ${ticketCode} berhasil disalin!`);
                                  setTimeout(() => setCopiedMemberTicketCode(null), 2000);
                                }}
                                className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
                                title="Salin Kode Tiket"
                              >
                                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                            <h4 className="font-extrabold text-sm text-slate-800 mt-0.5">
                              {b.pool_name}
                            </h4>
                          </div>

                          <div className="text-right">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-block ${
                              b.status === "confirmed"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : b.status === "checked_in"
                                ? "bg-slate-100 text-slate-600 border border-slate-200"
                                : "bg-rose-50 text-rose-700 border border-rose-200"
                            }`}>
                              {b.status === "confirmed" ? "Valid & Aktif" : b.status === "checked_in" ? "Sudah Digunakan" : "Dibatalkan"}
                            </span>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {b.created_at ? new Date(b.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : ""}
                            </div>
                          </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase">Tanggal</span>
                            <span className="font-bold text-slate-700">{b.date}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase">Sesi Waktu</span>
                            <span className="font-bold text-slate-700">{b.time_slot || "Bebas Jam Buka"}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase">Rincian Tiket</span>
                            <span className="font-bold text-slate-700">{b.ticket_type} ({b.quantity} org)</span>
                          </div>
                        </div>

                        {/* Total & Action row */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <div>
                            <span className="text-[10px] text-slate-400 block font-bold uppercase">Total Tagihan</span>
                            <span className="font-extrabold text-sm text-[#FF5722] tabular-nums">
                              {formatRupiah(b.total_price)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {b.status === "confirmed" && (
                              <Button
                                size="sm"
                                onClick={async () => {
                                  await handleUpdateBookingStatus(b.id, "checked_in");
                                  setSelectedMemberForTickets((prev) => {
                                    if (!prev) return null;
                                    return {
                                      ...prev,
                                      activeTickets: Math.max(0, prev.activeTickets - 1),
                                      bookings: prev.bookings.map((item) =>
                                        item.id === b.id ? { ...item, status: "checked_in" } : item
                                      ),
                                    };
                                  });
                                  toast.success(`Tiket ${ticketCode} berhasil di-check in!`);
                                }}
                                className="h-7 px-2.5 text-[11px] rounded-lg font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                              >
                                Check-In
                              </Button>
                            )}

                            <a
                              href={`/pools/${getPoolSlug({ id: b.pool_id, name: b.pool_name })}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-7 px-2.5 text-[11px] rounded-lg font-semibold border border-slate-200 hover:bg-slate-50 text-[#0B2A6F] inline-flex items-center gap-1 transition-colors"
                              title="Buka Halaman Detail Kolam di Tab Baru"
                            >
                              <ExternalLink className="w-3 h-3 text-[#0284C7]" />
                              <span>Detail Kolam</span>
                            </a>

                            <a
                              href={`/check-ticket?code=${ticketCode}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-7 px-2.5 text-[11px] rounded-lg font-semibold border border-slate-200 hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1 transition-colors"
                              title="Buka QR Code Loket di Tab Baru"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Buka Gate Pass</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowMemberTicketsModal(false)}
                  className="rounded-full text-xs font-bold px-4"
                >
                  Tutup
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* CSV Import / Export Modal */}
      <CsvImportModal
        isOpen={showCsvModal}
        onClose={() => setShowCsvModal(false)}
        entityType={csvEntityType}
        existingItems={csvEntityType === "providers" ? providers : pools}
        onSuccess={loadAdminData}
      />
    </div>
  );
}
