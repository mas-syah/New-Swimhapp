import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Star,
  Clock,
  Phone,
  MessageCircle,
  Navigation,
  Globe,
  Instagram,
  ChevronLeft,
  Share2,
  Waves,
} from "lucide-react";
import { api, formatRupiah, typeLabel, waLink, directionsUrl } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Reviews } from "@/components/Reviews";
import { toast } from "sonner";

export function ProviderDetail() {
  const { pid } = useParams();
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const fetchProvider = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/providers/${pid}`);
      setProvider(res.data);
    } catch (err) {
      console.error("Gagal memuat detail penyedia", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProvider();
  }, [pid]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Tautan profil berhasil disalin!");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400 text-xs">
        Memuat detail penyedia...
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-['Outfit'] text-2xl font-bold text-slate-800">
          Penyedia tidak ditemukan
        </h2>
        <Link to="/providers">
          <Button variant="outline" size="sm">Kembali ke Direktori</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-4 space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/providers"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0B1320] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Direktori Les & Pelatih</span>
        </Link>
        <Button
          variant="outline"
          size="sm"
          onClick={handleShare}
          className="h-8 rounded-md gap-1.5 text-xs font-medium border-slate-200"
        >
          <Share2 className="w-3.5 h-3.5" />
          Bagikan
        </Button>
      </div>

      {/* Main Details Layout */}
      <div className="flex flex-col gap-6">
        {/* Hero Image & Details */}
        <div className="space-y-6">
          <div className="rounded-xl overflow-hidden bg-white border border-slate-200/90 shadow-xs">
            {/* Clean Hero Image with Measured Contrast Scrim */}
            <div
              onClick={() => !imageError && provider.image && setShowPhotoModal(true)}
              className="relative aspect-[16/9] bg-slate-900 overflow-hidden cursor-pointer group"
              title="Klik untuk memperbesar foto"
            >
              {!imageError && provider.image ? (
                <img
                  src={provider.image}
                  alt={provider.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover group-hover:scale-[1.015] transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-400">
                  <Waves className="w-12 h-12 stroke-1 text-slate-600 mb-2" />
                  <span className="text-xs font-medium text-slate-400">{provider.name}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

              <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-white">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                    <span>{provider.city}</span>
                    <span aria-hidden="true">·</span>
                    <span>{typeLabel(provider.type)}</span>
                    {provider.verified && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400 font-medium">Terverifikasi</span>
                      </>
                    )}
                  </div>
                  <h1 className="font-['Outfit'] text-2xl sm:text-4xl font-bold text-white tracking-tight">
                    {provider.name}
                  </h1>
                  <p className="text-xs text-slate-300">
                    {provider.address || provider.city}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/20 text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-bold text-white tabular-nums">
                    {provider.rating ? provider.rating.toFixed(1) : "5.0"}
                  </span>
                  <span className="text-slate-300">
                    ({provider.review_count || 0} ulasan)
                  </span>
                </div>
              </div>
            </div>

            {/* Description & Details */}
            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="font-['Outfit'] font-bold text-base text-[#0B1320] mb-2">
                  Tentang Layanan & Pelatih
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {provider.description}
                </p>
              </div>

              {/* Specialties */}
              {provider.specialties && provider.specialties.length > 0 && (
                <div>
                  <h4 className="font-['Outfit'] font-bold text-xs uppercase tracking-wider text-slate-400 mb-2">
                    Spesialisasi & Fokus Latihan
                  </h4>
                  <div className="flex flex-wrap gap-2 text-xs text-slate-700">
                    {provider.specialties.map((spec, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-md bg-slate-100 font-medium text-slate-700 text-xs"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Schedule Info */}
              <div className="pt-4 border-t border-slate-100 flex items-start gap-3 text-xs text-slate-600">
                <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-800">Jadwal Operasional: </span>
                  <span>{provider.schedule || "Fleksibel sesuai kesepakatan"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews Component */}
          <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
            <Reviews
              targetType="provider"
              targetId={provider.id}
              onReviewAdded={fetchProvider}
            />
          </div>
        </div>

        {/* Contact Card */}
        <div className="w-full space-y-4">
          <div className="bg-white rounded-xl p-6 border border-slate-200/90 shadow-xs space-y-5">
            <div>
              <span className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider">
                Tarif Sesi
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-['Outfit'] font-bold text-2xl text-[#0B1320] tabular-nums">
                  {formatRupiah(provider.price_from)}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  /{provider.price_unit || "sesi"}
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              {provider.whatsapp && (
                <a
                  href={waLink(
                    provider.whatsapp,
                    `Halo ${provider.name}, saya melihat profil Anda di SwimHub dan berminat konsultasi untuk les renang.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                  data-testid="provider-detail-wa-btn"
                >
                  <Button className="w-full h-10 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-medium gap-2 text-xs">
                    <MessageCircle className="w-4 h-4" />
                    Hubungi via WhatsApp
                  </Button>
                </a>
              )}

              {provider.phone && (
                <a href={`tel:${provider.phone}`} className="block">
                  <Button variant="outline" className="w-full h-9 rounded-md text-slate-700 font-medium gap-2 text-xs border-slate-200">
                    <Phone className="w-3.5 h-3.5" />
                    Telepon: {provider.phone}
                  </Button>
                </a>
              )}

              <a
                href={directionsUrl({
                  lat: provider.lat,
                  lng: provider.lng,
                  address: provider.address,
                  name: provider.name,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button variant="ghost" className="w-full h-9 rounded-md text-slate-600 font-medium gap-2 text-xs">
                  <Navigation className="w-3.5 h-3.5 text-slate-400" />
                  Buka Petunjuk Arah Maps
                </Button>
              </a>
            </div>

            {(provider.instagram || provider.website) && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-500">
                {provider.instagram && (
                  <a
                    href={`https://instagram.com/${provider.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-slate-900 transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    <span>@{provider.instagram}</span>
                  </a>
                )}
                {provider.website && (
                  <a
                    href={provider.website.startsWith("http") ? provider.website : `https://${provider.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-slate-900 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Website</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      <Dialog open={showPhotoModal} onOpenChange={setShowPhotoModal}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden border-0 bg-transparent shadow-2xl">
          <div className="relative bg-black rounded-xl overflow-hidden">
            <img
              src={provider.image}
              alt={provider.name}
              referrerPolicy="no-referrer"
              className="w-full max-h-[85vh] object-contain mx-auto"
            />
            <div className="p-4 bg-slate-900/90 text-white flex items-center justify-between">
              <div>
                <h4 className="font-['Outfit'] font-bold text-sm text-white">{provider.name}</h4>
                <p className="text-xs text-slate-400">{provider.city} · {provider.address}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPhotoModal(false)}
                className="h-8 text-xs border-slate-700 text-white hover:bg-slate-800"
              >
                Tutup
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Mobile Sticky Contact Bar */}
      <div className="lg:hidden fixed bottom-14 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-500 font-medium block">Biaya Layanan</span>
          <div className="flex items-baseline gap-1">
            <span className="font-['Outfit'] font-bold text-sm text-[#0B1320] tabular-nums">
              {formatRupiah(provider.price_from)}
            </span>
            <span className="text-[10px] text-slate-500">/{provider.price_unit || "sesi"}</span>
          </div>
        </div>
        {provider.whatsapp && (
          <a
            href={waLink(
              provider.whatsapp,
              `Halo ${provider.name}, saya melihat profil Anda di SwimHub dan ingin bertanya tentang jadwal & biaya les renang.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="mobile-sticky-wa-btn"
          >
            <Button className="h-9 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium gap-1.5 text-xs shadow-xs">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Chat WhatsApp</span>
            </Button>
          </a>
        )}
      </div>
    </div>
  );
}
