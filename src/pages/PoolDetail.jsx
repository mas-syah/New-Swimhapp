import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Star,
  MapPin,
  Clock,
  Ruler,
  Waves,
  Navigation,
  ChevronLeft,
  Calendar,
  Plus,
  Minus,
  Check,
  Copy,
} from "lucide-react";
import { api, formatRupiah, directionsUrl } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Reviews } from "@/components/Reviews";
import { toast } from "sonner";

export function PoolDetail() {
  const { pid } = useParams();
  const [pool, setPool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  // Booking Widget State
  const [selectedTicketType, setSelectedTicketType] = useState("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("");
  const [visitDate, setVisitDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Success Modal
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const fetchPool = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/pools/${pid}`);
      setPool(res.data);
      if (res.data.ticket_types && res.data.ticket_types.length > 0) {
        setSelectedTicketType(res.data.ticket_types[0].name);
      }
      if (res.data.time_slots && res.data.time_slots.length > 0) {
        setSelectedTimeSlot(res.data.time_slots[0]);
      }
    } catch (err) {
      console.error("Gagal memuat detail kolam", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPool();
  }, [pid]);

  const activeTicket = pool?.ticket_types?.find((t) => t.name === selectedTicketType);
  const unitPrice = activeTicket?.price || 0;
  const totalPrice = unitPrice * quantity;

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      toast.error("Nama pemesan wajib diisi");
      return;
    }
    if (!customerPhone.trim()) {
      toast.error("Nomor WhatsApp/telepon wajib diisi");
      return;
    }
    if (!visitDate) {
      toast.error("Pilih tanggal kedatangan");
      return;
    }

    try {
      setBookingLoading(true);
      const payload = {
        pool_id: pool.id,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        date: visitDate,
        time_slot: selectedTimeSlot,
        ticket_type: selectedTicketType,
        quantity,
      };

      const res = await api.post("/bookings", payload);
      setConfirmedBooking(res.data);
      setShowSuccessModal(true);
      toast.success("Tiket berhasil dipesan!");
    } catch (err) {
      console.error("Gagal memesan tiket", err);
      toast.error(err.response?.data?.detail || "Gagal membuat pesanan tiket");
    } finally {
      setBookingLoading(false);
    }
  };

  const copyCode = () => {
    const code = confirmedBooking?.code || confirmedBooking?.ticket_code;
    if (code) {
      navigator.clipboard.writeText(code);
      setCopiedCode(true);
      toast.success("Kode tiket disalin!");
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400 text-xs">
        Memuat detail kolam renang...
      </div>
    );
  }

  if (!pool) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-['Outfit'] text-2xl font-bold text-slate-800">
          Kolam renang tidak ditemukan
        </h2>
        <Link to="/pools">
          <Button variant="outline" size="sm">Kembali ke Direktori Kolam</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-4 space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/pools"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0B1320] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Direktori Kolam Renang</span>
        </Link>
      </div>

      {/* Main Container */}
      <div className="flex flex-col gap-6">
        {/* Info & Details */}
        <div className="space-y-6">
          <div className="rounded-xl overflow-hidden bg-white border border-slate-200/90 shadow-xs">
            {/* Main Image with Scrim */}
            <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
              {!imageError && pool.image ? (
                <img
                  src={pool.image}
                  alt={pool.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-400">
                  <Waves className="w-12 h-12 stroke-1 text-slate-600 mb-2" />
                  <span className="text-xs font-medium text-slate-400">{pool.name}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-white">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                    <span>{pool.city}</span>
                    {pool.length && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{pool.length}</span>
                      </>
                    )}
                    {pool.depth && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{pool.depth}</span>
                      </>
                    )}
                  </div>
                  <h1 className="font-['Outfit'] text-2xl sm:text-4xl font-bold text-white tracking-tight">
                    {pool.name}
                  </h1>
                  <p className="text-xs text-slate-300">
                    {pool.address || pool.city}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/20 text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-bold text-white tabular-nums">
                    {pool.rating ? pool.rating.toFixed(1) : "4.8"}
                  </span>
                  <span className="text-slate-300">
                    ({pool.review_count || 0} ulasan)
                  </span>
                </div>
              </div>
            </div>

            {/* Gallery Thumbnails */}
            {pool.gallery && pool.gallery.length > 0 && (
              <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2.5 overflow-x-auto">
                <div className="relative w-20 h-14 rounded-md overflow-hidden shrink-0 border border-slate-900">
                  <img src={pool.image} alt="Cover" className="w-full h-full object-cover" />
                </div>
                {pool.gallery.map((gUrl, idx) => (
                  <div key={idx} className="relative w-20 h-14 rounded-md overflow-hidden shrink-0 border border-slate-200 opacity-75 hover:opacity-100 transition-opacity">
                    <img src={gUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            {/* Content Details */}
            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="font-['Outfit'] font-bold text-base text-[#0B1320] mb-2">
                  Tentang Fasilitas Kolam
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {pool.description}
                </p>
              </div>

              {/* Specifications */}
              <div>
                <h4 className="font-['Outfit'] font-bold text-xs uppercase tracking-wider text-slate-400 mb-3">
                  Spesifikasi & Informasi Kolam
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
                    <div className="text-[10px] uppercase font-semibold text-slate-400">Panjang Lintasan</div>
                    <div className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">{pool.length || "25m"}</div>
                  </div>
                  <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
                    <div className="text-[10px] uppercase font-semibold text-slate-400">Kedalaman Air</div>
                    <div className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">{pool.depth || "1.2m - 2.0m"}</div>
                  </div>
                  <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
                    <div className="text-[10px] uppercase font-semibold text-slate-400">Jam Buka</div>
                    <div className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">{pool.open_hours || "06:00 - 21:00"}</div>
                  </div>
                </div>
              </div>

              {/* Facilities */}
              {pool.facilities && pool.facilities.length > 0 && (
                <div>
                  <h4 className="font-['Outfit'] font-bold text-xs uppercase tracking-wider text-slate-400 mb-2.5">
                    Fasilitas Pendukung
                  </h4>
                  <div className="flex flex-wrap gap-2 text-xs text-slate-700">
                    {pool.facilities.map((fac, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-md bg-slate-100 font-medium text-slate-700 text-xs"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Address and Map link */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{pool.address}</span>
                </div>
                <a
                  href={directionsUrl({
                    lat: pool.lat,
                    lng: pool.lng,
                    address: pool.address,
                    name: pool.name,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-700 hover:underline flex items-center gap-1 shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Petunjuk Arah
                </a>
              </div>
            </div>
          </div>

          {/* Reviews Component */}
          <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
            <Reviews targetType="pool" targetId={pool.id} onReviewAdded={fetchPool} />
          </div>
        </div>

        {/* Booking Widget */}
        <div id="booking-section" className="w-full">
          <div
            className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/90 shadow-xs space-y-3.5"
            data-testid="pool-booking-widget"
          >
            <div className="pb-2.5 border-b border-slate-100">
              <h3 className="font-['Outfit'] font-bold text-base text-[#0B1320]">
                Pesan Tiket Masuk
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Konfirmasi digital otomatis instan</p>
            </div>

            <form onSubmit={handleBooking} className="space-y-3">
              {/* Ticket Type Selector */}
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  Tipe Tiket
                </label>
                <div className={`grid gap-1.5 ${(pool.ticket_types || []).length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                  {(pool.ticket_types || []).map((tt) => (
                    <button
                      type="button"
                      key={tt.name}
                      onClick={() => setSelectedTicketType(tt.name)}
                      className={`p-2 rounded-lg border text-left flex items-center justify-between transition-colors ${
                        selectedTicketType === tt.name
                          ? "border-[#0B1320] bg-slate-50 shadow-xs ring-1 ring-[#0B1320]"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                      data-testid={`ticket-type-${tt.name.toLowerCase()}`}
                    >
                      <span className="text-[11px] font-medium text-slate-800 truncate pr-1">{tt.name}</span>
                      <span className="font-['Outfit'] font-bold text-xs text-[#0B1320] tabular-nums shrink-0">
                        {formatRupiah(tt.price)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Input & Time Slot in 2-col compact row */}
              <div className={`grid gap-2 ${pool.time_slots && pool.time_slots.length > 0 ? "grid-cols-2" : "grid-cols-1"}`}>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Tanggal Kunjungan
                  </label>
                  <Input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    required
                    className="h-8.5 text-xs border-slate-200 px-2.5"
                    data-testid="booking-date-input"
                  />
                </div>

                {/* Time Slot Selector */}
                {pool.time_slots && pool.time_slots.length > 0 && (
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Sesi Waktu
                    </label>
                    <select
                      value={selectedTimeSlot}
                      onChange={(e) => setSelectedTimeSlot(e.target.value)}
                      className="w-full h-8.5 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none"
                      data-testid="booking-timeslot-select"
                    >
                      {pool.time_slots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Ticket Quantity Counter */}
              <div>
                <div className="flex items-center justify-between py-1.5 px-3 rounded-lg border border-slate-200 bg-slate-50/70">
                  <span className="text-[11px] font-semibold text-slate-700">Jumlah Pengunjung</span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      data-testid="decrease-qty-btn"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-['Outfit'] font-bold text-xs text-slate-900 w-5 text-center tabular-nums" data-testid="qty-counter">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100"
                      data-testid="increase-qty-btn"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Customer Info in 2-col compact row */}
              <div className="pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Nama Pemesan
                    </label>
                    <Input
                      placeholder="Nama lengkap..."
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      className="h-8.5 text-xs border-slate-200 px-2.5"
                      data-testid="booking-name-input"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Nomor WhatsApp
                    </label>
                    <Input
                      placeholder="0812xxxxxxx"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                      className="h-8.5 text-xs border-slate-200 px-2.5"
                      data-testid="booking-phone-input"
                    />
                  </div>
                </div>
              </div>

              {/* Summary and Submit */}
              <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">Total Pembayaran:</span>
                  <span className="font-['Outfit'] font-bold text-base sm:text-lg text-[#0B1320] tabular-nums" data-testid="total-price">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>

                <Button
                  type="submit"
                  variant="navy"
                  disabled={bookingLoading}
                  className="w-full h-9 rounded-lg text-xs font-semibold"
                  data-testid="submit-booking-btn"
                >
                  {bookingLoading ? "Memproses..." : "Konfirmasi & Dapatkan Tiket"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle className="font-['Outfit'] text-xl font-bold text-center text-[#0B1320]">
              Pemesanan Tiket Berhasil!
            </DialogTitle>
            <DialogDescription className="text-center text-xs text-slate-500">
              Simpan kode tiket berikut atau tunjukkan saat tiba di lokasi.
            </DialogDescription>
          </DialogHeader>

          {confirmedBooking && (
            <div className="space-y-4 py-2">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Kode E-Tiket Anda
                </span>
                <div
                  className="font-mono text-2xl font-bold tracking-widest text-[#0B1320]"
                  data-testid="ticket-code-value"
                >
                  {confirmedBooking.code || confirmedBooking.ticket_code}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyCode}
                  className="h-7 text-[11px] gap-1 mx-auto mt-1 border-slate-300"
                >
                  {copiedCode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode ? "Tersalin!" : "Salin Kode"}</span>
                </Button>
              </div>

              <div className="text-xs space-y-2 border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tempat:</span>
                  <span className="font-semibold text-slate-800">{pool.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pemesan:</span>
                  <span className="font-semibold text-slate-800">{confirmedBooking.customer_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tanggal:</span>
                  <span className="font-semibold text-slate-800">{confirmedBooking.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Jumlah:</span>
                  <span className="font-semibold text-slate-800">{confirmedBooking.quantity} orang ({confirmedBooking.ticket_type})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Biaya:</span>
                  <span className="font-bold text-[#0B1320]">{formatRupiah(confirmedBooking.total_price)}</span>
                </div>
              </div>

              <div className="pt-2">
                <Link to={`/check-ticket?code=${confirmedBooking.code || confirmedBooking.ticket_code}`}>
                  <Button variant="navy" className="w-full h-9 rounded-md text-xs font-semibold">
                    Cek Status Tiket Saya
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Mobile Sticky Booking Bar */}
      <div className="lg:hidden fixed bottom-14 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-500 font-medium block">Mulai dari</span>
          <span className="font-['Outfit'] font-bold text-sm text-[#0B1320] tabular-nums">
            {formatRupiah(totalPrice || 0)}
          </span>
        </div>
        <Button
          type="button"
          onClick={() => {
            const el = document.getElementById("booking-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }}
          variant="navy"
          className="h-9 px-4 text-xs font-semibold rounded-lg shadow-xs"
          data-testid="mobile-sticky-book-btn"
        >
          Pesan Tiket Sekarang
        </Button>
      </div>
    </div>
  );
}
