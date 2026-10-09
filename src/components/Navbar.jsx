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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Zone 1: Single Wordmark */}
        <Link to="/" className="flex items-center gap-2.5 group" data-testid="brand-logo">
          <div className="w-7 h-7 rounded-md bg-[#0B1320] flex items-center justify-center text-white shrink-0 group-hover:bg-slate-800 transition-colors">
            <Waves className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <span className="font-['Outfit'] font-bold text-lg tracking-tight text-[#0B1320]">
            SwimHub
          </span>
        </Link>

        {/* Zone 2: Clean Text Nav Links with subtle hover indicator */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`text-xs font-medium transition-colors relative py-1 ${
                  active
                    ? "text-[#0B1320] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#0B1320]"
                    : "text-slate-600 hover:text-[#0B1320]"
                }`}
                data-testid={`nav-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="hidden md:flex items-center gap-3">
          <Link to="/admin">
            <Button
              variant="navy"
              size="sm"
              className="rounded-md h-8 px-3 text-xs font-medium gap-1.5"
              data-testid="nav-admin-btn"
            >
              <span>Portal Admin</span>
              <ArrowUpRight className="w-3 h-3 opacity-60" />
            </Button>
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <div className="md:hidden flex items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-md text-slate-700 hover:bg-slate-100"
            data-testid="mobile-menu-toggle"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-5 space-y-1.5 animate-in slide-in-from-top-2">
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
