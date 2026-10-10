import React, { useState, useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Search, Ticket, AlertCircle, Clock, Calendar, User, Phone, ArrowRight, HelpCircle } from "lucide-react";
import { api, formatRupiah } from "@/lib/apiClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
      setErrorMsg(err.response?.data?.detail || "Tiket tidak ditemukan. Pastikan kode tiket benar.");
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
      setErrorMsg("Kolom kode tiket masih kosong. Silakan masukkan kode tiket terlebih dahulu.");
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

  const statusBadge = (status) => {
    switch (status) {
      case "confirmed":
        return <span className="text-xs font-extrabold text-[#D6FF57] bg-white/10 px-3 py-1 rounded-full border border-white/20">Valid & Active</span>;
      case "checked_in":
        return <span className="text-xs font-semibold text-white/80 bg-white/10 px-3 py-1 rounded-full border border-white/20">Checked-in</span>;
      case "cancelled":
        return <span className="text-xs font-bold text-rose-300 bg-rose-500/20 px-3 py-1 rounded-full border border-rose-300/30">Cancelled</span>;
      default:
        return <span className="text-xs font-semibold text-white/80">{status}</span>;
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto px-5 pt-8 pb-32 sm:pb-36 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-full bg-[#0B2A6F] text-white flex items-center justify-center mx-auto mb-2 shadow-[0_8px_20px_rgba(11,42,111,0.2)]">
          <Ticket className="w-6 h-6 text-[#D4FF00]" />
        </div>
        <h1 className="font-['Sora'] text-2xl sm:text-3xl font-extrabold text-[#0B2A6F]">
          Cek & Verifikasi Tiket
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
          Masukkan kode tiket atau booking voucher untuk memeriksa keaslian status akses kolam renang.
        </p>
      </div>

      {/* Code Input Form */}
      <form
        onSubmit={handleSearch}
        className="p-3 bg-white rounded-[24px] border border-slate-200 shadow-[0_12px_32px_rgba(11,42,111,0.06)] flex flex-col sm:flex-row gap-2.5"
        data-testid="check-ticket-form"
      >
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <Input
            ref={inputRef}
            placeholder="Contoh: TKT-A8B9C0"
            value={ticketCode}
            onChange={(e) => {
              setTicketCode(e.target.value.toUpperCase());
              if (isEmptyError) setIsEmptyError(false);
            }}
            className={`pl-11 h-12 uppercase tracking-wider font-extrabold text-[#0B2A6F] text-xs sm:text-sm rounded-full transition-all ${
              isEmptyError
                ? "border-rose-400 bg-rose-50/50 ring-2 ring-rose-200 focus:bg-white"
                : "border-slate-200 bg-slate-50 focus:bg-white"
            }`}
            data-testid="ticket-code-input"
          />
        </div>
        <Button
          type="submit"
          variant="navy"
          disabled={loading}
          className="h-12 px-7 rounded-full text-xs font-bold shadow-[0_10px_20px_rgba(11,42,111,0.2)] shrink-0 cursor-pointer"
          data-testid="check-ticket-submit-btn"
        >
          {loading ? "Memeriksa..." : "Verifikasi Tiket"}
        </Button>
      </form>

      {/* Result Display */}
      {loading && (
        <div className="py-12 text-center text-slate-500 text-xs font-semibold">
          Memverifikasi kode tiket...
        </div>
      )}

      {/* Fallback 1: Input Kosong */}
      {!loading && isEmptyError && (
        <div
          className="p-5 sm:p-6 rounded-[24px] bg-amber-50/90 border border-amber-200 text-left space-y-3 shadow-xs animate-in fade-in"
          data-testid="ticket-empty-fallback"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-amber-950 font-['Sora']">Kode Tiket Belum Dimasukkan</h3>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                Silakan ketik atau tempelkan kode booking unik tiket renang Anda (misal format: <strong className="font-mono font-bold text-amber-950">TKT-XXXXXX</strong>).
              </p>
            </div>
          </div>
          <div className="bg-white/80 p-3 rounded-xl border border-amber-200/60 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>Di mana saya menemukan kode tiket?</span>
            <span className="font-semibold text-amber-800 text-[11px]">Cek email reservasi atau struk tiket fisik Anda</span>
          </div>
        </div>
      )}

      {/* Fallback 2: Tiket Tidak Ditemukan */}
      {!loading && !isEmptyError && errorMsg && (
        <div className="p-6 rounded-[24px] bg-rose-50 border border-rose-200 text-center space-y-2 shadow-xs animate-in fade-in" data-testid="ticket-not-found">
          <AlertCircle className="w-7 h-7 text-rose-500 mx-auto" />
          <h3 className="font-bold text-sm text-rose-900">{errorMsg}</h3>
          <p className="text-xs text-rose-600">
            Periksa kembali penulisan kode atau hubungi pengelola jika tiket baru saja dipesan.
          </p>
        </div>
      )}

      {!loading && booking && (
        <div
          className="rounded-[28px] bg-white border border-slate-200 shadow-[0_20px_48px_rgba(11,42,111,0.08)] overflow-hidden transition-all animate-in fade-in"
          data-testid="ticket-details-card"
        >
          {/* Top Banner */}
          <div className="bg-[#0B2A6F] p-6 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-widest text-[#D4FF00] font-extrabold">
                Tiket Elektronik Resmi
              </span>
              <h2 className="font-['Sora'] text-xl font-extrabold text-white">
                {booking.pool_name}
              </h2>
            </div>
            <div>{statusBadge(booking.status)}</div>
          </div>

          {/* Ticket Code Section */}
          <div className="p-5 bg-sky-50/70 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                Kode Booking Tiket
              </span>
              <div className="font-mono text-2xl font-black tracking-wider text-[#0B2A6F] mt-0.5">
                {booking.code || booking.ticket_code}
              </div>
            </div>

            <div className="bg-white px-3.5 py-1.5 rounded-full border border-slate-200 text-xs font-mono font-bold text-slate-700 shadow-xs">
              Dipesan: {new Date(booking.created_at).toLocaleDateString("id-ID")}
            </div>
          </div>

          {/* Body Details */}
          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-3.5 rounded-[18px] bg-slate-50 border border-slate-100">
                <Calendar className="w-4 h-4 text-[#0B2A6F] shrink-0" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Tanggal Kunjungan</div>
                  <div className="text-xs font-extrabold text-slate-800">{booking.date}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-[18px] bg-slate-50 border border-slate-100">
                <Clock className="w-4 h-4 text-[#0B2A6F] shrink-0" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Sesi Kunjungan</div>
                  <div className="text-xs font-extrabold text-slate-800">
                    {booking.time_slot && booking.time_slot !== "Bebas Jam Buka"
                      ? booking.time_slot
                      : "Bebas Jam Buka (All Day)"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-[18px] bg-slate-50 border border-slate-100">
                <User className="w-4 h-4 text-[#0B2A6F] shrink-0" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Nama Pemesan</div>
                  <div className="text-xs font-extrabold text-slate-800">{booking.customer_name}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-[18px] bg-slate-50 border border-slate-100">
                <Phone className="w-4 h-4 text-[#0B2A6F] shrink-0" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Nomor Kontak</div>
                  <div className="text-xs font-extrabold text-slate-800">{booking.customer_phone}</div>
                </div>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              {booking.items && booking.items.length > 0 ? (
                <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="font-bold text-slate-700">Rincian Tiket:</span>
                    {booking.day_type && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        booking.day_type === "weekend" ? "bg-amber-100 text-amber-900 border border-amber-200" : "bg-blue-50 text-blue-700 border border-blue-100"
                      }`}>
                        {booking.day_type === "weekend" ? "Tarif Weekend" : "Tarif Weekday"}
                      </span>
                    )}
                  </div>
                  {booking.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs text-slate-700">
                      <span>{item.quantity}× Tiket {item.ticket_type || item.name} (@ {formatRupiah(item.unit_price)})</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{formatRupiah(item.total_price)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <span className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                    <span>{booking.ticket_type} × {booking.quantity} orang</span>
                    {booking.day_type && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        booking.day_type === "weekend" ? "bg-amber-100 text-amber-900 border border-amber-200" : "bg-blue-50 text-blue-700 border border-blue-100"
                      }`}>
                        {booking.day_type === "weekend" ? "Tarif Weekend" : "Tarif Weekday"}
                      </span>
                    )}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Total Pembayaran ({booking.quantity} Orang)</div>
                  <div className="font-['Plus_Jakarta_Sans'] font-extrabold text-xl text-[#0B2A6F] tabular-nums">
                    {formatRupiah(booking.total_price)}
                  </div>
                </div>

                <Link to={`/pools/${booking.pool_id}`}>
                  <Button variant="outline" size="sm" className="rounded-full gap-1.5 text-xs font-bold border-slate-200 hover:bg-slate-50">
                    <span>Lihat Fasilitas Kolam</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
