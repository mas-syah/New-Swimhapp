import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full px-4 sm:px-6 md:px-10 pb-28 md:pb-10 pt-4">
      <div className="mx-auto max-w-[1280px] rounded-[28px] sm:rounded-[32px] bg-[#0B2A6F] text-white p-6 sm:p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 shadow-[0_20px_48px_rgba(11,42,111,0.25)]">
        <div className="w-full md:w-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white text-[#0B2A6F] flex items-center justify-center font-black text-lg shadow-sm shrink-0">
              <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
                <path d="M4 7C10 5 16 9 24 7" stroke="#0B2A6F" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M4 14C10 12 16 16 24 14" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M4 21C10 19 16 23 24 21" stroke="#0B2A6F" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <span className="font-bold tracking-tight text-[20px]">
              SwimHub Indonesia
            </span>
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-white/10 text-[11px] font-bold text-[#D4FF00]">
              Direktori Renang Terpercaya
            </span>
          </div>

          <div className="mt-3 text-[13px] text-white/70 max-w-[560px] leading-[1.6]">
            Platform direktori terpadu untuk menemukan pelatih renang berlisensi, les renang privat anak & dewasa, fasilitas terapi air (hydrotherapy), dan pemesanan tiket kolam renang seluruh Indonesia.
          </div>

          {/* Navigation Links */}
          <div className="mt-5 flex flex-wrap items-center gap-y-2 gap-x-3 text-xs font-semibold text-white/80">
            <Link to="/providers" className="hover:text-[#D4FF00] transition-colors">
              Les & Pelatih Privat
            </Link>
            <span className="text-white/20">•</span>
            <Link to="/pools" className="hover:text-[#D4FF00] transition-colors">
              Tiket Kolam Renang
            </Link>
            <span className="text-white/20">•</span>
            <Link to="/map" className="hover:text-[#D4FF00] transition-colors">
              Peta Lokasi
            </Link>
            <span className="text-white/20">•</span>
            <Link to="/check-ticket" className="hover:text-[#D4FF00] transition-colors">
              Cek Tiket
            </Link>
            <span className="text-white/20">•</span>
            <Link to="/about" className="hover:text-[#D4FF00] transition-colors font-bold text-white">
              Tentang & Kontak
            </Link>
            <span className="text-white/20">•</span>
            <Link to="/privacy" className="hover:text-[#D4FF00] transition-colors font-bold text-white">
              Kebijakan Privasi
            </Link>
            <span className="text-white/20">•</span>
            <Link to="/terms" className="hover:text-[#D4FF00] transition-colors font-bold text-white">
              Syarat & Ketentuan
            </Link>
            <span className="text-white/20">•</span>
            <Link to="/admin" className="hover:text-white/60 transition-colors text-white/40">
              Admin
            </Link>
          </div>

          <div className="mt-4 text-[11px] text-white/50">
            © 2026 SwimHub Indonesia. Dilindungi oleh UU Perlindungan Data Pribadi (UU PDP No. 27/2022).
          </div>
        </div>

        <button
          onClick={scrollToTop}
          type="button"
          className="h-11 sm:h-12 px-5 sm:px-6 rounded-full bg-white text-[#0B2A6F] font-bold text-[13px] flex items-center gap-2 hover:bg-[#D4FF00] hover:text-[#0B2A6F] transition-all shrink-0 active:scale-95 shadow-lg self-start md:self-center"
        >
          <span>Kembali ke Atas</span>
          <ArrowUpRight size={15} />
        </button>
      </div>
    </footer>
  );
}

export default Footer;
