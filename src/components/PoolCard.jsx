import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Star, Waves } from "lucide-react";
import { formatRupiah } from "@/lib/apiClient";
import { getPoolSlug } from "@/lib/utils";

export function PoolCard({ pool }) {
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);
  const slug = getPoolSlug(pool);
  const minTicketPrice = (() => {
    if (pool.ticket_types && pool.ticket_types.length > 0) {
      const valid = pool.ticket_types
        .flatMap((t) => [t.price_weekday, t.price_weekend, t.price].map(Number))
        .filter((p) => !isNaN(p) && p > 0);
      if (valid.length > 0) return Math.min(...valid);
    }
    return Number(pool.price_from || pool.price || 0);
  })();

  return (
    <article
      onClick={() => navigate(`/pools/${slug}`, { state: { pool } })}
      className="group bg-white rounded-[24px] overflow-hidden border border-black/[0.06] shadow-[0_20px_40px_rgba(11,42,111,0.08)] hover:shadow-[0_24px_48px_rgba(11,42,111,0.14)] hover:-translate-y-1 active:scale-[0.985] transition-all duration-300 flex flex-col justify-between cursor-pointer h-full"
      data-testid={`pool-card-${pool.id}`}
    >
      <div className="flex flex-col h-full">
        {/* Clickable Image Container with flush top, left, and right */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#2EC4B6] via-[#5AA2D8] to-[#8FC3E8]">
          <Link
            to={`/pools/${slug}`}
            state={{ pool }}
            className="block w-full h-full cursor-pointer relative"
            data-testid={`pool-card-image-${pool.id}`}
            aria-label={`Buka detail ${pool.name}`}
            onClick={(e) => e.stopPropagation()}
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
          <div className="absolute top-3 left-3 z-10 pointer-events-none">
            <span className="inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm text-[#0B2A6F] text-[11px] font-bold px-3 py-1 rounded-full shadow-xs">
              <span>Kolam Renang</span>
              {pool.booking_disabled && (
                <span className="text-[10px] text-amber-600 font-semibold ml-0.5">• Info Akses</span>
              )}
            </span>
          </div>

          {/* Top-right Location Badge */}
          <div className="absolute top-3 right-3 z-10 pointer-events-none">
            <div className="px-2.5 py-1 rounded-full bg-[#111827]/85 backdrop-blur-sm text-white text-[11px] font-semibold flex items-center gap-1 shadow-xs">
              <span className="text-amber-300 text-[10px]">📍</span>
              <span>{pool.city}</span>
            </div>
          </div>

          {/* Floating Info Pill on image */}
          {pool.length && (
            <div className="absolute bottom-3 left-3 z-10 pointer-events-none">
              <div className="px-2.5 py-1 rounded-full bg-[#111827]/80 backdrop-blur-sm text-white text-[10px] font-medium flex items-center gap-1 shadow-xs">
                <span>Panjang {pool.length}</span>
              </div>
            </div>
          )}
        </div>

        {/* Content details */}
        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <Link
              to={`/pools/${slug}`}
              state={{ pool }}
              onClick={(e) => e.stopPropagation()}
              className="block group/title"
            >
              <h3 className="font-['Sora'] font-bold text-[16px] text-[#0B2A6F] group-hover:text-[#0284C7] transition-colors leading-tight line-clamp-1">
                {pool.name}
              </h3>
            </Link>
            <p className="mt-1.5 text-[12px] text-slate-500 line-clamp-2 leading-relaxed">
              {pool.description || pool.address || pool.city}
            </p>
          </div>

          {/* Specs chips & Price */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="h-7 px-2.5 rounded-full bg-slate-50 border border-slate-100 text-[11px] font-bold flex items-center gap-1 text-slate-700">
                {pool.review_count > 0 && pool.rating > 0 ? (
                  <>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{Number(pool.rating).toFixed(1)}</span>
                    <span className="text-slate-400 font-normal text-[10px]">({pool.review_count})</span>
                  </>
                ) : (
                  <span className="text-slate-600 font-medium text-[10px]">Baru</span>
                )}
              </div>
            </div>

            {pool.booking_disabled ? (
              <div className="text-right shrink-0">
                <span className="text-[10px] text-amber-600 font-bold block leading-none mb-0.5">Akses Kolam</span>
                <span className="inline-block text-[11px] font-bold text-slate-700 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full">
                  Info & Reservasi
                </span>
              </div>
            ) : (
              <div className="text-right shrink-0">
                <span className="text-[10px] text-slate-400 font-medium block leading-none mb-0.5">Tiket</span>
                <div className="flex items-baseline justify-end gap-0.5">
                  <span className="font-['Sora'] font-[800] text-[#0B2A6F] text-[16px] tracking-tight tabular-nums">
                    {minTicketPrice > 0 ? formatRupiah(minTicketPrice) : "Gratis Masuk"}
                  </span>
                  {minTicketPrice > 0 && (
                    <span className="text-[11px] text-slate-400 font-normal">/org</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
