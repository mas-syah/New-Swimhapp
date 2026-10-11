import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  ShieldCheck,
  FileText,
  Lock,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Printer,
  ChevronRight,
  ArrowLeft,
  Waves,
  Building2,
  UserCheck,
  CreditCard,
  PhoneCall,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";

export function Legal({ initialTab = "privacy" }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Determine active tab from route or initial prop
  const [activeTab, setActiveTab] = useState(() => {
    if (location.pathname.includes("terms") || location.pathname.includes("syarat-ketentuan")) {
      return "terms";
    }
    return initialTab;
  });

  useEffect(() => {
    if (location.pathname.includes("terms") || location.pathname.includes("syarat-ketentuan")) {
      setActiveTab("terms");
    } else if (location.pathname.includes("privacy") || location.pathname.includes("kebijakan-privasi")) {
      setActiveTab("privacy");
    }
  }, [location.pathname]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    navigate(tab === "terms" ? "/terms" : "/privacy", { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-16">
      <SEO
        title={activeTab === "privacy" ? "Kebijakan Privasi Pengguna | SwimHub Indonesia" : "Syarat & Ketentuan Layanan | SwimHub Indonesia"}
        description="Pelajari ketentuan penggunaan platform, perlindungan privasi data pribadi pengguna (UU PDP), dan tata tertib pemesanan tiket kolam renang di SwimHub."
      />
      {/* Top Breadcrumb & Actions Bar */}
      <div className="bg-white border-b border-slate-200/80 sticky top-0 md:top-[72px] z-30 shadow-xs">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#0B2A6F] flex items-center gap-1 font-medium transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="font-semibold text-[#0B2A6F]">
              {activeTab === "privacy" ? "Kebijakan Privasi" : "Syarat & Ketentuan"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="text-xs h-8 px-3 rounded-full border-slate-200 text-slate-700 hover:text-[#0B2A6F] hover:bg-slate-50 gap-1.5"
              title="Cetak atau simpan sebagai PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cetak Dokumen</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 pt-6 sm:pt-8 space-y-6">
        {/* Header Hero Banner */}
        <section className="relative rounded-[28px] sm:rounded-[32px] bg-[#0B2A6F] text-white p-6 sm:p-10 overflow-hidden shadow-[0_20px_50px_rgba(11,42,111,0.18)]">
          {/* Ambient blur orbs */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-16 w-56 h-56 rounded-full bg-[#D4FF00]/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
              Pusat Legal, Privasi & Ketentuan Layanan
            </h1>

            {/* Segmented Switcher Tabs inside Hero */}
            <div>
              <div className="inline-flex p-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => switchTab("privacy")}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    activeTab === "privacy"
                      ? "bg-[#D4FF00] text-[#0B2A6F] shadow-md"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  <span>Kebijakan Privasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab("terms")}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    activeTab === "terms"
                      ? "bg-[#D4FF00] text-[#0B2A6F] shadow-md"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Syarat & Ketentuan</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Content Section with Sticky Sidebar on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Document Body */}
          <main className="lg:col-span-8 bg-white rounded-[28px] border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-8">
            {activeTab === "privacy" ? (
              /* TAB 1: KEBIJAKAN PRIVASI */
              <article className="space-y-8 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#006BFF] uppercase tracking-wider mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    Dokumen Resmi Perlindungan Data
                  </div>
                  <h2 className="text-2xl font-bold text-[#0B2A6F] tracking-tight">
                    Kebijakan Privasi SwimHub Indonesia
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Berlaku untuk seluruh pengunjung situs, pemesan tiket kolam renang, pengulas fasilitas, dan mitra pelatih renang.
                  </p>
                </div>

                {/* Section 1 */}
                <section id="privasi-1" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">1</span>
                    Informasi Pribadi yang Kami Kumpulkan
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Saat Anda menggunakan layanan SwimHub, kami hanya mengumpulkan informasi yang secara wajar diperlukan untuk memproses pemesanan tiket dan memfasilitasi interaksi dengan mitra penyedia:
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 pl-4 list-disc marker:text-[#006BFF]">
                    <li>
                      <strong>Data Pemesan E-Tiket:</strong> Nama lengkap, nomor WhatsApp/telepon aktif, alamat email (opsional), tanggal kunjungan, serta pilihan sesi waktu kolam untuk penerbitan kode tiket.
                    </li>
                    <li>
                      <strong>Data Ulasan & Penilaian:</strong> Nama pengulas, nilai bintang rating, serta teks komentar ulasan yang Anda kirimkan secara sukarela untuk kolam renang atau pelatih.
                    </li>
                    <li>
                      <strong>Data Teknis & Perangkat:</strong> Alamat IP, tipe peramban web (browser), preferensi kota pencarian, serta data log keamanan untuk mencegah spam form ulasan.
                    </li>
                    <li>
                      <strong>Data Finansial:</strong> SwimHub tidak pernah menyimpan nomor kartu kredit atau detail perbankan sensitif Anda pada basis data kami.
                    </li>
                  </ul>
                </section>

                {/* Section 2 */}
                <section id="privasi-2" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">2</span>
                    Tujuan Penggunaan & Pemrosesan Data
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Data pribadi yang dikumpulkan diproses dengan itikad baik untuk tujuan-tujuan berikut:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="text-xs font-bold text-[#0B2A6F] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Penerbitan E-Tiket Valid
                      </div>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        Membuat kode tiket digital unik (misal: SH-XXXXX) dan memvalidasi keaslian saat Anda tiba di loket kolam.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="text-xs font-bold text-[#0B2A6F] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Konfirmasi via WhatsApp
                      </div>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        Mengirimkan rincian tiket, QR code, instruksi check-in, dan notifikasi penting terkait jadwal kolam.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="text-xs font-bold text-[#0B2A6F] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Pencegahan Spam & Keamanan
                      </div>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        Melindungi integritas ulasan komunitas dari bot otomatis menggunakan honeypot dan rate-limiter.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="text-xs font-bold text-[#0B2A6F] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Peningkatan Layanan
                      </div>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        Menganalisis kota dan fasilitas yang paling dicari untuk memperluas kemitraan direktori SwimHub.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Section 3 */}
                <section id="privasi-3" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">3</span>
                    Pembagian Informasi kepada Pihak Ketiga
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <strong>Kami TIDAK PERNAH menjual, menyewakan, atau memperdagangkan data pribadi Anda kepada pihak ketiga</strong> untuk tujuan pemasaran komersial pihak ketiga. Data Anda hanya diteruskan secara terbatas kepada:
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 pl-4 list-disc marker:text-[#006BFF]">
                    <li>
                      <strong>Pengelola Fasilitas Kolam Renang:</strong> Nama dan kode tiket pemesan diberikan kepada staf loket kolam mitra yang bersangkutan semata-mata untuk verifikasi check-in saat kunjungan.
                    </li>
                    <li>
                      <strong>Pelatih Renang (Bila Dihubungi):</strong> Ketika Anda mengklik tombol chat WhatsApp ke pelatih, pesan dikirimkan secara langsung dari aplikasi WhatsApp Anda sendiri.
                    </li>
                    <li>
                      <strong>Kewajiban Hukum:</strong> Apabila diwajibkan oleh putusan pengadilan atau peraturan perundang-undangan Republik Indonesia yang berlaku.
                    </li>
                  </ul>
                </section>

                {/* Section 4 */}
                <section id="privasi-4" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">4</span>
                    Keamanan & Penyimpanan Data (Kepatuhan UU PDP)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Sesuai dengan ketentuan Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Perlindungan Data Pribadi (UU PDP):
                  </p>
                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs sm:text-sm text-slate-700 space-y-2 leading-relaxed">
                    <p>
                      • <strong>Enkripsi:</strong> Seluruh komunikasi antara browser Anda dan peladen SwimHub diamankan dengan enkripsi standar industri HTTPS/TLS 256-bit.
                    </p>
                    <p>
                      • <strong>Akses Terbatas:</strong> Hanya staf berwenang dengan kredensial terverifikasi yang memiliki hak akses ke basis data pesanan tiket dan verifikasi admin.
                    </p>
                    <p>
                      • <strong>Retensi Data:</strong> Data riwayat transaksi tiket disimpan selama periode operasional yang wajar untuk tujuan rekonsiliasi dan verifikasi tiket, setelah itu diarsipkan secara aman.
                    </p>
                  </div>
                </section>

                {/* Section 5 */}
                <section id="privasi-5" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">5</span>
                    Hak-Hak Pengguna atas Data Pribadi
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Anda memiliki hak penuh atas data pribadi Anda, termasuk:
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 pl-4 list-disc marker:text-[#006BFF]">
                    <li>Hak untuk meminta informasi mengenai data apa saja yang tercatat atas nama Anda.</li>
                    <li>Hak untuk meminta perbaikan apabila terdapat kekeliruan nomor telepon atau nama pemesan tiket.</li>
                    <li>Hak untuk meminta penghapusan ulasan yang pernah Anda kirimkan.</li>
                    <li>Hak untuk menarik kembali persetujuan pemrosesan data dengan menghubungi tim dukungan kami.</li>
                  </ul>
                </section>
              </article>
            ) : (
              /* TAB 2: SYARAT & KETENTUAN */
              <article className="space-y-8 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#006BFF] uppercase tracking-wider mb-1">
                    <FileText className="w-4 h-4" />
                    Perjanjian Penggunaan Layanan
                  </div>
                  <h2 className="text-2xl font-bold text-[#0B2A6F] tracking-tight">
                    Syarat & Ketentuan Penggunaan SwimHub
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Harap membaca syarat dan ketentuan berikut dengan saksama sebelum memesan tiket atau menghubungi mitra di SwimHub.
                  </p>
                </div>

                {/* Terms 1 */}
                <section id="terms-1" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">1</span>
                    Ketentuan Umum & Kedudukan Platform
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    SwimHub Indonesia (<strong>"SwimHub"</strong>, <strong>"Kami"</strong>) berkedudukan sebagai platform direktori daring dan penyedia sistem reservasi e-tiket. SwimHub memfasilitasi temu-hubung antara pengunjung masyarakat dengan penyedia fasilitas kolam renang independen, sekolah renang, serta pelatih privat berlisensi.
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Dengan mengakses website SwimHub atau melakukan pemesanan tiket, Anda menyatakan telah berusia sekurang-kurangnya 18 tahun atau di bawah bimbingan orang tua/wali hukum, dan menyetujui seluruh ketentuan ini tanpa syarat.
                  </p>
                </section>

                {/* Terms 2 */}
                <section id="terms-2" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">2</span>
                    Pemesanan E-Tiket & Verifikasi Kedatangan
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 pl-4 list-disc marker:text-[#006BFF]">
                    <li>
                      <strong>Kode Tiket Digital:</strong> Setiap pesanan yang berhasil akan menghasilkan kode reservasi digital unik (contoh: <code>SH-XXXXX</code>). Kode ini adalah bukti sah kunjungan Anda.
                    </li>
                    <li>
                      <strong>Validitas Tanggal & Sesi:</strong> Tiket hanya berlaku untuk fasilitas kolam renang, tanggal kunjungan, serta slot sesi waktu (jika kolam menerapkan sistem sesi) yang dipilih saat pemesanan.
                    </li>
                    <li>
                      <strong>Prosedur Check-In:</strong> Pengunjung wajib memperlihatkan kode tiket atau QR code kepada staf loket kolam untuk diverifikasi menjadi status <em>Checked-In</em> sebelum memasuki area kolam.
                    </li>
                    <li>
                      <strong>Satu Kali Penggunaan:</strong> Satu kode tiket hanya dapat di-check-in satu kali sesuai jumlah orang yang tertera dalam rincian pesanan.
                    </li>
                  </ul>
                </section>

                {/* Terms 3 */}
                <section id="terms-3" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">3</span>
                    Kebijakan Pembatalan & Pengembalian Dana (Refund)
                  </h3>
                  <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs sm:text-sm text-amber-900 space-y-2 leading-relaxed">
                    <div className="font-bold flex items-center gap-1.5 text-amber-800">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Ketentuan Penting Pengembalian Dana (Refund):
                    </div>
                    <p>
                      • <strong>Tiket yang Telah Digunakan:</strong> Tiket yang telah berstatus <em>Checked-In</em> atau tanggal kunjungan yang telah lewat tidak dapat dibatalkan atau dikembalikan dengan alasan apa pun.
                    </p>
                    <p>
                      • <strong>Perubahan Tanggal (Reschedule):</strong> Permohonan perubahan tanggal kunjungan dapat diajukan selambat-lambatnya 1x24 jam sebelum tanggal kunjungan awal, bergantung pada ketersediaan kapasitas kolam bersangkutan.
                    </p>
                    <p>
                      • <strong>Penutupan Darurat Fasilitas (Force Majeure):</strong> Apabila kolam renang mitra terpaksa ditutup mendadak karena cuaca ekstrem berbahaya (badai/petir), pemeliharaan darurat sanitasi air, atau kebijakan pemerintah, pengguna berhak atas penjadwalan ulang penuh atau refund sesuai regulasi mitra kolam terkait.
                    </p>
                  </div>
                </section>

                {/* Terms 4 */}
                <section id="terms-4" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">4</span>
                    Keselamatan Air & Batasan Tanggung Jawab (Disclaimer)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Aktivitas air dan renang mengandung risiko fisik inheren. Untuk menjaga kenyamanan dan keselamatan bersama:
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 pl-4 list-disc marker:text-[#006BFF]">
                    <li>
                      <strong>Kepatuhan Tata Tertib Kolam:</strong> Pengunjung wajib mematuhi seluruh peraturan internal fasilitas kolam, termasuk penggunaan baju renang yang sesuai, larangan makan di tepi kolam, serta larangan berlari di area basah.
                    </li>
                    <li>
                      <strong>Pengawasan Anak di Bawah Umur:</strong> Anak-anak dan balita wajib berada di bawah pengawasan langsung orang tua atau orang dewasa yang mendampingi sepanjang waktu di area air.
                    </li>
                    <li>
                      <strong>Batasan Tanggung Jawab:</strong> SwimHub tidak bertanggung jawab atas cedera fisik, kecelakaan, kehilangan barang bawaan pribadi, atau kerugian materiil di lokasi kolam renang yang timbul akibat kelalaian pengunjung atau pelanggaran tata tertib fasilitas.
                    </li>
                  </ul>
                </section>

                {/* Terms 5 */}
                <section id="terms-5" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">5</span>
                    Direktori Pelatih & Sertifikasi Profesional
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Tanda lencana <strong>Certified Pro</strong> pada profil pelatih renang menunjukkan bahwa tim SwimHub telah memeriksa salinan lisensi atau sertifikasi kepelatihan renang yang bersangkutan. Namun, perjanjian jadwal les renang privat, biaya paket les, dan kesepakatan pelatihan disepakati secara langsung antara murid/wali dengan pelatih bersangkutan.
                  </p>
                </section>

                {/* Terms 6 */}
                <section id="terms-6" className="space-y-3">
                  <h3 className="text-lg font-bold text-[#0B2A6F] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#006BFF] text-xs font-black flex items-center justify-center shrink-0">6</span>
                    Kebijakan Ulasan & Moderasi Konten
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Pengguna dilarang mengirimkan ulasan yang mengandung unsur fitnah, pornografi, ujaran kebencian, suku, ras, agama (SARA), promosi bisnis ilegal, atau kata-kata kasar. SwimHub berhak menghapus atau menyembunyikan ulasan yang melanggar norma kepatutan tanpa pemberitahuan sebelumnya.
                  </p>
                </section>
              </article>
            )}

            {/* Bottom Support Callout */}
            <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70 p-5 rounded-2xl">
              <div>
                <div className="text-xs font-bold text-[#0B2A6F]">Ada pertanyaan mengenai ketentuan ini?</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Tim bantuan SwimHub siap menjawab pertanyaan seputar tiket dan privasi data Anda.
                </div>
              </div>
              <a
                href="https://api.whatsapp.com/send/?phone=62818140010"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="navy" size="sm" className="rounded-full text-xs font-bold gap-2 shadow-sm shrink-0">
                  <PhoneCall className="w-3.5 h-3.5 text-[#D4FF00]" />
                  Hubungi Dukungan CS
                </Button>
              </a>
            </div>
          </main>

          {/* Desktop Sticky Sidebar Navigation & Fast Summary */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-[140px]">
            {/* Quick Switch Card */}
            <div className="p-5 rounded-[24px] bg-white border border-slate-200/90 shadow-xs space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Pilih Dokumen
              </span>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => switchTab("privacy")}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between text-xs font-bold transition-all ${
                    activeTab === "privacy"
                      ? "bg-blue-50 text-[#006BFF] border border-blue-200"
                      : "text-slate-700 hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Kebijakan Privasi
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => switchTab("terms")}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between text-xs font-bold transition-all ${
                    activeTab === "terms"
                      ? "bg-blue-50 text-[#006BFF] border border-blue-200"
                      : "text-slate-700 hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Syarat & Ketentuan
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Trust Highlights Card */}
            <div className="p-5 rounded-[24px] bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#0B2A6F] text-[#D4FF00] flex items-center justify-center font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#0B2A6F]">Jaminan Keamanan SwimHub</h4>
                  <span className="text-[10px] text-slate-400">Standar platform renang modern</span>
                </div>
              </div>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800">Privasi Terjaga:</strong> Tidak ada penjualan data ke pihak ketiga pengiklan.
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800">Tiket Terverifikasi:</strong> Kode unik tercatat real-time di sistem loket kolam.
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800">Kepatuhan Hukum:</strong> Selaras dengan UU PDP No. 27/2022 Republik Indonesia.
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links Card */}
            <div className="p-5 rounded-[24px] bg-gradient-to-br from-blue-50/80 to-sky-50/50 border border-blue-100 shadow-xs space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#006BFF] block">
                Navigasi Cepat
              </span>
              <div className="space-y-2 text-xs">
                <Link to="/check-ticket" className="flex items-center justify-between text-slate-700 hover:text-[#0B2A6F] font-semibold py-1">
                  <span>Cek Status Tiket Anda</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
                <Link to="/pools" className="flex items-center justify-between text-slate-700 hover:text-[#0B2A6F] font-semibold py-1">
                  <span>Pesan Tiket Kolam Renang</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
                <Link to="/providers" className="flex items-center justify-between text-slate-700 hover:text-[#0B2A6F] font-semibold py-1">
                  <span>Cari Pelatih / Les Renang</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Legal;
