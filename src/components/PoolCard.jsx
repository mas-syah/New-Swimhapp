import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Star, ArrowRight, Waves, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { formatRupiah } from "@/lib/apiClient";

export function PoolCard({ pool }) {
  const [imageError, setImageError] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const minTicketPrice =
    pool.ticket_types && pool.ticket_types.length > 0
      ? Math.min(...pool.ticket_types.map((t) => t.price))
      : 0;

  return (
    <>
      <article
        className="group bg-white rounded-xl border border-slate-200/80 overflow-hidden hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between"
        data-testid={`pool-card-${pool.id}`}
      >
        <div>
          {/* Clickable Image Container with Fallback */}
          <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 border-b border-slate-100">
            <Link
              to={`/pools/${pool.id}`}
              className="block w-full h-full cursor-pointer"
              data-testid={`pool-card-image-${pool.id}`}
              aria-label={`Buka detail ${pool.name}`}
            >
              {!imageError && pool.image ? (
                <img
                  src={pool.image}
                  alt={pool.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400">
                  <Waves className="w-8 h-8 stroke-1 text-slate-300 mb-1" />
                  <span className="text-[11px] font-medium text-slate-400">{pool.name}</span>
                </div>
              )}
            </Link>

            {/* Quick Preview Button */}
            {!imageError && pool.image && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowImageModal(true);
                }}
                className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                title="Perbesar Foto"
                aria-label="Perbesar Foto"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Content */}
          <div className="p-5 space-y-2.5">
            {/* Unboxed Metadata */}
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span>{pool.city}</span>
              {pool.length && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>{pool.length}</span>
                </>
              )}
              {pool.depth && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>{pool.depth}</span>
                </>
              )}
            </div>

            <Link to={`/pools/${pool.id}`}>
              <h3 className="font-['Outfit'] font-bold text-base text-[#0B1320] group-hover:text-sky-700 transition-colors line-clamp-1">
                {pool.name}
              </h3>
            </Link>

            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {pool.description}
            </p>

            {/* Clean facilities line */}
            {pool.facilities && pool.facilities.length > 0 && (
              <div className="text-xs text-slate-500 pt-0.5">
                <span className="text-slate-400">Fasilitas: </span>
                {pool.facilities.slice(0, 3).join(", ")}
                {pool.facilities.length > 3 && ` +${pool.facilities.length - 3}`}
              </div>
            )}
          </div>
        </div>

        {/* Footer Price & Booking CTA */}
        <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-['Outfit'] font-bold text-[#0B1320] text-sm tabular-nums">
                {minTicketPrice > 0 ? formatRupiah(minTicketPrice) : "Gratis"}
              </span>
              <span className="text-xs text-slate-500">/orang</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-slate-700">{pool.rating ? pool.rating.toFixed(1) : "4.8"}</span>
              <span>({pool.review_count || 0})</span>
            </div>
          </div>

          <Link to={`/pools/${pool.id}`} data-testid={`pool-book-btn-${pool.id}`}>
            <Button
              variant="navy"
              size="sm"
              className="h-8 rounded-md text-xs font-medium px-3 gap-1"
            >
              <span>Pesan Tiket</span>
              <ArrowRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
      </article>

      {/* Lightbox Preview Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-0 bg-transparent shadow-2xl">
          <div className="relative bg-black rounded-xl overflow-hidden">
            <img
              src={pool.image}
              alt={pool.name}
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain mx-auto"
            />
            <div className="p-4 bg-slate-900/90 text-white flex items-center justify-between">
              <div>
                <h4 className="font-['Outfit'] font-bold text-sm text-white">{pool.name}</h4>
                <p className="text-xs text-slate-400">{pool.city} {pool.length ? `· ${pool.length}` : ""}</p>
              </div>
              <Link to={`/pools/${pool.id}`} onClick={() => setShowImageModal(false)}>
                <Button variant="accent" size="sm" className="h-8 text-xs font-medium">
                  Pesan Tiket Masuk
                </Button>
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
