import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, GraduationCap, Waves, MapPin, Ticket } from "lucide-react";

export function BottomNav() {
  const location = useLocation();

  const navItems = [
    { label: "Beranda", path: "/", icon: Home, exact: true },
    { label: "Pelatih", path: "/providers", icon: GraduationCap },
    { label: "Kolam", path: "/pools", icon: Waves },
    { label: "Peta", path: "/map", icon: MapPin },
    { label: "Cek Tiket", path: "/check-ticket", icon: Ticket },
  ];

  const isCurrentActive = (item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }
    return location.pathname.startsWith(item.path);
  };

  return (
    <nav
      className="sticky bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-2 pt-1 pb-1 transition-all mt-auto"
      aria-label="Navigasi Bawah Mobile"
      data-testid="mobile-bottom-navigation"
    >
      <div className="grid grid-cols-5 items-center w-full max-w-[430px] mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isCurrentActive(item);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all relative ${
                active
                  ? "text-[#006BFF] font-semibold"
                  : "text-slate-500 hover:text-slate-800 active:scale-95"
              }`}
              data-testid={`bottom-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div
                className={`w-9 h-6.5 flex items-center justify-center rounded-full transition-all ${
                  active ? "bg-sky-50 text-[#006BFF]" : ""
                }`}
              >
                <Icon
                  className={`w-4.5 h-4.5 transition-transform ${
                    active ? "scale-110 stroke-[2.2]" : "stroke-[1.7]"
                  }`}
                />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 line-clamp-1 font-medium">
                {item.label}
              </span>
              {active && (
                <span className="absolute bottom-0 w-1 h-1 rounded-full bg-[#006BFF]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;
