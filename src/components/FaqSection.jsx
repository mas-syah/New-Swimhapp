import React, { useState } from "react";
import { ChevronDown, HelpCircle, Sparkles, CheckCircle2 } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "Apa itu SwimHub Indonesia?",
    a: "SwimHub adalah platform agregator dan e-ticketing renang terintegrasi pertama di Indonesia. Kami menghubungkan perenang dengan kolam renang berstandar olimpiade, akademi renang anak, klub renang prestasi, pelatih privat bersertifikat, serta pusat terapi air (hidroterapi).",
  },
  {
    q: "Bagaimana cara memesan tiket kolam renang di SwimHub?",
    a: "Cukup pilih kolam renang yang dituju, pilih tanggal kunjungan dan sesi jam buka, tentukan kategori tiket (Dewasa, Anak, atau Member), lengkapi kontak pemesan, lalu selesaikan pemesanan. E-tiket instan ber-QR code unik akan langsung diterbitkan.",
  },
  {
    q: "Apakah tiket bisa langsung digunakan di loket pintu masuk?",
    a: "Ya! Setiap pemesanan menghasilkan kode tiket unik dan QR code resmi yang dapat langsung ditunjukkan ke petugas loket untuk diverifikasi secara real-time melalui sistem loket SwimHub.",
  },
  {
    q: "Bagaimana cara memeriksa keabsahan e-tiket saya?",
    a: "Gunakan menu 'Cek Tiket' di bagian atas atau bawah situs SwimHub, kemudian masukkan kode reservasi Anda (contoh format: TKT-XXXXXX) untuk melihat detail tiket, nama pemesan, tanggal kunjungan, serta status tiket.",
  },
  {
    q: "Apakah tersedia les renang untuk pemula dewasa dan anak-anak?",
    a: "Tentu. Direktori SwimHub dilengkapi filter spesifik untuk sekolah renang anak usia dini (baby/kids swim), pelatih privat wanita, kelas anti takut air untuk pemula dewasa, pelatihan persiapan kompetisi renang, hingga sesi hidroterapi dengan terapis terlatih.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleFaq = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx);
  };

  return (
    <section className="mt-14 mb-8 pt-10 border-t border-slate-200/80" aria-labelledby="faq-heading">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/60 text-[#0B2A6F] text-xs font-bold">
            <HelpCircle className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>Pusat Informasi & FAQ</span>
          </div>
          <h2 id="faq-heading" className="text-2xl sm:text-3xl font-extrabold text-[#0B2A6F] tracking-tight">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Informasi lengkap seputar pemesanan tiket kolam renang online, fasilitas, dan direktori les renang di Indonesia.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? "bg-white border-[#0B2A6F]/30 shadow-md ring-1 ring-[#0B2A6F]/10"
                    : "bg-white/80 hover:bg-white border-slate-200/90 shadow-2xs"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-bold text-sm sm:text-base text-[#0B2A6F] flex items-center gap-2.5">
                    <CheckCircle2 className={`w-4 h-4 shrink-0 transition-colors ${isOpen ? "text-[#0284C7]" : "text-slate-400"}`} />
                    {item.q}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 bg-blue-50 text-[#0B2A6F]" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-5 pt-1 sm:px-5 sm:pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-in fade-in duration-150">
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
