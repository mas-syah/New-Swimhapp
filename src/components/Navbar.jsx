import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const location = useLocation();

  const navLinks = [
    { label: "Beranda", path: "/" },
    { label: "Les & Pelatih", path: "/providers" },
    { label: "Kolam Renang", path: "/pools" },
    { label: "Peta Fasilitas", path: "/map" },
    { label: "Cek Tiket", path: "/check-ticket" },
  ];

  const isActive = (p) => {
    if (p === "/" && location.pathname === "/") return true;
    if (p !== "/" && location.pathname.startsWith(p)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/85 border-b border-slate-200/80 transition-all">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 md:px-10 h-[72px] flex items-center justify-between">
        {/* Brand Logo Lockup */}
        <Link to="/" className="flex items-center gap-3 group" data-testid="brand-logo">
          <div className="w-10 h-10 rounded-full bg-[#0B2A6F] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-[0_6px_16px_rgba(11,42,111,0.2)]">
            <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
              <path d="M4 7C10 5 16 9 24 7" stroke="#D4FF00" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M4 14C10 12 16 16 24 14" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M4 21C10 19 16 23 24 21" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-['Sora'] font-black tracking-[-0.03em] text-[20px] text-[#0B2A6F]">
              SwimHub
            </span>
            <span className="text-slate-300 text-[13px]">/</span>
            <span className="text-[12px] font-bold text-slate-500 tracking-wider uppercase hidden sm:inline">
              Indonesia
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 border border-slate-200/70 p-1.5 rounded-full shadow-inner">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                isActive(link.path)
                  ? "bg-[#0B2A6F] text-white shadow-[0_4px_12px_rgba(11,42,111,0.25)]"
                  : "text-slate-600 hover:text-[#0B2A6F] hover:bg-white/80"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side items */}
        <div className="flex items-center gap-3">
          <Link to="/map" className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-50 text-sky-700 text-[12px] font-bold hover:bg-sky-100 transition-colors border border-sky-100">
            <Waves className="w-3.5 h-3.5 text-sky-600" />
            <span>50+ Titik Kolam</span>
          </Link>

          <Link to="/admin" data-testid="navbar-admin-btn">
            <div className="px-4 h-9 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] text-white text-[12px] font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95">
              <span>Admin</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#D4FF00]" />
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
