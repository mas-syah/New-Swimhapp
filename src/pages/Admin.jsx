import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { CsvImportModal } from "@/components/CsvImportModal";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import {
  api,
  getAdminToken,
  setAdminToken,
  adminHeaders,
  formatRupiah,
  PROVIDER_TYPES,
  typeLabel,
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

export function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState("overview"); // overview | providers | pools | bookings | reviews

  // Data states
  const [stats, setStats] = useState(null);
  const [providers, setProviders] = useState([]);
  const [pools, setPools] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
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
      { name: "Dewasa", price: 50000 },
      { name: "Anak", price: 30000 },
    ],
    lat: -6.21,
    lng: 106.8,
  });

  // Edit States & Forms
  const [editingProvider, setEditingProvider] = useState(null);
  const [showEditProviderModal, setShowEditProviderModal] = useState(false);

  const [editingPool, setEditingPool] = useState(null);
  const [showEditPoolModal, setShowEditPoolModal] = useState(false);

  // CSV Import / Export states
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvEntityType, setCsvEntityType] = useState("providers"); // "providers" | "pools"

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
      const [statsRes, provRes, poolRes, bookRes, revRes] = await Promise.all([
        api.get("/stats", { headers: adminHeaders() }),
        api.get("/providers"),
        api.get("/pools"),
        api.get("/bookings", { headers: adminHeaders() }),
        api.get("/admin/reviews", { headers: adminHeaders() }),
      ]);
      setStats(statsRes.data);
      setProviders(provRes.data);
      setPools(poolRes.data);
      setBookings(bookRes.data);
      setReviews(revRes.data);
    } catch (err) {
      console.error("Gagal mengambil data admin", err);
      if (err.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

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
        instagram: editingProvider.instagram?.trim() || "",
        threads: editingProvider.threads?.trim() || "",
      };

      await api.put(`/providers/${editingProvider.id}`, payload, { headers: adminHeaders() });
      toast.success("Penyedia les renang berhasil diperbarui!");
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
        ? poolForm.ticket_types.filter((t) => t.name.trim()).map((t) => ({ name: t.name.trim(), price: Number(t.price) || 0 }))
        : [
            { name: "Dewasa", price: 50000 },
            { name: "Anak", price: 30000 },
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
        time_slots: ["07:00 - 10:00", "10:00 - 13:00", "14:00 - 17:00", "18:00 - 21:00"],
        lat: Number(poolForm.lat) || -6.21,
        lng: Number(poolForm.lng) || 106.8,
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
      ? p.ticket_types.map((t) => ({ name: t.name || "", price: Number(t.price) || 0 }))
      : [
          { name: "Dewasa", price: 50000 },
          { name: "Anak", price: 30000 },
        ];

    const loadedGallery = Array.isArray(p.gallery)
      ? p.gallery.filter(Boolean)
      : [];

    setEditingPool({
      ...p,
      gallery: loadedGallery,
      ticket_types: loadedTicketTypes,
      facilities: Array.isArray(p.facilities) ? p.facilities.join(", ") : p.facilities || "",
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
        ? editingPool.ticket_types.filter((t) => t.name.trim()).map((t) => ({ name: t.name.trim(), price: Number(t.price) || 0 }))
        : [
            { name: "Dewasa", price: 50000 },
            { name: "Anak", price: 30000 },
          ];

      const formattedGallery = Array.isArray(editingPool.gallery)
        ? editingPool.gallery.map((g) => (typeof g === "string" ? g.trim() : "")).filter(Boolean)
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
        lat: Number(editingPool.lat) || -6.21,
        lng: Number(editingPool.lng) || 106.8,
      };

      await api.put(`/pools/${editingPool.id}`, payload, { headers: adminHeaders() });
      toast.success("Data kolam renang berhasil diperbarui!");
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

  // Login view if not authenticated
  if (!isLoggedIn) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 bg-[#F8FAFC]">
        <div className="w-full max-w-md p-8 bg-white rounded-[32px] border border-slate-200 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-full bg-[#0B2A6F] text-[#D4FF00] flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-['Sora'] text-2xl font-bold text-[#0B2A6F]">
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
                placeholder="Masukkan passcode (default: renang2026)"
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
          <div className="text-center text-[11px] text-slate-400">
            Passcode bawaan: <span className="font-mono font-bold text-[#0B2A6F]">renang2026</span>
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
            <h2 className="font-['Sora'] font-bold text-lg text-white">SwimHub Admin</h2>
          </div>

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
            onClick={() => setActiveTab("reviews")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all shrink-0 ${
              activeTab === "reviews" ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-xs" : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Ulasan ({reviews.length})</span>
          </button>
        </nav>
      </aside>

      {/* Light Content Area */}
      <main className="flex-1 p-4 sm:p-6 space-y-6">
        {/* Tab 1: Overview */}
        {activeTab === "overview" && stats && (
          <div className="space-y-8 animate-in fade-in">
            <div>
              <h2 className="font-['Sora'] text-2xl font-bold text-[#0B2A6F]">
                Ringkasan Kinerja & Data
              </h2>
              <p className="text-xs text-slate-500">
                Statistik terkini direktori, tiket, dan transaksi SwimHub
              </p>
            </div>

            {/* High density metric cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Pendapatan Tiket</span>
                <div className="font-['Sora'] font-bold text-2xl text-[#FF5722] mt-1 tabular-nums">
                  {formatRupiah(stats.revenue)}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Dari seluruh booking aktif</span>
                </div>
              </div>

              <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Tiket Dipesan</span>
                <div className="font-['Sora'] font-bold text-2xl text-[#0B2A6F] mt-1 tabular-nums">
                  {stats.bookings}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {stats.confirmed} Aktif · {stats.checked_in} Checked-in
                </div>
              </div>

              <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Penyedia Les Renang</span>
                <div className="font-['Sora'] font-bold text-2xl text-[#0B2A6F] mt-1 tabular-nums">
                  {stats.providers}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Sekolah, Club, Coach, Terapi</div>
              </div>

              <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Fasilitas Kolam</span>
                <div className="font-['Sora'] font-bold text-2xl text-[#0B2A6F] mt-1 tabular-nums">
                  {stats.pools}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Olimpiade, Rekreasi, Indoor</div>
              </div>
            </div>

            {/* Recent Bookings in Overview */}
            <div className="bg-white rounded-[28px] p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-['Sora'] font-bold text-lg text-[#0B2A6F]">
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
                <h2 className="font-['Outfit'] text-2xl font-black text-[#0A192F]">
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

            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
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
                    {providers.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80">
                        <td className="p-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-[#0A192F]">{p.name}</span>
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
            </div>
          </div>
        )}

        {/* Tab 3: Pools */}
        {activeTab === "pools" && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-['Outfit'] text-2xl font-black text-[#0A192F]">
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

            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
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
                    {pools.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80">
                        <td className="p-4">
                          <div className="font-bold text-sm text-[#0A192F]">{p.name}</div>
                          <div className="text-[11px] text-slate-400">{p.open_hours}</div>
                        </td>
                        <td className="p-4 text-slate-600 max-w-xs truncate">{p.address}</td>
                        <td className="p-4 text-slate-600">
                          <div>Pjg: {p.length}</div>
                          <div>Dlm: {p.depth}</div>
                        </td>
                        <td className="p-4">
                          {(p.ticket_types || []).map((tt, i) => (
                            <div key={i} className="text-[11px]">
                              {tt.name}: <strong className="text-[#FF5722]">{formatRupiah(tt.price)}</strong>
                            </div>
                          ))}
                        </td>
                        <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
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
            </div>
          </div>
        )}

        {/* Tab 4: Bookings */}
        {activeTab === "bookings" && (
          <div className="space-y-6 animate-in fade-in">
            <div>
              <h2 className="font-['Outfit'] text-2xl font-black text-[#0A192F]">
                Daftar Pemesanan E-Tiket
              </h2>
              <p className="text-xs text-slate-500">
                Verifikasi kode dan ubah status kedatangan pengunjung di kolam
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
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
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/80">
                        <td className="p-4 font-mono font-bold text-sm text-[#006BFF]">{b.code || b.ticket_code}</td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800">{b.pool_name}</div>
                          <div className="text-[11px] text-slate-400">{b.time_slot}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-slate-800">{b.customer_name}</div>
                          <div className="text-[11px] text-slate-500">{b.customer_phone}</div>
                        </td>
                        <td className="p-4 font-medium">{b.date}</td>
                        <td className="p-4 font-bold text-[#FF5722]">{formatRupiah(b.total_price)}</td>
                        <td className="p-4">
                          <Badge variant={b.status === "confirmed" ? "success" : b.status === "checked_in" ? "secondary" : "destructive"}>
                            {b.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-right space-x-1.5">
                          {b.status === "confirmed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUpdateBookingStatus(b.id, "checked_in")}
                              className="text-[11px] h-8 px-2.5 rounded-lg border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                            >
                              Check-In
                            </Button>
                          )}
                          {b.status !== "cancelled" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleUpdateBookingStatus(b.id, "cancelled")}
                              className="text-[11px] h-8 px-2 rounded-lg text-red-600 hover:bg-red-50"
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
            </div>
          </div>
        )}

        {/* Tab 5: Reviews */}
        {activeTab === "reviews" && (
          <div className="space-y-6 animate-in fade-in">
            <div>
              <h2 className="font-['Outfit'] text-2xl font-black text-[#0A192F]">
                Moderasi Ulasan Pengguna
              </h2>
              <p className="text-xs text-slate-500">
                Tinjau atau hapus ulasan publik yang tidak pantas
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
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
                    {reviews.map((r) => (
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
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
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

              <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Tipe Paket & Harga Tiket</label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-6 text-[11px] px-2 rounded-md border-blue-200 text-[#006BFF] hover:bg-blue-50"
                    onClick={() => setPoolForm({
                      ...poolForm,
                      ticket_types: [...(poolForm.ticket_types || []), { name: "", price: 0 }]
                    })}
                  >
                    + Tambah Tipe Tiket
                  </Button>
                </div>
                <div className="space-y-2">
                  {(poolForm.ticket_types || []).map((tt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        placeholder="Nama Tipe (mis. Dewasa, Anak, Member)"
                        value={tt.name}
                        onChange={(e) => {
                          const updated = [...poolForm.ticket_types];
                          updated[idx] = { ...updated[idx], name: e.target.value };
                          setPoolForm({ ...poolForm, ticket_types: updated });
                        }}
                        className="flex-1 bg-white"
                      />
                      <div className="w-36">
                        <Input
                          type="number"
                          placeholder="Harga (Rp)"
                          value={tt.price}
                          onChange={(e) => {
                            const updated = [...poolForm.ticket_types];
                            updated[idx] = { ...updated[idx], price: Number(e.target.value) || 0 };
                            setPoolForm({ ...poolForm, ticket_types: updated });
                          }}
                          className="bg-white"
                        />
                      </div>
                      {poolForm.ticket_types.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const updated = poolForm.ticket_types.filter((_, i) => i !== idx);
                            setPoolForm({ ...poolForm, ticket_types: updated });
                          }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-colors"
                          title="Hapus tipe tiket"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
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
                    onChange={(e) => setPoolForm({ ...poolForm, image: e.target.value })}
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
                            const updated = [...poolForm.gallery];
                            updated[gIdx] = e.target.value;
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
          <DialogHeader className="shrink-0 pb-2 border-b border-slate-100">
            <DialogTitle>Edit Data Penyedia / Pelatih Renang</DialogTitle>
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

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 shrink-0 bg-white">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowEditProviderModal(false)}>
                  Batal
                </Button>
                <Button type="submit" variant="default" size="sm" data-testid="save-edit-provider-btn">
                  Simpan Perubahan
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Pool Modal */}
      <Dialog open={showEditPoolModal} onOpenChange={setShowEditPoolModal}>
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader className="shrink-0 pb-2 border-b border-slate-100">
            <DialogTitle>Edit Fasilitas & Tiket Kolam Renang</DialogTitle>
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

                <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Tipe Paket & Harga Tiket</label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-6 text-[11px] px-2 rounded-md border-blue-200 text-[#006BFF] hover:bg-blue-50"
                      onClick={() => setEditingPool({
                        ...editingPool,
                        ticket_types: [...(editingPool.ticket_types || []), { name: "", price: 0 }]
                      })}
                    >
                      + Tambah Tipe Tiket
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {(editingPool.ticket_types || []).map((tt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          placeholder="Nama Tipe (mis. Dewasa, Anak, Member)"
                          value={tt.name}
                          onChange={(e) => {
                            const updated = [...editingPool.ticket_types];
                            updated[idx] = { ...updated[idx], name: e.target.value };
                            setEditingPool({ ...editingPool, ticket_types: updated });
                          }}
                          className="flex-1 bg-white"
                        />
                        <div className="w-36">
                          <Input
                            type="number"
                            placeholder="Harga (Rp)"
                            value={tt.price}
                            onChange={(e) => {
                              const updated = [...editingPool.ticket_types];
                              updated[idx] = { ...updated[idx], price: Number(e.target.value) || 0 };
                              setEditingPool({ ...editingPool, ticket_types: updated });
                            }}
                            className="bg-white"
                          />
                        </div>
                        {editingPool.ticket_types.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = editingPool.ticket_types.filter((_, i) => i !== idx);
                              setEditingPool({ ...editingPool, ticket_types: updated });
                            }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-colors"
                            title="Hapus tipe tiket"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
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
                      onChange={(e) => setEditingPool({ ...editingPool, image: e.target.value })}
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
                              const updated = [...(editingPool.gallery || [])];
                              updated[gIdx] = e.target.value;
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

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 shrink-0 bg-white">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowEditPoolModal(false)}>
                  Batal
                </Button>
                <Button type="submit" variant="default" size="sm" data-testid="save-edit-pool-btn">
                  Simpan Perubahan
                </Button>
              </div>
            </form>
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
