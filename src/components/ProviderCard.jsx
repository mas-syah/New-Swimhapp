import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Star, MessageCircle, Waves, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { formatRupiah, typeLabel, waLink } from "@/lib/apiClient";

export function ProviderCard({ provider }) {
  const [imageError, setImageError] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  return (
    <>
      <article
        className="group bg-white rounded-xl border border-slate-200/80 overflow-hidden hover:border-slate-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between"
        data-testid={`provider-card-${provider.id}`}
      >
        <div>
          {/* Clickable Image Container with Resilient Fallback */}
          <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 border-b border-slate-100">
            <Link
              to={`/providers/${provider.id}`}
              className="block w-full h-full cursor-pointer"
              data-testid={`provider-card-image-${provider.id}`}
              aria-label={`Buka detail ${provider.name}`}
            >
              {!imageError && provider.image ? (
                <img
                  src={provider.image}
                  alt={provider.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400">
                  <Waves className="w-8 h-8 stroke-1 text-slate-300 mb-1" />
                  <span className="text-[11px] font-medium text-slate-400">{provider.name}</span>
                </div>
              )}
            </Link>

            {/* Quick Preview Button */}
            {!imageError && provider.image && (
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
            {/* Unboxed Metadata (Zero-pill discipline) */}
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span>{provider.city}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>{typeLabel(provider.type)}</span>
              {provider.verified && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-emerald-700 font-medium">Terverifikasi</span>
                </>
              )}
            </div>

            <Link to={`/providers/${provider.id}`}>
              <h3 className="font-['Outfit'] font-bold text-base text-[#0B1320] group-hover:text-sky-700 transition-colors line-clamp-1">
                {provider.name}
              </h3>
            </Link>

            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {provider.description}
            </p>

            {/* Clean specialties list without heavy pills */}
            {provider.specialties && provider.specialties.length > 0 && (
              <div className="text-xs text-slate-500 pt-0.5">
                <span className="text-slate-400">Fokus: </span>
                {provider.specialties.slice(0, 3).join(", ")}
                {provider.specialties.length > 3 && ` +${provider.specialties.length - 3}`}
              </div>
            )}
          </div>
        </div>

        {/* Footer Price & Clean Actions */}
        <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-['Outfit'] font-bold text-[#0B1320] text-sm tabular-nums">
                {formatRupiah(provider.price_from)}
              </span>
              <span className="text-xs text-slate-500">/{provider.price_unit || "sesi"}</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-slate-700">{provider.rating ? provider.rating.toFixed(1) : "5.0"}</span>
              <span>({provider.review_count || 0})</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {provider.whatsapp && (
              <a
                href={waLink(
                  provider.whatsapp,
                  `Halo ${provider.name}, saya melihat profil Anda di SwimHub dan ingin bertanya tentang program les renang.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                title="Chat WhatsApp"
                data-testid={`provider-wa-${provider.id}`}
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-md text-emerald-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-200"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                </Button>
              </a>
            )}
            <Link to={`/providers/${provider.id}`} data-testid={`provider-detail-btn-${provider.id}`}>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-md text-xs font-medium px-3 text-[#0B1320] hover:bg-slate-50 border-slate-200"
              >
                Lihat Profil
              </Button>
            </Link>
          </div>
        </div>
      </article>

      {/* Lightbox Preview Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-0 bg-transparent shadow-2xl">
          <div className="relative bg-black rounded-xl overflow-hidden">
            <img
              src={provider.image}
              alt={provider.name}
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain mx-auto"
            />
            <div className="p-4 bg-slate-900/90 text-white flex items-center justify-between">
              <div>
                <h4 className="font-['Outfit'] font-bold text-sm text-white">{provider.name}</h4>
                <p className="text-xs text-slate-400">{provider.city} · {typeLabel(provider.type)}</p>
              </div>
              <Link to={`/providers/${provider.id}`} onClick={() => setShowImageModal(false)}>
                <Button variant="accent" size="sm" className="h-8 text-xs font-medium">
                  Buka Profil
                </Button>
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
