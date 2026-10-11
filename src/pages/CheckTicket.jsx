import React, { useState, useEffect, useRef, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  Ticket,
  AlertCircle,
  Clock,
  Calendar,
  User,
  Phone,
  ArrowRight,
  RotateCcw,
  Copy,
  Check,
  ExternalLink,
  X,
  MapPin,
  QrCode,
  Waves,
  Printer,
  Sparkles,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { api, formatRupiah, directionsUrl } from "@/lib/apiClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export function CheckTicket() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const [ticketCode, setTicketCode] = useState(initialCode);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isEmptyError, setIsEmptyError] = useState(false);
  const inputRef = useRef(null);
  const ticketCardRef = useRef(null);

  // Pools dictionary to enrich tickets with photos & address info
  const [poolsMap, setPoolsMap] = useState({});

  useEffect(() => {
    api
      .get("/pools")
      .then((res) => {
        const map = {};
        (res.data || []).forEach((p) => {
          map[p.id] = p;
        });
        setPoolsMap(map);
      })
      .catch((err) => console.warn("Gagal memuat info kolam:", err));
  }, []);

  // User Authentication & Ticket History
  const { user, openAuthModal } = useAuth();
  const [userBookings, setUserBookings] = useState([]);
  const [loadingUserBookings, setLoadingUserBookings] = useState(false);
  const [copiedTicketId, setCopiedTicketId] = useState(null);
  const [activeTabFilter, setActiveTabFilter] = useState("all"); // 'all' | 'active' | 'completed'

  const fetchUserBookings = async () => {
    try {
      setLoadingUserBookings(true);
      let list = [];

      if (user) {
        const res = await api.get("/bookings", {
          params: { user_id: user.uid, user_email: user.email },
        });
        list = res.data || [];
      }

      // Always combine with local storage bookings so no booked tickets are lost
      try {
        const local = JSON.parse(
          localStorage.getItem("swimhub_local_bookings") || "[]"
        );
        const existingIds = new Set(list.map((b) => b.id));
        const userEmailLower = (user?.email || "").toLowerCase();
        const userNameLower = (user?.displayName || "").toLowerCase();

        const matchingLocal = local.filter((b) => {
          if (existingIds.has(b.id)) return false;
          // If logged in, match by user credentials or include local ones from recent session
          if (user) {
            const matchId = b.user_id && b.user_id === user.uid;
            const matchEmail =
              b.user_email && b.user_email.toLowerCase() === userEmailLower;
            const matchCustomerPhone =
              b.customer_phone && b.customer_phone === user.email;
            const matchCustomerName =
              userNameLower &&
              b.customer_name &&
              b.customer_name.toLowerCase() === userNameLower;

            return (
              matchId ||
              matchEmail ||
              matchCustomerPhone ||
              matchCustomerName ||
              !b.user_id // Include unassigned local bookings from current browser
            );
          }
          // If not logged in, include all local bookings
          return true;
        });

        list = [...list, ...matchingLocal];
      } catch (e) {
        console.warn("Local storage check error:", e);
      }

      // Deduplicate by code
      const seenCodes = new Set();
      const deduped = [];
      for (const item of list) {
        const c = item.code || item.ticket_code;
        if (c && !seenCodes.has(c)) {
          seenCodes.add(c);
          deduped.push(item);
        }
      }

      deduped.sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      );
      setUserBookings(deduped);
    } catch (err) {
      console.warn("Gagal memuat tiket pengguna:", err);
    } finally {
      setLoadingUserBookings(false);
    }
  };

  useEffect(() => {
    fetchUserBookings();
  }, [user]);

  const handleCopyCode = (code, id) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedTicketId(id);
    toast.success(`Kode tiket ${code} berhasil disalin!`);
    setTimeout(() => setCopiedTicketId(null), 2000);
  };

  const handleSelectTicket = (t) => {
    const code = t.code || t.ticket_code;
    if (code) {
      setTicketCode(code);
      setSearchParams({ code });
      verifyTicket(code);
      setTimeout(() => {
        ticketCardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  };

  const verifyTicket = async (codeToSearch) => {
    const code = (codeToSearch || ticketCode).trim().toUpperCase();
    if (!code) return;

    try {
      setLoading(true);
      setErrorMsg("");
      setSearched(true);
      const res = await api.get(`/bookings/${code}`);
      setBooking(res.data);
    } catch (err) {
      setBooking(null);
      setErrorMsg(
        err.response?.data?.detail ||
          "Tiket tidak ditemukan. Pastikan kode tiket sudah sesuai (contoh: TKT-XXXXXX)."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      verifyTicket(initialCode);
    }
  }, [initialCode]);

  const handleSearch = (e) => {
    e.preventDefault();
    const cleanCode = ticketCode.trim();
    if (!cleanCode) {
      setIsEmptyError(true);
      setBooking(null);
      setErrorMsg(
        "Kolom kode tiket masih kosong. Silakan masukkan kode tiket terlebih dahulu."
      );
      setSearched(true);
      toast.error("Silakan masukkan kode tiket terlebih dahulu.");
      inputRef.current?.focus();
      return;
    }
    setIsEmptyError(false);
    setErrorMsg("");
    setSearchParams({ code: cleanCode.toUpperCase() });
    verifyTicket(cleanCode);
  };

  const handlePrint = () => {
    window.print();
  };

  // Filtered list of user tickets based on tab
  const filteredBookings = useMemo(() => {
    if (activeTabFilter === "active") {
      return userBookings.filter((b) => b.status === "confirmed");
    }
    if (activeTabFilter === "completed") {
      return userBookings.filter(
        (b) => b.status === "checked_in" || b.status === "cancelled"
      );
    }
    return userBookings;
  }, [userBookings, activeTabFilter]);

  const activeCount = userBookings.filter((b) => b.status === "confirmed").length;
  const completedCount = userBookings.filter(
    (b) => b.status === "checked_in" || b.status === "cancelled"
  ).length;

  const statusBadge = (status, onDark = false) => {
    if (onDark) {
      switch (status) {
        case "confirmed":
          return (
            <span className="text-xs font-extrabold text-[#D4FF00] bg-white/10 px-3 py-1 rounded-full border border-white/20 inline-flex items-center gap-1.5 backdrop-blur-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF00] animate-pulse" />
              Valid & Aktif
            </span>
          );
        case "checked_in":
          return (
            <span className="text-xs font-semibold text-white/80 bg-white/10 px-3 py-1 rounded-full border border-white/20 inline-flex items-center gap-1.5 backdrop-blur-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              Sudah Digunakan
            </span>
          );
        case "cancelled":
          return (
            <span className="text-xs font-bold text-rose-300 bg-rose-500/20 px-3 py-1 rounded-full border border-rose-300/30 inline-flex items-center gap-1.5 backdrop-blur-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              Dibatalkan
            </span>
          );
        default:
          return (
            <span className="text-xs font-semibold text-white/80">{status}</span>
          );
      }
    }

    switch (status) {
      case "confirmed":
        return (
          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 inline-flex items-center gap-1.5 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Valid & Aktif</span>
          </span>
        );
      case "checked_in":
        return (
          <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span>Sudah Digunakan</span>
          </span>
        );
      case "cancelled":
        return (
          <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Dibatalkan</span>
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 md:px-8 pt-6 sm:pt-8 pb-32 sm:pb-36 space-y-8">
      {/* 1. Header Hero with SwimHub Signature Style */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-[#0B2A6F] text-xs font-bold shadow-2xs mb-1">
          <Waves className="w-3.5 h-3.5 text-[#0284C7]" />
          <span>Portal E-Tiket Resmi SwimHub</span>
        </div>
        <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0B2A6F] tracking-tight">
          Cek & Verifikasi Tiket Renang
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
          Masukkan kode booking unik Anda untuk memeriksa status tiket, melihat
          jadwal kunjungan, dan mengakses barcode loket masuk kolam renang.
        </p>
      </div>

      {/* 2. Search & Verification Bar */}
      <div className="space-y-3 max-w-2xl mx-auto">
        <form
          onSubmit={handleSearch}
          className="p-2 sm:p-2.5 bg-white rounded-[24px] sm:rounded-[28px] border border-slate-200/90 shadow-[0_12px_32px_rgba(11,42,111,0.06)] flex flex-col sm:flex-row gap-2 transition-all hover:border-[#0B2A6F]/30"
          data-testid="check-ticket-form"
        >
          <div className="flex-1 relative flex items-center">
            <Search className="w-4 h-4 text-[#0B2A6F]/60 absolute left-4 pointer-events-none" />
            <Input
              ref={inputRef}
              placeholder="Contoh: TKT-A8B9C0"
              value={ticketCode}
              onChange={(e) => {
                setTicketCode(e.target.value.toUpperCase());
                if (isEmptyError) setIsEmptyError(false);
              }}
              className={`pl-11 pr-10 h-12 uppercase tracking-wider font-mono font-bold text-[#0B2A6F] text-xs sm:text-sm rounded-full transition-all border-0 shadow-none focus-visible:ring-0 ${
                isEmptyError
                  ? "bg-rose-50/70 ring-2 ring-rose-200"
                  : "bg-slate-50/80 focus:bg-white"
              }`}
              data-testid="ticket-code-input"
            />
            {ticketCode && (
              <button
                type="button"
                onClick={() => {
                  setTicketCode("");
                  inputRef.current?.focus();
                }}
                className="absolute right-3.5 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
                title="Hapus teks"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="h-12 px-7 rounded-full text-xs sm:text-sm font-bold bg-[#0B2A6F] hover:bg-[#123DA0] text-white shadow-[0_8px_20px_rgba(11,42,111,0.22)] shrink-0 cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-2"
            data-testid="check-ticket-submit-btn"
          >
            {loading ? (
              <>
                <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                <span>Memeriksa...</span>
              </>
            ) : (
              <>
                <QrCode className="w-4 h-4 text-[#D4FF00]" />
                <span>Verifikasi Tiket</span>
              </>
            )}
          </Button>
        </form>

        {/* Quick Ticket Shortcuts Chips */}
        {userBookings.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto py-1 px-1 [scrollbar-width:none]">
            <span className="text-[11px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
              <Ticket className="w-3 h-3 text-[#0284C7]" />
              <span>Tiket Anda:</span>
            </span>
            {userBookings.map((t) => {
              const c = t.code || t.ticket_code;
              const isSelected =
                booking &&
                (booking.code === c || booking.ticket_code === c);

              return (
                <button
                  key={t.id || c}
                  type="button"
                  onClick={() => {
                    setTicketCode(c);
                    setSearchParams({ code: c });
                    verifyTicket(c);
                  }}
                  className={`px-3 py-1.5 rounded-full font-mono text-[11px] font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                    isSelected
                      ? "bg-[#0B2A6F] text-[#D4FF00] border border-[#0B2A6F] ring-2 ring-blue-200"
                      : "bg-white hover:bg-blue-50 text-[#0B2A6F] border border-slate-200 hover:border-blue-200"
                  }`}
                  title={`Buka tiket ${c} - ${t.pool_name}`}
                >
                  <span>{c}</span>
                  <span
                    className={`font-sans font-normal truncate max-w-[90px] ${
                      isSelected ? "text-white/80" : "text-slate-400"
                    }`}
                  >
                    ({t.pool_name?.split(" ")[0]})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Result States */}

      {/* Skeleton Loading State */}
      {loading && (
        <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-[28px] bg-white border border-slate-200/90 shadow-sm space-y-4 animate-pulse">
          <div className="flex justify-between items-center">
            <div className="h-6 w-48 bg-slate-200 rounded-lg animate-shimmer" />
            <div className="h-6 w-24 bg-slate-200 rounded-full" />
          </div>
          <div className="h-24 w-full bg-slate-100 rounded-2xl" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="h-16 bg-slate-100 rounded-xl" />
            <div className="h-16 bg-slate-100 rounded-xl" />
          </div>
        </div>
      )}

      {/* Fallback 1: Input Kosong */}
      {!loading && isEmptyError && (
        <div
          className="max-w-2xl mx-auto p-5 sm:p-6 rounded-[28px] bg-amber-50/90 border border-amber-200/90 text-left space-y-3 shadow-xs animate-in fade-in"
          data-testid="ticket-empty-fallback"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 text-amber-600" />
            </div>
            <div className="space-y-0.5">
              <h3 className="font-extrabold text-sm text-amber-950 font-['Plus_Jakarta_Sans']">
                Kode Tiket Belum Dimasukkan
              </h3>
              <p className="text-xs text-amber-800 leading-relaxed">
                Silakan ketik atau tempelkan kode booking unik tiket renang Anda
                (contoh:{" "}
                <strong className="font-mono font-bold text-amber-950">
                  TKT-XXXXXX
                </strong>
                ).
              </p>
            </div>
          </div>
          <div className="bg-white/80 p-3 rounded-2xl border border-amber-200/60 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>Di mana menemukan kode tiket?</span>
            <span className="font-bold text-amber-800 text-[11px]">
              Periksa daftar tiket Anda di bawah atau riwayat konfirmasi pemesanan
            </span>
          </div>
        </div>
      )}

      {/* Fallback 2: Tiket Tidak Ditemukan */}
      {!loading && !isEmptyError && errorMsg && (
        <div
          className="max-w-2xl mx-auto p-6 sm:p-7 rounded-[28px] bg-rose-50/90 border border-rose-200 text-center space-y-3 shadow-xs animate-in fade-in"
          data-testid="ticket-not-found"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto shadow-2xs">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-rose-950 font-['Plus_Jakarta_Sans']">
            {errorMsg}
          </h3>
          <p className="text-xs text-rose-700 max-w-md mx-auto leading-relaxed">
            Periksa kembali penulisan huruf & angka kode tiket. Jika Anda sudah
            memesan saat login, tiket dapat dipilih langsung dari daftar tiket
            di bawah.
          </p>
          <div className="pt-2 flex justify-center gap-2">
            <Link to="/pools">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full text-xs font-bold border-rose-200 hover:bg-rose-100/50 text-rose-900"
              >
                Jelajahi Kolam Renang
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* 4. SINGLE VERIFIED TICKET CARD (E-TICKET GATE PASS) */}
      {!loading && booking && (
        <div
          ref={ticketCardRef}
          className="max-w-2xl mx-auto rounded-[28px] bg-white border border-slate-200/90 shadow-[0_20px_48px_rgba(11,42,111,0.08)] overflow-hidden transition-all animate-in fade-in"
          data-testid="ticket-details-card"
        >
          {/* Top Banner (Navy SwimHub Identity) */}
          <div className="bg-gradient-to-r from-[#0B2A6F] via-[#0E3589] to-[#0B2A6F] p-5 sm:p-6 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest text-[#D4FF00] font-extrabold flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF00]" />
                  <span>E-Tiket Resmi Terverifikasi</span>
                </span>
              </div>
              <h2 className="font-['Plus_Jakarta_Sans'] text-xl sm:text-2xl font-extrabold text-white leading-tight">
                {booking.pool_name}
              </h2>
              {poolsMap[booking.pool_id]?.city && (
                <div className="flex items-center gap-1.5 text-xs text-slate-200">
                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>
                    {poolsMap[booking.pool_id]?.city}
                    {poolsMap[booking.pool_id]?.address
                      ? ` • ${poolsMap[booking.pool_id]?.address}`
                      : ""}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {statusBadge(booking.status, true)}
              <button
                type="button"
                onClick={() => {
                  setBooking(null);
                  setTicketCode("");
                  setSearchParams({});
                }}
                className="p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Tutup tiket ini"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Ticket Code & QR Gate Pass Mockup Section */}
          <div className="p-5 sm:p-6 bg-gradient-to-r from-blue-50/60 via-slate-50 to-blue-50/60 border-b border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
            <div className="space-y-1.5">
              <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block">
                Kode Booking E-Tiket
              </span>
              <div className="flex items-center gap-2.5 justify-center sm:justify-start">
                <span className="font-mono text-2xl sm:text-3xl font-black tracking-wider text-[#0B2A6F]">
                  {booking.code || booking.ticket_code}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyCode(
                      booking.code || booking.ticket_code,
                      "main-detail"
                    )
                  }
                  className="p-2 rounded-full hover:bg-blue-100 text-[#0B2A6F] bg-white border border-slate-200 shadow-2xs transition-all cursor-pointer active:scale-95"
                  title="Salin kode tiket"
                >
                  {copiedTicketId === "main-detail" ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed">
                Tunjukkan kode atau QR ini ke petugas loket pintu masuk saat
                tiba di lokasi.
              </p>
            </div>

            {/* Real Scannable Gate Pass QR Code */}
            <div className="flex flex-col items-center gap-1.5 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs shrink-0">
              <div className="bg-white p-1 rounded-xl">
                <QRCodeSVG
                  value={booking.code || booking.ticket_code || "SWIMHUB-TICKET"}
                  size={104}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-[#0B2A6F]">
                Scan di Loket
              </span>
            </div>
          </div>

          {/* Body Details */}
          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-3.5 rounded-[20px] bg-slate-50 border border-slate-100">
                <div className="w-9 h-9 rounded-full bg-blue-100 text-[#0B2A6F] flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 text-[#0B2A6F]" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Tanggal Kunjungan
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800">
                    {booking.date}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-[20px] bg-slate-50 border border-slate-100">
                <div className="w-9 h-9 rounded-full bg-blue-100 text-[#0B2A6F] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-[#0B2A6F]" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Sesi Kunjungan
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800">
                    {booking.time_slot &&
                    booking.time_slot !== "Bebas Jam Buka"
                      ? booking.time_slot
                      : "Bebas Jam Buka (All Day)"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-[20px] bg-slate-50 border border-slate-100">
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Nama Pemesan
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800">
                    {booking.customer_name}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-[20px] bg-slate-50 border border-slate-100">
                <div className="w-9 h-9 rounded-full bg-sky-100 text-sky-800 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Nomor WhatsApp
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800">
                    {booking.customer_phone}
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="pt-4 border-t border-slate-100 space-y-3.5">
              {booking.items && booking.items.length > 0 ? (
                <div className="space-y-1.5 p-3.5 rounded-[20px] bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="font-bold text-slate-700">
                      Rincian Tiket:
                    </span>
                    {booking.day_type && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          booking.day_type === "weekend"
                            ? "bg-amber-100 text-amber-900 border border-amber-200"
                            : "bg-blue-50 text-blue-700 border border-blue-100"
                        }`}
                      >
                        {booking.day_type === "weekend"
                          ? "Tarif Weekend"
                          : "Tarif Weekday"}
                      </span>
                    )}
                  </div>
                  {booking.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center text-xs text-slate-700 py-0.5"
                    >
                      <span>
                        {item.quantity}× Tiket {item.ticket_type || item.name} (@{" "}
                        {formatRupiah(item.unit_price)})
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatRupiah(item.total_price)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-[20px] bg-slate-50 border border-slate-100 flex items-center justify-between text-xs text-slate-700">
                  <span>
                    {booking.ticket_type} × {booking.quantity} orang
                  </span>
                  {booking.day_type && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        booking.day_type === "weekend"
                          ? "bg-amber-100 text-amber-900 border border-amber-200"
                          : "bg-blue-50 text-blue-700 border border-blue-100"
                      }`}
                    >
                      {booking.day_type === "weekend"
                        ? "Tarif Weekend"
                        : "Tarif Weekday"}
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Total Pembayaran ({booking.quantity} Orang)
                  </div>
                  <div className="font-['Plus_Jakarta_Sans'] font-extrabold text-2xl text-[#0B2A6F] tabular-nums">
                    {formatRupiah(booking.total_price)}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handlePrint}
                    className="rounded-full gap-1.5 text-xs font-bold border-slate-200 hover:bg-slate-50 h-10 px-4 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#0B2A6F]" />
                    <span>Cetak E-Tiket</span>
                  </Button>

                  <a
                    href={directionsUrl({ name: booking.pool_name })}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full gap-1.5 text-xs font-bold border-slate-200 hover:bg-slate-50 h-10 px-4 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#0B2A6F]" />
                      <span>Petunjuk Arah</span>
                    </Button>
                  </a>

                  {booking.pool_id && (
                    <Link to={`/pools/${booking.pool_id}`}>
                      <Button
                        size="sm"
                        className="rounded-full gap-1.5 text-xs font-bold h-10 px-4 bg-[#0B2A6F] hover:bg-[#123DA0] text-white shadow-sm cursor-pointer"
                      >
                        <span>Lihat Kolam</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#D4FF00]" />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. USER TICKETS SECTION ("Tiket Saya") */}
      <section
        className="pt-8 border-t border-slate-200/90 space-y-5"
        data-testid="user-tickets-section"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 text-[#0B2A6F] flex items-center justify-center font-bold shadow-2xs">
              <Ticket className="w-5 h-5 text-[#0284C7]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-['Plus_Jakarta_Sans'] text-lg sm:text-xl font-extrabold text-[#0B2A6F]">
                  Tiket Saya
                </h2>
                {userBookings.length > 0 && (
                  <span className="text-xs font-extrabold bg-blue-100/70 text-[#0B2A6F] px-2.5 py-0.5 rounded-full">
                    {userBookings.length}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {user ? (
                  <span>
                    Terhubung ke akun:{" "}
                    <strong className="text-slate-700">
                      {user.email || user.displayName}
                    </strong>
                  </span>
                ) : (
                  <span>
                    Daftar e-tiket yang tersimpan di perangkat ini & akun Anda.
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={fetchUserBookings}
              disabled={loadingUserBookings}
              className="h-9 px-3.5 rounded-full text-xs font-bold border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer gap-1.5"
              title="Perbarui daftar tiket"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 ${
                  loadingUserBookings ? "animate-spin text-[#0B2A6F]" : ""
                }`}
              />
              <span>Muat Ulang</span>
            </Button>
          </div>
        </div>

        {/* Filter Tabs when tickets exist */}
        {userBookings.length > 0 && (
          <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-2xl w-fit">
            <button
              type="button"
              onClick={() => setActiveTabFilter("all")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTabFilter === "all"
                  ? "bg-white text-[#0B2A6F] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Semua ({userBookings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTabFilter("active")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTabFilter === "active"
                  ? "bg-white text-emerald-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Valid & Aktif ({activeCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTabFilter("completed")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTabFilter === "completed"
                  ? "bg-white text-slate-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Riwayat / Selesai ({completedCount})
            </button>
          </div>
        )}

        {/* Not Logged In State: SwimHub Member Sync Banner */}
        {!user && (
          <div className="rounded-[28px] bg-gradient-to-br from-[#0B2A6F] via-[#0E3589] to-[#123DA0] text-white p-6 sm:p-8 shadow-[0_20px_40px_rgba(11,42,111,0.16)] relative overflow-hidden space-y-5">
            {/* Ambient water glow accent */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-[#2EC4B6]/20 to-[#8FC3E8]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#D4FF00] text-[11px] font-extrabold uppercase tracking-wider backdrop-blur-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4FF00]" />
                  <span>Fitur Anggota SwimHub</span>
                </div>
                <h3 className="font-['Plus_Jakarta_Sans'] text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  Sinkronkan & Simpan Semua E-Tiket Anda
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  Masuk dengan akun Google untuk melihat seluruh riwayat tiket yang
                  pernah Anda pesan secara otomatis di semua perangkat tanpa perlu
                  mengetik atau mengingat kode manual.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-white/90">
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#D4FF00]" />
                    <span>Akses instan di loket</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#D4FF00]" />
                    <span>Tersimpan aman di Cloud</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#D4FF00]" />
                    <span>1-Klik Google Sign-In</span>
                  </span>
                </div>
              </div>

              <div className="shrink-0 w-full sm:w-auto">
                <Button
                  type="button"
                  onClick={() => openAuthModal()}
                  className="w-full sm:w-auto h-12 px-7 rounded-full text-sm font-bold bg-white hover:bg-slate-100 text-[#0F172A] shadow-xl hover:shadow-2xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-3"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Masuk dengan Google</span>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* User Bookings Cards Display */}
        <div>
          {loadingUserBookings ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-[24px] bg-slate-100 animate-shimmer"
                />
              ))}
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="p-8 text-center rounded-[28px] bg-white border border-slate-200/90 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0B2A6F] flex items-center justify-center mx-auto shadow-xs">
                <Ticket className="w-6 h-6 text-[#0284C7]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-base text-[#0B2A6F]">
                  {user
                    ? "Belum Ada Tiket yang Dipesan"
                    : "Belum Ada Tiket di Browser Ini"}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  {user
                    ? `Tidak ada tiket ditemukan untuk akun ${user.email}. Pilih kolam renang favorit Anda untuk mulai memesan tiket.`
                    : "Pesan tiket kolam renang pertama Anda sekarang atau login dengan Google jika sebelumnya telah memesan."}
                </p>
              </div>
              <Link to="/pools">
                <Button
                  size="sm"
                  className="rounded-full text-xs font-bold px-6 h-10 mt-2 bg-[#0B2A6F] hover:bg-[#123DA0] text-white shadow-sm cursor-pointer"
                >
                  <span>Cari Kolam & Pesan Tiket</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D4FF00]" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4" data-testid="user-bookings-list">
              {filteredBookings.map((t) => {
                const code = t.code || t.ticket_code;
                const isCurrent =
                  booking &&
                  (booking.code === code || booking.ticket_code === code);
                const isCopied = copiedTicketId === t.id;
                const poolInfo = poolsMap[t.pool_id];

                return (
                  <div
                    key={t.id || code}
                    className={`group relative bg-white rounded-[24px] border transition-all duration-300 overflow-hidden ${
                      isCurrent
                        ? "border-[#0B2A6F] ring-2 ring-[#0B2A6F]/20 shadow-[0_20px_44px_rgba(11,42,111,0.14)]"
                        : "border-slate-200/90 shadow-[0_10px_28px_rgba(11,42,111,0.06)] hover:shadow-[0_20px_44px_rgba(11,42,111,0.12)] hover:border-[#0B2A6F]/30 hover:-translate-y-0.5"
                    }`}
                    data-testid={`user-ticket-card-${code}`}
                  >
                    {/* Top Header Strip */}
                    <div className="px-5 py-3.5 bg-gradient-to-r from-slate-50 via-blue-50/20 to-slate-50 border-b border-slate-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-2 h-2 rounded-full bg-[#0284C7] shrink-0" />
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0B2A6F] font-['Plus_Jakarta_Sans']">
                          E-Tiket SwimHub
                        </span>
                        <span className="text-slate-300 text-xs">•</span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {new Date(t.created_at || Date.now()).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </span>
                      </div>
                      <div>{statusBadge(t.status, false)}</div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 sm:p-6 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                          <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-base sm:text-lg text-[#0B2A6F] group-hover:text-[#0284C7] transition-colors leading-snug line-clamp-1">
                            {t.pool_name}
                          </h3>
                          {poolInfo?.city && (
                            <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{poolInfo.city}</span>
                            </p>
                          )}
                        </div>

                        {/* QR Icon preview badge */}
                        <div className="shrink-0 p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600">
                          <QrCode className="w-5 h-5 text-[#0B2A6F]" />
                        </div>
                      </div>

                      {/* Information Chips */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="h-8 px-3 rounded-full bg-slate-50 border border-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 shadow-2xs">
                          <Calendar className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                          <span>{t.date}</span>
                        </div>
                        <div className="h-8 px-3 rounded-full bg-slate-50 border border-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 shadow-2xs">
                          <Clock className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                          <span>
                            {t.time_slot && t.time_slot !== "Bebas Jam Buka"
                              ? t.time_slot
                              : "Bebas Jam Buka"}
                          </span>
                        </div>
                        <div className="h-8 px-3 rounded-full bg-blue-50/70 border border-blue-100/80 text-[#0B2A6F] text-xs font-bold flex items-center gap-1.5">
                          <Ticket className="w-3.5 h-3.5 text-[#0B2A6F] shrink-0" />
                          <span>
                            {t.quantity} Tiket ({t.ticket_type})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Perforated Divider (Clean dashed separation without clipped borders) */}
                    <div className="relative border-t-2 border-dashed border-slate-200/90 mx-5" />

                    {/* Bottom Actions & Price */}
                    <div className="p-5 pt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
                      <div className="flex items-center gap-4 flex-wrap">
                        {/* Copyable Code Badge */}
                        <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-2xs">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Kode:
                          </span>
                          <span className="font-mono font-black text-xs sm:text-sm text-[#0B2A6F] tracking-wider">
                            {code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(code, t.id)}
                            className="p-1 rounded-md text-slate-400 hover:text-[#0B2A6F] hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Salin kode tiket"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block leading-none mb-0.5">
                            Total Bayar:
                          </span>
                          <span className="font-['Plus_Jakarta_Sans'] font-extrabold text-base text-[#0B2A6F] tabular-nums">
                            {formatRupiah(t.total_price)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          onClick={() => handleSelectTicket(t)}
                          className={`h-10 px-5 rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-1.5 cursor-pointer shrink-0 ${
                            isCurrent
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20"
                              : "bg-[#0B2A6F] hover:bg-[#123DA0] text-white shadow-[0_6px_16px_rgba(11,42,111,0.22)]"
                          }`}
                        >
                          <span>
                            {isCurrent
                              ? "Sedang Ditampilkan ✓"
                              : "Buka Detail Tiket"}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#D4FF00]" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
