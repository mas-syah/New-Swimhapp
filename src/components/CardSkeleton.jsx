import React from "react";

export function CardSkeleton() {
  return (
    <div
      className="bg-white rounded-[24px] overflow-hidden border border-slate-200/80 shadow-[0_12px_28px_rgba(11,42,111,0.05)] flex flex-col justify-between h-full min-h-[340px] animate-pulse"
      data-testid="card-skeleton"
    >
      <div className="flex flex-col h-full">
        {/* Aspect Ratio Image Skeleton */}
        <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 overflow-hidden animate-shimmer">
          {/* Top-left badge placeholder */}
          <div className="absolute top-3 left-3 w-20 h-5 bg-white/70 backdrop-blur-xs rounded-full" />
          {/* Top-right location badge placeholder */}
          <div className="absolute top-3 right-3 w-16 h-5 bg-slate-800/20 backdrop-blur-xs rounded-full" />
        </div>

        {/* Content details skeleton */}
        <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            {/* Title */}
            <div className="h-5 bg-slate-200 rounded-lg w-3/4 animate-shimmer" />

            {/* Description lines */}
            <div className="space-y-1.5 pt-1">
              <div className="h-3 bg-slate-100 rounded w-full" />
              <div className="h-3 bg-slate-100 rounded w-4/5" />
            </div>
          </div>

          {/* Specs & Price footer row */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="h-6 w-16 bg-slate-100 rounded-full" />
            <div className="space-y-1 flex flex-col items-end">
              <div className="h-2.5 w-10 bg-slate-100 rounded" />
              <div className="h-4 w-20 bg-slate-200 rounded-md animate-shimmer" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CardsSliderSkeleton({ title = "Memuat data...", subtitle = "Menyiapkan rekomendasi terbaik untuk Anda" }) {
  return (
    <div className="space-y-4">
      {/* Header Skeleton */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="h-6 sm:h-7 w-48 sm:w-64 bg-slate-200 rounded-xl animate-shimmer mb-1.5" />
          <div className="h-3.5 sm:h-4 w-60 sm:w-80 bg-slate-100 rounded-md" />
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100" />
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100" />
        </div>
      </div>

      {/* Horizontal Slider Skeleton */}
      <div className="cards-slider-container flex items-stretch gap-6 overflow-x-auto pt-3 pb-[3rem] pl-[2rem] sm:pl-4 pr-4 -mx-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="w-[280px] sm:w-[300px] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 flex flex-col"
          >
            <CardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}

export default CardSkeleton;
