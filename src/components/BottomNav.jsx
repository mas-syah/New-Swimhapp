import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Users, Waves, MapPin, Ticket, User, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export function BottomNav() {
  const location = useLocation();
  const { user, openAuthModal, signOutUser, isAuthModalOpen } = useAuth();
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const menuRef = useRef(null);

  const navItems = [
    { label: "Beranda", path: "/", icon: Home, exact: true },
    { label: "Les", path: "/providers", icon: Users },
    { label: "Kolam", path: "/pools", icon: Waves },
    { label: "Peta", path: "/map", icon: MapPin },
    { label: "Tiket", path: "/check-ticket", icon: Ticket },
  ];

  const isCurrentActive = (item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }
    return location.pathname.startsWith(item.path);
  };

  useEffect(() => {
    setShowAccountMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowAccountMenu(false);
      }
    };
    if (showAccountMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showAccountMenu]);

  const handleAccountClick = () => {
    if (!user) {
      openAuthModal();
    } else {
      setShowAccountMenu((prev) => !prev);
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    setShowAccountMenu(false);
    toast.success("Berhasil keluar dari akun.");
  };

  return (
    <div
      ref={menuRef}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 md:hidden flex flex-col items-end justify-center pointer-events-none px-2 w-full max-w-md"
    >
      {/* Popup Info Akun saat sudah login */}
      {user && showAccountMenu && (
        <div className="pointer-events-auto mb-2.5 mr-1 w-64 rounded-2xl bg-[#0E131F] text-white border border-white/15 p-3.5 shadow-[0_16px_40px_rgba(14,19,31,0.5)] animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || "User"}
                className="w-9 h-9 rounded-full object-cover border border-white/20 shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#D4FF00] text-[#0B2A6F] flex items-center justify-center font-extrabold text-xs shrink-0">
                {(user.displayName || user.email || "U")[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold text-white truncate">
                {user.displayName || "Pengguna SwimHub"}
              </p>
              <p className="text-[11px] text-white/65 truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2.5 w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/10 hover:bg-red-500/20 text-red-300 hover:text-red-200 text-xs font-bold transition-colors cursor-pointer"
            data-testid="bottom-nav-logout-btn"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Akun</span>
          </button>
        </div>
      )}

      <nav
        className="pointer-events-auto w-full flex items-center justify-around gap-0.5 p-1.5 rounded-full bg-[#0B2A6F]/95 shadow-[0_16px_40px_rgba(11,42,111,0.45)] border border-white/20 transition-all backdrop-blur-md"
        aria-label="Navigasi Bawah Floating"
        data-testid="mobile-bottom-navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isCurrentActive(item);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center px-2.5 py-2 sm:px-3.5 sm:py-2.5 min-w-[48px] min-h-[46px] rounded-full transition-all duration-200 select-none active:scale-95 ${
                active
                  ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-md"
                  : "text-white/80 hover:text-white hover:bg-white/10 font-medium"
              }`}
              title={item.label}
              data-testid={`bottom-nav-${item.label.toLowerCase()}`}
            >
              <Icon size={18} strokeWidth={active ? 2.5 : 2} className="shrink-0" />
              <span className="text-[10px] sm:text-[11px] font-medium tracking-tight leading-none mt-1 font-sans">
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Tombol Akun / Login Mobile */}
        <button
          type="button"
          onClick={handleAccountClick}
          className={`flex flex-col items-center justify-center px-2.5 py-2 sm:px-3.5 sm:py-2.5 min-w-[48px] min-h-[46px] rounded-full transition-all duration-200 select-none active:scale-95 cursor-pointer ${
            showAccountMenu || isAuthModalOpen
              ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-md"
              : "text-white/80 hover:text-white hover:bg-white/10 font-medium"
          }`}
          title={user ? user.displayName || "Akun Saya" : "Masuk Akun"}
          data-testid="bottom-nav-akun"
        >
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || "Akun"}
              className="w-[18px] h-[18px] rounded-full object-cover border border-white/60 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <User
              size={18}
              strokeWidth={showAccountMenu || isAuthModalOpen ? 2.5 : 2}
              className="shrink-0"
            />
          )}
          <span className="text-[10px] sm:text-[11px] font-medium tracking-tight leading-none mt-1 font-sans max-w-[48px] truncate">
            {user ? (user.displayName || "Akun").split(" ")[0] : "Akun"}
          </span>
        </button>
      </nav>
    </div>
  );
}

export default BottomNav;

