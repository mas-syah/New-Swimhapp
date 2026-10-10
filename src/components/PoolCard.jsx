import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Waves } from "lucide-react";
import { formatRupiah } from "@/lib/apiClient";

export function PoolCard({ pool }) {
  const [imageError, setImageError] = useState(false);
  const minTicketPrice = (() => {
    if (pool.ticket_types && pool.ticket_types.length > 0) {
      const valid = pool.ticket_types
        .map((t) => Number(t.price))
        .filter((p) => !isNaN(p) && p > 0);
      if (valid.length > 0) return Math.min(...valid);
    }
    return Number(pool.price_from || pool.price || 0);
  })();

  return (
    <article
      className="group bg-white rounded-[24px] p-3.5 border border-black/[0.06] shadow-[0_20px_40px_rgba(11,42,111,0.08)] hover:shadow-[0_24px_48px_rgba(11,42,111,0.14)] hover:-translate-y-1 active:scale-[0.985] transition-all duration-300 flex flex-col justify-between"
      data-testid={`pool-card-${pool.id}`}
    >
      <div>
        {/* Clickable Image Container with 16px radius & Badge */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#2EC4B6] via-[#5AA2D8] to-[#8FC3E8] rounded-[16px] border border-black/5">
          <Link
            to={`/pools/${pool.id}`}
            state={{ pool }}
            className="block w-full h-full cursor-pointer relative"
            data-testid={`pool-card-image-${pool.id}`}
            aria-label={`Buka detail ${pool.name}`}
          >
            {!imageError && pool.image ? (
              <img
                src={pool.image}
                alt={pool.name}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#2EC4B6] via-[#5AA2D8] to-[#8FC3E8] text-white p-4 text-center">
                <Waves className="w-8 h-8 text-white/80 mb-1" />
                <span className="text-xs font-bold text-white drop-shadow-sm">{pool.name}</span>
              </div>
            )}

            {/* Gradient scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 opacity-60 pointer-events-none" />
          </Link>

          {/* Category Badge */}
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm text-[#0B2A6F] text-[11px] font-bold px-3 py-1 rounded-full shadow-xs">
              <span>Kolam Renang</span>
            </span>
          </div>

          {/* Floating Info Pill on image */}
          <div className="absolute bottom-3 left-3 z-10 pointer-events-none">
            <div className="px-2.5 py-1 rounded-full bg-[#0B2A6F]/90 backdrop-blur-sm text-white text-[11px] font-bold flex items-center gap-1 shadow-xs">
              <span>◍ {pool.city} • {pool.length || "50m"}</span>
            </div>
          </div>
        </div>

        {/* Content details */}
        <div className="p-2 pt-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <Link to={`/pools/${pool.id}`} state={{ pool }}>
                <h3 className="font-['Sora'] font-bold text-[16px] text-[#0B2A6F] group-hover:text-[#0284C7] transition-colors leading-tight line-clamp-1">
                  {pool.name}
                </h3>
              </Link>
              <p className="mt-1 text-[12px] text-slate-500 line-clamp-1">
                {pool.address || pool.city}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-['Sora'] font-[800] text-[#0B2A6F] text-[16px] tracking-tight tabular-nums">
                {minTicketPrice > 0 ? formatRupiah(minTicketPrice) : "Gratis Masuk"}
              </div>
              <div className="text-[10px] text-slate-400">/orang</div>
            </div>
          </div>

          {/* Specs chips & CTA buttons */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="h-7 px-2.5 rounded-full bg-slate-100 text-[11px] font-bold flex items-center gap-1 text-slate-700">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span>{pool.rating ? pool.rating.toFixed(1) : "4.9"}</span>
              </div>
              <div className="h-7 px-2.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold flex items-center">
                Kedalaman {pool.depth || "1.5m"}
              </div>
            </div>

            <Link to={`/pools/${pool.id}`} state={{ pool }} data-testid={`pool-book-btn-${pool.id}`}>
              <button className="h-7 px-3.5 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] active:scale-95 text-white text-[11px] font-bold flex items-center gap-1 shadow-[0_4px_12px_rgba(11,42,111,0.2)] transition-all">
                <span>Tiket</span>
                <span className="text-[#D4FF00]">+</span>
              </button>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
