import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Search, Waves, MapPin, User, Ticket } from "lucide-react";

export function BottomNav() {
  const location = useLocation();

  const navItems = [
    { label: "Beranda", path: "/", icon: Home, exact: true },
    { label: "Les", path: "/providers", icon: Search },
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

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 md:hidden flex justify-center pointer-events-none px-4">
      <nav
        className="pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-full bg-[#0B2A6F] shadow-[0_16px_36px_rgba(11,42,111,0.35)] border border-white/15 transition-all"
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
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                active
                  ? "bg-[#D4FF00] text-[#0B2A6F] shadow-sm scale-105"
                  : "text-white/70 hover:text-white"
              }`}
              title={item.label}
              data-testid={`bottom-nav-${item.label.toLowerCase()}`}
            >
              <Icon size={18} strokeWidth={active ? 2.4 : 1.8} />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default BottomNav;
