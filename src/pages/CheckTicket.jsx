import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Search, Ticket, AlertCircle, Clock, Calendar, User, Phone, ArrowRight } from "lucide-react";
import { api, formatRupiah } from "@/lib/apiClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function CheckTicket() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const [ticketCode, setTicketCode] = useState(initialCode);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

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
    if (!ticketCode.trim()) return;
    setSearchParams({ code: ticketCode.trim().toUpperCase() });
    verifyTicket(ticketCode.trim());
  };

  const statusBadge = (status) => {
    switch (status) {
      case "confirmed":
        return <span className="text-xs font-semibold text-emerald-400">Tiket Valid & Aktif</span>;
      case "checked_in":
        return <span className="text-xs font-semibold text-slate-300">Sudah Digunakan (Checked-in)</span>;
      case "cancelled":
        return <span className="text-xs font-semibold text-rose-400">Dibatalkan</span>;
      default:
        return <span className="text-xs font-semibold text-slate-300">{status}</span>;
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#0B1320] flex items-center justify-center mx-auto mb-2">
          <Ticket className="w-5 h-5 text-slate-700" />
        </div>
        <h1 className="font-['Outfit'] text-2xl sm:text-3xl font-bold text-[#0B1320]">
          Cek & Verifikasi E-Tiket
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
          Masukkan kode pemesanan tiket Anda untuk mengecek status validitas dan rincian kunjungan.
        </p>
      </div>

      {/* Code Input Form */}
      <form
        onSubmit={handleSearch}
        className="p-2 sm:p-2.5 bg-white rounded-xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row gap-2"
        data-testid="check-ticket-form"
      >
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Contoh: TKT-A8B9C0"
            value={ticketCode}
            onChange={(e) => setTicketCode(e.target.value.toUpperCase())}
            className="pl-10 h-10 uppercase tracking-wider font-semibold text-[#0B1320] text-xs sm:text-sm border-slate-200"
            data-testid="ticket-code-input"
          />
        </div>
        <Button
          type="submit"
          variant="navy"
          disabled={loading}
          className="h-10 px-6 rounded-lg text-xs font-medium shrink-0"
          data-testid="check-ticket-submit-btn"
        >
          {loading ? "Mengecek..." : "Periksa Tiket"}
        </Button>
      </form>

      {/* Result Display */}
      {loading && (
        <div className="py-12 text-center text-slate-400 text-xs">
          Sedang memverifikasi kode tiket...
        </div>
      )}

      {!loading && errorMsg && (
        <div className="p-5 rounded-xl bg-rose-50 border border-rose-200 text-center space-y-1.5" data-testid="ticket-not-found">
          <AlertCircle className="w-6 h-6 text-rose-500 mx-auto" />
          <h3 className="font-semibold text-xs text-rose-900">{errorMsg}</h3>
          <p className="text-[11px] text-rose-600">
            Periksa kembali penulisan kode atau hubungi admin bila tiket baru saja dipesan.
          </p>
        </div>
      )}

      {!loading && booking && (
        <div
          className="rounded-xl bg-white border border-slate-200/90 shadow-xs overflow-hidden transition-all animate-in fade-in"
          data-testid="ticket-details-card"
        >
          {/* Top Banner */}
          <div className="bg-[#0B1320] p-6 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-widest text-sky-400 font-semibold">
                E-Tiket Masuk Resmi
              </span>
              <h2 className="font-['Outfit'] text-xl font-bold text-white">
                {booking.pool_name}
              </h2>
            </div>
            <div>{statusBadge(booking.status)}</div>
          </div>

          {/* Ticket Code Section */}
          <div className="p-5 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">
                Kode Booking
              </span>
              <div className="font-mono text-2xl font-bold tracking-wider text-[#0B1320] mt-0.5">
                {booking.code}
              </div>
            </div>

            <div className="bg-white px-3 py-1.5 rounded-md border border-slate-200 text-xs font-mono text-slate-600">
              Dipesan: {new Date(booking.created_at).toLocaleDateString("id-ID")}
            </div>
          </div>

          {/* Body Details */}
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50/70 border border-slate-100">
                <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase font-medium text-slate-400">Tanggal Kunjungan</div>
                  <div className="text-xs font-semibold text-slate-800">{booking.date}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50/70 border border-slate-100">
                <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase font-medium text-slate-400">Sesi Kunjungan</div>
                  <div className="text-xs font-semibold text-slate-800">{booking.time_slot || "Bebas Sesuai Jam Buka"}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50/70 border border-slate-100">
                <User className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase font-medium text-slate-400">Nama Pemesan</div>
                  <div className="text-xs font-semibold text-slate-800">{booking.customer_name}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50/70 border border-slate-100">
                <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase font-medium text-slate-400">Nomor Kontak</div>
                  <div className="text-xs font-semibold text-slate-800">{booking.customer_phone}</div>
                </div>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500">
                  {booking.ticket_type} × {booking.quantity} orang
                </span>
                <div className="font-['Outfit'] font-bold text-xl text-[#0B1320] tabular-nums">
                  {formatRupiah(booking.total_price)}
                </div>
              </div>

              <Link to={`/pools/${booking.pool_id}`}>
                <Button variant="outline" size="sm" className="rounded-md gap-1 text-xs font-medium border-slate-200">
                  <span>Detail Kolam</span>
                  <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
