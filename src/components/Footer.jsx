import React from "react";
import { Link } from "react-router-dom";
import { Waves } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0B1320] text-slate-400 border-t border-slate-800/80 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-white shrink-0">
                <Waves className="w-3.5 h-3.5 text-sky-400" />
              </div>
              <span className="font-['Outfit'] font-bold text-base text-white tracking-tight">
                SwimHub
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Direktori resmi penyedia les renang, pelatih privat, hidroterapi, dan pemesanan tiket kolam renang di Indonesia.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-[11px] font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Eksplorasi
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/providers" className="hover:text-white transition-colors">
                  Sekolah & Klub Renang
                </Link>
              </li>
              <li>
                <Link to="/providers?type=coach" className="hover:text-white transition-colors">
                  Pelatih Renang Privat
                </Link>
              </li>
              <li>
                <Link to="/providers?type=terapi" className="hover:text-white transition-colors">
                  Hidroterapi & Terapi Air
                </Link>
              </li>
              <li>
                <Link to="/pools" className="hover:text-white transition-colors">
                  Tiket Kolam Renang
                </Link>
              </li>
            </ul>
          </div>

          {/* Akses & Bantuan */}
          <div>
            <h4 className="text-[11px] font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Akses Cepat
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/map" className="hover:text-white transition-colors">
                  Peta Fasilitas
                </Link>
              </li>
              <li>
                <Link to="/check-ticket" className="hover:text-white transition-colors">
                  Cek & Verifikasi Tiket
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Portal Administrator
                </Link>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-[11px] font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Jangkauan
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Fasilitas dan instruktur terverifikasi di Jabodetabek, Bandung, Surabaya, dan sekitarnya.
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Kontak: halo@swimhub.id
            </p>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© {new Date().getFullYear()} SwimHub Indonesia. Hak cipta dilindungi.</p>
          <p className="text-slate-500">Platform direktori dan reservasi tiket fasilitas air terpercaya.</p>
        </div>
      </div>
    </footer>
  );
}
