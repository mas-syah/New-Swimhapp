import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Waves, Menu, X, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md transition-all">
      <div className="w-full px-4 h-14 flex items-center justify-between">
        {/* Zone 1: Single Wordmark */}
        <Link to="/" className="flex items-center gap-2 group" data-testid="brand-logo">
          <div className="w-7 h-7 rounded-md bg-[#0B1320] flex items-center justify-center text-white shrink-0 group-hover:bg-slate-800 transition-colors">
            <Waves className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <span className="font-['Outfit'] font-bold text-base tracking-tight text-[#0B1320]">
            SwimHub
          </span>
        </Link>

        {/* Mobile quick actions & menu toggle */}
        <div className="flex items-center gap-2">
          <Link to="/admin" data-testid="mobile-admin-shortcut">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md transition-colors">
              <span>Admin</span>
              <ArrowUpRight className="w-3 h-3 text-slate-500" />
            </span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-md text-slate-700 hover:bg-slate-100 transition-colors"
            data-testid="mobile-menu-toggle"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 pt-2 pb-5 space-y-1.5 animate-in slide-in-from-top-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-xs font-medium ${
                isActive(link.path)
                  ? "bg-slate-100 text-[#0B1320] font-semibold"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100">
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="navy" className="w-full rounded-md text-xs font-medium h-8">
                Portal Admin
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
