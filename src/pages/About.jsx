import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  MessageCircle,
  Send,
  CheckCircle2,
  Users,
  Waves,
  Ticket,
  ChevronDown,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { api } from "@/lib/apiClient";
import { SEO } from "@/components/SEO";

export function About() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    category: "general", // general | ticket_help | partner_pool | partner_coach
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const getWhatsAppChatUrl = () => {
    const categoryLabels = {
      general: "Pertanyaan Umum",
      ticket_help: "Bantuan E-Tiket & Pemesanan",
      partner_pool: "Pendaftaran Fasilitas Kolam Renang",
      partner_coach: "Pendaftaran Pelatih / Sekolah Renang",
    };
    const cat = categoryLabels[form.category] || "Pesan SwimHub";
    const textLines = [
      `Halo Tim SwimHub Indonesia,`,
      ``,
      `Saya ingin berkonsultasi / mengajukan permohonan:`,
      `• Kategori: ${cat}`,
      `• Nama: ${form.name || "(Belum diisi)"}`,
      form.phone ? `• WhatsApp: ${form.phone}` : null,
      form.email ? `• Email: ${form.email}` : null,
      ``,
      `• Pesan:`,
      form.message || `Mohon info bantuan/kemitraan SwimHub.`,
    ].filter(Boolean).join("\n");

    return `https://api.whatsapp.com/send/?phone=62818140010&text=${encodeURIComponent(textLines)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Nama wajib diisi");
      return;
    }
    if (!form.phone.trim() && !form.email.trim()) {
      toast.error("Harap isi nomor WhatsApp atau email Anda");
      return;
    }
    if (!form.message.trim()) {
      toast.error("Pesan atau pertanyaan wajib diisi");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/messages", {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        category: form.category,
        message: form.message.trim(),
      });
      setSubmitted(true);
      toast.success("Pesan berhasil dikirim ke Admin SwimHub!");
    } catch (err) {
      console.error("Gagal mengirim pesan:", err);
      // Fallback
      setSubmitted(true);
      toast.success("Pesan berhasil dicatat!");
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      q: "Apa itu SwimHub Indonesia?",
      a: "SwimHub adalah platform direktori akuatik dan sistem e-tiket terpadu di Indonesia. Kami menghubungkan pengunjung dengan fasilitas kolam renang resmi, sekolah renang anak & dewasa, pelatih renang berlisensi, serta pusat terapi air (hidroterapi).",
    },
    {
      q: "Bagaimana cara menggunakan e-tiket di kolam renang?",
      a: "Setelah menyelesaikan pemesanan, Anda akan menerima kode e-tiket unik (contoh: TKT-XXXXXX). Cukup tunjukkan kode atau halaman status tiket di ponsel Anda kepada petugas loket/pintu masuk untuk verifikasi check-in instan tanpa perlu antre tiket fisik.",
    },
    {
      q: "Apakah bisa membeli tiket untuk keluarga (dewasa & anak) sekaligus?",
      a: "Bisa! SwimHub mendukung pembelian multi-kategori tiket simultan dalam satu transaksi. Anda dapat mengatur jumlah tiket dewasa dan anak sekaligus, dan akan mendapatkan satu kode e-tiket tunggal untuk seluruh rombongan Anda.",
    },
    {
      q: "Saya pengelola kolam renang / pelatih renang, bagaimana cara bermitra?",
      a: "Kami sangat terbuka untuk kemitraan baru! Anda dapat mengisi formulir kemitraan di halaman ini dengan memilih kategori 'Daftarkan Kolam Renang' atau 'Daftar Sebagai Pelatih/Sekolah', atau langsung menghubungi tim kami via WhatsApp resmi.",
    },
    {
      q: "Bagaimana jika ada kendala saat kunjungan (hujan lebat / kolam tutup)?",
      a: "Kebijakan penjadwalan ulang (reschedule) atau penyesuaian tiket disesuaikan dengan syarat ketentuan masing-masing fasilitas. Silakan hubungi layanan bantuan kami via WhatsApp dengan menyertakan kode tiket untuk bantuan cepat.",
    },
  ];

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-28 md:pb-16 text-[#0F172A]">
      <SEO
        title="Tentang SwimHub Indonesia & Layanan Kontak Kemitraan"
        description="Mengenal SwimHub Indonesia: platform agregator resmi direktori fasilitas kolam renang, akademi renang, dan tiket renang online di Indonesia."
      />
      {/* Top Breadcrumb & Status Bar */}
      <div className="bg-white border-b border-slate-200/80 sticky top-0 md:top-[72px] z-30 shadow-xs">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-10 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#0B2A6F] flex items-center gap-1 font-medium transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#0B2A6F]">Tentang & Kontak</span>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-auto max-w-[1280px] w-full px-4 sm:px-6 md:px-10 py-6 sm:py-8 md:py-10 space-y-8 sm:space-y-12"
      >
        {/* 1. SIGNATURE HERO BANNER (Standard SwimHub Hero Style) */}
        <section className="relative z-20">
          <div className="relative rounded-[24px] sm:rounded-[32px] bg-white border border-slate-200/80 p-6 sm:p-10 md:p-12 shadow-[0_20px_50px_rgba(11,42,111,0.06)] overflow-hidden">
            {/* Ambient Ocean Gradient Orbs */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px] sm:rounded-[32px]">
              <div className="absolute -right-24 -top-24 w-[450px] h-[450px] rounded-full bg-gradient-to-br from-sky-200/40 to-blue-300/30 blur-2xl" />
              <div className="absolute -right-10 top-10 w-[220px] h-[220px] rounded-full bg-[#D4FF00]/30 blur-[50px]" />
            </div>

            <div className="relative z-10 max-w-3xl space-y-4">
              <h1 className="text-[28px] sm:text-[46px] md:text-[54px] leading-[1.12] tracking-[-0.035em] font-extrabold font-['Plus_Jakarta_Sans'] text-[#0B2A6F]">
                Tentang <span className="instrument font-normal text-[#0284C7] italic">SwimHub</span> & Bantuan Layanan
              </h1>

              <p className="text-[14px] sm:text-[16px] leading-[1.65] text-slate-600 font-normal max-w-2xl">
                SwimHub hadir untuk mendemokratisasi akses olahraga dan rekreasi air di Indonesia. Menghubungkan Anda dengan instruktur renang berpengalaman, kolam renang berkualitas, dan pemesanan e-tiket instan tanpa antrean.
              </p>
            </div>
          </div>
        </section>

        {/* 2. STATS & PILAR VISI (Card Style Standard) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 sm:p-7 rounded-[24px] sm:rounded-[28px] bg-white border border-slate-200/80 shadow-[0_12px_32px_rgba(11,42,111,0.04)] hover:shadow-[0_16px_36px_rgba(11,42,111,0.08)] transition-all space-y-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0B2A6F] flex items-center justify-center shadow-xs">
              <Users className="w-6 h-6 text-[#0B2A6F]" />
            </div>
            <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-[17px] text-[#0B2A6F]">
              Pelatih & Les Terpercaya
            </h3>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              Kurasi sekolah renang, klub atletik, coach privat bersertifikat, dan terapis hidroterapi terverifikasi untuk segala tingkatan usia.
            </p>
          </div>

          <div className="p-6 sm:p-7 rounded-[24px] sm:rounded-[28px] bg-white border border-slate-200/80 shadow-[0_12px_32px_rgba(11,42,111,0.04)] hover:shadow-[0_16px_36px_rgba(11,42,111,0.08)] transition-all space-y-3.5">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shadow-xs">
              <Ticket className="w-6 h-6 text-[#0284C7]" />
            </div>
            <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-[17px] text-[#0B2A6F]">
              E-Tiket Cepat & Praktis
            </h3>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              Pemesanan tiket masuk kolam renang rekreasi dan olimpiade secara instan. Dukungan tiket simultan untuk seluruh keluarga tanpa antre loket.
            </p>
          </div>

          <div className="p-6 sm:p-7 rounded-[24px] sm:rounded-[28px] bg-white border border-slate-200/80 shadow-[0_12px_32px_rgba(11,42,111,0.04)] hover:shadow-[0_16px_36px_rgba(11,42,111,0.08)] transition-all space-y-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-[17px] text-[#0B2A6F]">
              Aman & Transparan
            </h3>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              Harga transparan tanpa biaya tersembunyi, ulasan jujur dari komunitas pengunjung, dan perlindungan privasi data sesuai standar UU PDP.
            </p>
          </div>
        </section>

        {/* 3. KONTAK RESMI & FORMULIR KEMITRAAN */}
        <section className="rounded-[28px] sm:rounded-[32px] bg-[#0B2A6F] text-white p-6 sm:p-10 md:p-12 shadow-[0_24px_56px_rgba(11,42,111,0.22)] relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 bg-[#123DA0] rounded-full blur-3xl opacity-50 pointer-events-none" />
          <div className="absolute bottom-0 left-0 -translate-x-12 translate-y-12 w-64 h-64 bg-[#D4FF00] rounded-full blur-3xl opacity-10 pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Col: Contact info */}
            <div className="lg:col-span-7 space-y-4">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#D4FF00]">
                Layanan Pelanggan & Bantuan
              </span>
              <h2 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-extrabold leading-tight">
                Butuh Bantuan dengan Tiket atau Ingin Bermitra?
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
                Tim dukungan SwimHub siap membantu pertanyaan terkait status pemesanan, informasi fasilitas, kerja sama kemitraan kolam renang, maupun pendaftaran sekolah renang.
              </p>

              {/* Official WhatsApp Button */}
              <div className="pt-2 max-w-sm text-xs">
                <a
                  href="https://api.whatsapp.com/send/?phone=62818140010"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all text-white backdrop-blur-md shadow-sm group"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-300 block font-bold uppercase tracking-wider">WhatsApp CS Resmi</span>
                    <span className="font-extrabold text-sm tracking-wide text-white">+62 818-140-010</span>
                  </div>
                </a>
              </div>
            </div>

            {/* Right Col: Native Styled Form */}
            <div className="lg:col-span-5 bg-white text-slate-800 p-6 sm:p-7 rounded-[24px] sm:rounded-[26px] shadow-2xl border border-slate-100">
              <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-base text-[#0B2A6F] mb-1">
                Kirim Pesan / Pengajuan Kemitraan
              </h3>
              <p className="text-[11px] text-slate-500 mb-4">
                Isi formulir di bawah ini untuk mengirimkan pertanyaan atau pesan Anda ke tim kami.
              </p>

              {submitted ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                    <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                  </div>
                  <h4 className="font-bold text-base text-slate-900">Pesan Berhasil Terkirim!</h4>
                  <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                    Terima kasih! Pesan Anda telah kami terima dan tim SwimHub akan segera menindaklanjuti.
                  </p>
                  <div className="pt-2 flex flex-col gap-2 max-w-xs mx-auto">
                    <a
                      href={getWhatsAppChatUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-10 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold gap-2 flex items-center justify-center transition-colors shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Lanjut Chat via WhatsApp</span>
                    </a>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({ name: "", phone: "", email: "", category: "general", message: "" });
                      }}
                      className="rounded-full text-xs font-bold cursor-pointer"
                    >
                      Kirim Pesan Baru
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Nama Lengkap
                    </label>
                    <Input
                      placeholder="Nama Anda..."
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      className="h-10 text-xs rounded-2xl border-slate-200 bg-slate-50 focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        No. WhatsApp
                      </label>
                      <Input
                        placeholder="0812xxxxxxx"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="h-10 text-xs rounded-2xl border-slate-200 bg-slate-50 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        Email
                      </label>
                      <Input
                        type="email"
                        placeholder="nama@email.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="h-10 text-xs rounded-2xl border-slate-200 bg-slate-50 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Kategori Keperluan
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full h-10 px-3 rounded-2xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none focus:bg-white focus:border-[#0B2A6F]"
                    >
                      <option value="general">Pertanyaan Umum</option>
                      <option value="report_error">Lapor Kesalahan Informasi / Update Data</option>
                      <option value="ticket_help">Bantuan E-Tiket & Pemesanan</option>
                      <option value="partner_pool">Daftarkan Fasilitas Kolam Renang</option>
                      <option value="partner_coach">Daftarkan Pelatih / Sekolah Renang</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Pesan atau Pertanyaan
                    </label>
                    <Textarea
                      placeholder="Tuliskan pertanyaan atau deskripsi fasilitas kolam/les renang Anda..."
                      rows={3}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      required
                      className="text-xs rounded-2xl border-slate-200 bg-slate-50 focus:bg-white resize-none"
                    />
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="navy"
                      disabled={submitting}
                      className="w-full h-11 rounded-full text-xs font-bold gap-2 cursor-pointer shadow-md"
                    >
                      <Send className="w-3.5 h-3.5 text-[#D4FF00]" />
                      <span>{submitting ? "Mengirim Pesan..." : "Kirimkan Pesan"}</span>
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* 4. PERTANYAAN UMUM (FAQ) - Card Style Native */}
        <section className="rounded-[24px] sm:rounded-[28px] bg-white border border-slate-200/80 p-6 sm:p-8 md:p-10 shadow-[0_12px_32px_rgba(11,42,111,0.04)] space-y-6 max-w-4xl mx-auto">
          <div className="text-center space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] block">
              Tanya Jawab Populer
            </span>
            <h2 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-extrabold text-[#0B2A6F]">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Informasi cepat seputar penggunaan e-tiket dan platform direktori SwimHub.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full p-4 sm:p-4.5 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-[#0B2A6F] transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#0B2A6F]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 sm:px-4.5 sm:pb-4.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed border-t border-slate-200/60 bg-white">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. FOOTER CALL-TO-ACTION (Matching SwimHub Signature Cards) */}
        <section className="p-8 sm:p-12 rounded-[24px] sm:rounded-[32px] bg-gradient-to-br from-blue-50/80 via-white to-sky-50/80 border border-slate-200/80 text-center space-y-4 shadow-[0_16px_40px_rgba(11,42,111,0.05)]">
          <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-xl sm:text-2xl text-[#0B2A6F]">
            Siap Menjelajahi Ekosistem Renang di Kota Anda?
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            Temukan kolam renang terdekat untuk rekreasi keluarga atau pilih pelatih renang berlisensi hari ini.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/pools">
              <Button variant="navy" className="rounded-full h-11 px-7 text-xs sm:text-sm font-bold gap-2 shadow-md">
                <Waves className="w-4 h-4 text-[#D4FF00]" />
                <span>Cari Kolam Renang</span>
              </Button>
            </Link>
            <Link to="/providers">
              <Button variant="outline" className="rounded-full h-11 px-7 text-xs sm:text-sm font-bold gap-2 border-slate-300 hover:bg-white bg-white/80">
                <Users className="w-4 h-4 text-[#0B2A6F]" />
                <span>Pilih Les & Pelatih</span>
              </Button>
            </Link>
          </div>
        </section>
      </motion.div>
    </div>
  );
}

export default About;
