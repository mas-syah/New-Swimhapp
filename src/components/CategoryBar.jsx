import React, { useRef } from "react";
import {
  Sparkles,
  GraduationCap,
  UserCheck,
  Trophy,
  Activity,
  Ticket,
  Waves,
  Sun,
} from "lucide-react";

export const SWIM_CATEGORIES = [
  { id: "all", label: "Semua Kategori", icon: Sparkles },
  { id: "coach", label: "Pelatih Privat", icon: UserCheck },
  { id: "sekolah", label: "Sekolah Renang", icon: GraduationCap },
  { id: "pools", label: "Kolam Renang & Tiket", icon: Waves },
  { id: "club", label: "Klub Renang", icon: Trophy },
  { id: "terapi", label: "Terapi Air (Hydro)", icon: Activity },
  { id: "anak", label: "Anak & Balita", icon: Sun },
];

export function CategoryBar({ activeCategory = "all", onSelectCategory }) {
  const scrollRef = useRef(null);

  return (
    <div className="relative bg-transparent py-2">
      <div className="w-full relative flex items-center">
        {/* Scrollable Container */}
        <div
          ref={scrollRef}
          className="flex items-center gap-2 overflow-x-auto py-1 px-5 sm:px-0 no-scrollbar scroll-smooth scrollbar-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {SWIM_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory && onSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 ${
                  isActive
                    ? "bg-[#0B2A6F] text-white shadow-[0_4px_14px_rgba(11,42,111,0.25)] scale-[1.02]"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 hover:text-[#0B2A6F]"
                }`}
                data-testid={`category-tab-${cat.id}`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#D4FF00]" : "text-slate-400"}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CategoryBar;
