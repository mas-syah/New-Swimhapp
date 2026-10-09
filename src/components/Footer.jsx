import React from "react";
import { Link } from "react-router-dom";
import { Waves } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0B1320] text-slate-400 border-t border-slate-800/80 mt-12">
      <div className="w-full px-5 py-8 space-y-6">
        {/* Brand info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-white shrink-0">
              <Waves className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <span className="font-['Outfit'] font-bold text-base text-white tracking-tight">
              SwimHub
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Direktori resmi penyedia les renang, pelatih privat, hidroterapi, dan pemesanan tiket kolam renang di Indonesia.
          </p>
        </div>

        {/* Quick links in 2 cols */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
          <div>
            <h4 className="text-[10px] font-bold text-slate-200 uppercase tracking-wider mb-2">
              Eksplorasi
            </h4>
            <ul className="space-y-1.5 text-[11px] text-slate-400">
              <li>
                <Link to="/providers" className="hover:text-white transition-colors">
                  Sekolah Renang
                </Link>
              </li>
              <li>
                <Link to="/providers?type=coach" className="hover:text-white transition-colors">
                  Pelatih Privat
                </Link>
              </li>
              <li>
                <Link to="/pools" className="hover:text-white transition-colors">
                  Tiket Kolam
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-bold text-slate-200 uppercase tracking-wider mb-2">
              Akses Cepat
            </h4>
            <ul className="space-y-1.5 text-[11px] text-slate-400">
              <li>
                <Link to="/map" className="hover:text-white transition-colors">
                  Peta Fasilitas
                </Link>
              </li>
              <li>
                <Link to="/check-ticket" className="hover:text-white transition-colors">
                  Cek E-Tiket
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Portal Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80 pt-4 text-[10px] text-slate-500 space-y-1 text-center">
          <p>© {new Date().getFullYear()} SwimHub Indonesia. Hak cipta dilindungi.</p>
          <p className="text-slate-500">Platform direktori & tiket renang terpercaya.</p>
        </div>
      </div>
    </footer>
  );
}
