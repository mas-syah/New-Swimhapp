import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Star, Waves } from "lucide-react";
import { formatRupiah, typeLabel } from "@/lib/apiClient";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { getProviderSlug } from "@/lib/utils";

export function ProviderCard({ provider }) {
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);
  const slug = getProviderSlug(provider);

  return (
    <article
      onClick={() => navigate(`/providers/${slug}`, { state: { provider } })}
      className="group bg-white rounded-[24px] overflow-hidden border border-black/[0.06] shadow-[0_20px_40px_rgba(11,42,111,0.08)] hover:shadow-[0_24px_48px_rgba(11,42,111,0.14)] hover:-translate-y-1 active:scale-[0.985] transition-all duration-300 flex flex-col justify-between cursor-pointer h-full"
      data-testid={`provider-card-${provider.id}`}
    >
      <div className="flex flex-col h-full">
        {/* Clickable Image Container with flush top, left, and right */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#2EC4B6] via-[#5AA2D8] to-[#8FC3E8]">
          <Link
            to={`/providers/${slug}`}
            state={{ provider }}
            className="block w-full h-full cursor-pointer relative"
            data-testid={`provider-card-image-${provider.id}`}
            aria-label={`Buka detail ${provider.name}`}
            onClick={(e) => e.stopPropagation()}
          >
            {!imageError && provider.image ? (
              <img
                src={provider.image}
                alt={provider.name}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#2EC4B6] via-[#5AA2D8] to-[#8FC3E8] text-white p-4 text-center">
                <Waves className="w-8 h-8 text-white/80 mb-1" />
                <span className="text-xs font-bold text-white drop-shadow-sm">{provider.name}</span>
              </div>
            )}

            {/* Gradient scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 opacity-60 pointer-events-none" />
          </Link>

          {/* Top-left Badge */}
          <div className="absolute top-3 left-3 z-10 pointer-events-none">
            <span className="inline-flex items-center gap-1 bg-white text-[#111827] text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs">
              <span>{typeLabel(provider.type)}</span>
            </span>
          </div>

          {/* Top-right Location Badge */}
          <div className="absolute top-3 right-3 z-10 pointer-events-none">
            <div className="px-2.5 py-1 rounded-full bg-[#111827]/85 backdrop-blur-sm text-white text-[11px] font-semibold flex items-center gap-1 shadow-xs">
              <span className="text-amber-300 text-[10px]">📍</span>
              <span>{provider.city}</span>
            </div>
          </div>

          {/* Bottom info pill */}
          {provider.schedule && (
            <div className="absolute bottom-3 left-3 z-10 pointer-events-none">
              <div className="px-2.5 py-1 rounded-full bg-[#111827]/80 backdrop-blur-sm text-white text-[10px] font-medium flex items-center gap-1 shadow-xs">
                <span>⏱ {provider.schedule}</span>
              </div>
            </div>
          )}
        </div>

        {/* Content details */}
        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <Link
              to={`/providers/${slug}`}
              state={{ provider }}
              onClick={(e) => e.stopPropagation()}
              className="block group/title"
            >
              <h3 className="font-['Sora'] font-bold text-[16px] text-[#0B2A6F] group-hover:text-[#0284C7] transition-colors leading-tight line-clamp-1 flex items-center gap-1.5">
                <span className="truncate">{provider.name}</span>
                {provider.verified && (
                  <VerifiedBadge size="sm" trainerName={provider.name} />
                )}
              </h3>
            </Link>
            <p className="mt-1.5 text-[12px] text-slate-500 line-clamp-2 leading-relaxed">
              {provider.specialties?.length ? provider.specialties.join(" · ") : provider.description}
            </p>
          </div>

          {/* Bottom stats: Rating & Price */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="h-7 px-2.5 rounded-full bg-slate-50 border border-slate-100 text-[11px] font-bold flex items-center gap-1 text-slate-700">
                {provider.review_count > 0 && provider.rating > 0 ? (
                  <>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{Number(provider.rating).toFixed(1)}</span>
                    <span className="text-slate-400 font-normal text-[10px]">({provider.review_count})</span>
                  </>
                ) : (
                  <span className="text-slate-600 font-medium text-[10px]">Baru</span>
                )}
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] text-slate-400 font-medium block leading-none mb-0.5">Mulai</span>
              <div className="flex items-baseline justify-end gap-0.5">
                <span className="font-['Sora'] font-[800] text-[#0B2A6F] text-[16px] tracking-tight tabular-nums">
                  {formatRupiah(provider.price_from)}
                </span>
                <span className="text-[11px] text-slate-400 font-normal">/{provider.price_unit || "sesi"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
