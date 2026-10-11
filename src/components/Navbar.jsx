import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, LogOut, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const location = useLocation();
  const { user, openAuthModal, signOutUser } = useAuth();

  const navLinks = [
    { label: "Beranda", path: "/" },
    { label: "Les", path: "/providers" },
    { label: "Kolam", path: "/pools" },
    { label: "Peta", path: "/map" },
    { label: "Tiket", path: "/check-ticket" },
  ];

  const isActive = (p) => {
    if (p === "/" && location.pathname === "/") return true;
    if (p !== "/" && location.pathname.startsWith(p)) return true;
    return false;
  };

  return (
    <header className="hidden md:block sticky top-0 z-50 backdrop-blur-xl bg-white/85 border-b border-slate-200/80 transition-all">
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
        <div className="flex items-center gap-2.5">
          {user ? (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-full pl-1.5 pr-2.5 py-1">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "User"}
                  className="w-7 h-7 rounded-full object-cover border border-blue-200 shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#0B2A6F] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {(user.displayName || user.email || "U")[0].toUpperCase()}
                </div>
              )}
              <span className="text-xs font-bold text-slate-800 max-w-[100px] truncate">
                {(user.displayName || user.email || "Pengguna").split(" ")[0]}
              </span>
              <button
                type="button"
                onClick={signOutUser}
                title="Keluar akun"
                className="p-1 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors ml-0.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="px-3.5 h-9 rounded-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-[#0B2A6F]/30 text-[12px] font-bold flex items-center gap-2 transition-all shadow-xs active:scale-95 cursor-pointer"
              data-testid="navbar-login-btn"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Masuk</span>
            </button>
          )}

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
