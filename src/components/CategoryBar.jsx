import React, { useRef } from "react";
import {
  Sparkles,
  GraduationCap,
  UserCheck,
  Trophy,
  Activity,
  Ticket,
  Ruler,
  Smile,
  ChevronLeft,
  ChevronRight,
  Waves,
} from "lucide-react";

export const SWIM_CATEGORIES = [
  { id: "all", label: "Semua Kategori", icon: Sparkles },
  { id: "sekolah", label: "Sekolah Renang", icon: GraduationCap },
  { id: "coach", label: "Pelatih Privat", icon: UserCheck },
  { id: "club", label: "Klub Atlet", icon: Trophy },
  { id: "terapi", label: "Hidroterapi", icon: Activity },
  { id: "pools", label: "Tiket Kolam", icon: Ticket },
  { id: "olimpiade", label: "Kolam 50m", icon: Ruler },
  { id: "anak", label: "Program Anak", icon: Smile },
];

export function CategoryBar({ activeCategory = "all", onSelectCategory }) {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const offset = direction === "left" ? -240 : 240;
      scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  return (
    <div className="relative border-b border-slate-200/70 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative flex items-center">
        {/* Left Scroll Button */}
        <button
          onClick={() => scroll("left")}
          className="hidden md:flex absolute left-2 z-10 w-7 h-7 rounded-lg border border-slate-200 bg-white shadow-xs items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Scrollable Container */}
        <div
          ref={scrollRef}
          className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar scroll-smooth px-2 sm:px-6 scrollbar-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {SWIM_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory && onSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all border shrink-0 ${
                  isActive
                    ? "bg-[#0B1320] text-white border-[#0B1320] shadow-xs"
                    : "bg-white text-slate-600 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50"
                }`}
                data-testid={`category-tab-${cat.id}`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-sky-400" : "text-slate-400"}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Scroll Button */}
        <button
          onClick={() => scroll("right")}
          className="hidden md:flex absolute right-2 z-10 w-7 h-7 rounded-lg border border-slate-200 bg-white shadow-xs items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default CategoryBar;
