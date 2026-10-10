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
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 md:hidden flex justify-center pointer-events-none px-2 w-full max-w-md">
      <nav
        className="pointer-events-auto flex items-center justify-around gap-1 p-2 rounded-full bg-[#0B2A6F]/95 shadow-[0_16px_40px_rgba(11,42,111,0.45)] border border-white/20 transition-all backdrop-blur-md"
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
              className={`flex flex-col items-center justify-center px-3 py-2 sm:px-4 sm:py-2.5 min-w-[56px] min-h-[48px] rounded-full transition-all duration-200 select-none active:scale-95 ${
                active
                  ? "bg-[#D4FF00] text-[#0B2A6F] font-bold shadow-md"
                  : "text-white/80 hover:text-white hover:bg-white/10 font-medium"
              }`}
              title={item.label}
              data-testid={`bottom-nav-${item.label.toLowerCase()}`}
            >
              <Icon size={19} strokeWidth={active ? 2.5 : 2} className="shrink-0" />
              <span className="text-[11px] font-medium tracking-tight leading-none mt-1 font-sans">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default BottomNav;
