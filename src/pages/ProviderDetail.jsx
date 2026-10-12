import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Star,
  Clock,
  MessageCircle,
  Navigation,
  MapPin,
  Globe,
  Instagram,
  ChevronLeft,
  Share2,
  Waves,
  Flag,
} from "lucide-react";
import { api, formatRupiah, typeLabel, waLink, directionsUrl } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Reviews } from "@/components/Reviews";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { toast } from "sonner";
import { SEO } from "@/components/SEO";
import { getProviderSlug } from "@/lib/utils";
import { ReportErrorModal } from "@/components/ReportErrorModal";

export function ProviderDetail() {
  const { pid } = useParams();
  const location = useLocation();
  const initialProvider = location.state?.provider || null;

  const [provider, setProvider] = useState(initialProvider);
  const [loading, setLoading] = useState(!initialProvider);
  const [imageError, setImageError] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Floating tariff & action bar: auto-hide when scrolled to or past the tariff card section
  const [showFloatingTariff, setShowFloatingTariff] = useState(true);
  const cardSectionRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!cardSectionRef.current) return;
      const rect = cardSectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // When the card section top reaches near the bottom of viewport (user enters the section), hide floating bar
      if (rect.top <= windowHeight - 80) {
        setShowFloatingTariff(false);
      } else {
        setShowFloatingTariff(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [provider]);

  const fetchProvider = async () => {
    try {
      if (!provider) {
        setLoading(true);
      }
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

  useEffect(() => {
    if (provider) {
      const canonicalSlug = getProviderSlug(provider);
      if (canonicalSlug && pid !== canonicalSlug && typeof window !== "undefined") {
        window.history.replaceState(null, "", `/providers/${canonicalSlug}`);
      }
    }
  }, [provider, pid]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Tautan profil berhasil disalin!");
    }
  };

  if (loading && !provider) {
    return (
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-6 md:px-10 py-8 space-y-8 animate-pulse">
        <div className="h-6 w-36 bg-slate-200 rounded-full" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-[28px] overflow-hidden bg-white border border-slate-200 p-4 space-y-4">
              <div className="aspect-[16/10] bg-slate-200 rounded-2xl" />
              <div className="space-y-3 pt-2">
                <div className="h-7 w-3/4 bg-slate-200 rounded-lg" />
                <div className="h-4 w-1/2 bg-slate-200 rounded-lg" />
                <div className="flex gap-2 pt-2">
                  <div className="h-7 w-20 bg-slate-200 rounded-full" />
                  <div className="h-7 w-24 bg-slate-200 rounded-full" />
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-[28px] p-6 bg-white border border-slate-200 space-y-4">
              <div className="h-6 w-32 bg-slate-200 rounded" />
              <div className="h-10 bg-slate-200 rounded-xl" />
              <div className="h-12 bg-slate-200 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">
          Penyedia tidak ditemukan
        </h2>
        <Link to="/providers">
          <Button variant="outline" size="sm">Kembali ke Direktori</Button>
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-[1280px] w-full px-5 sm:px-6 md:px-10 py-8 space-y-8 pb-28"
    >
      <SEO
        title={`${provider.name} - ${typeLabel(provider.type)} di ${provider.city} | SwimHub`}
        description={`${provider.name} (${typeLabel(provider.type)}) di ${provider.city}: ${provider.description ? provider.description.slice(0, 140) : "Les dan pelatihan renang"}... Hubungi langsung via WhatsApp.`}
        image={provider.image}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "SportsClub",
          "name": provider.name,
          "description": provider.description,
          "image": provider.image,
          "address": {
            "@type": "PostalAddress",
            "streetAddress": provider.address,
            "addressLocality": provider.city,
            "addressCountry": "ID"
          },
          ...(provider.lat && provider.lng ? {
            "geo": {
              "@type": "GeoCoordinates",
              "latitude": provider.lat,
              "longitude": provider.lng
            }
          } : {}),
          ...(provider.review_count > 0 ? {
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": provider.rating,
              "reviewCount": provider.review_count
            }
          } : {})
        }}
      />

      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/providers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#0B2A6F] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Direktori Les & Pelatih</span>
        </Link>
        <Button
          variant="outline"
          size="default"
          onClick={handleShare}
          className="h-10 rounded-full px-5 gap-2 text-xs sm:text-sm font-bold border-slate-200 bg-white hover:bg-slate-50 shadow-2xs"
        >
          <Share2 className="w-4 h-4 text-slate-700" />
          Bagikan
        </Button>
      </div>

      {/* Main Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Hero Image & Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-[28px] overflow-hidden bg-white border border-black/[0.06] shadow-[0_20px_40px_rgba(11,42,111,0.08)]">
            {/* Clean Hero Image with Measured Contrast Scrim */}
            <div className="relative aspect-[16/10] bg-[#0B2A6F] overflow-hidden">
              {!imageError && provider.image ? (
                <img
                  src={provider.image}
                  alt={provider.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover scale-105"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#0B2A6F] text-white">
                  <Waves className="w-12 h-12 stroke-1 text-[#D6FF57] mb-2" />
                  <span className="text-xs font-bold">{provider.name}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

              <div className="absolute bottom-5 left-5 right-5 flex flex-col justify-end gap-2.5 text-white">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 bg-[#D6FF57] text-[#121826] text-[10px] font-extrabold uppercase px-3 py-1 rounded-full shadow-sm">
                    {typeLabel(provider.type)}
                  </span>
                  {provider.review_count > 0 && provider.rating > 0 ? (
                    <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/25 text-xs">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-extrabold text-white tabular-nums">
                        {Number(provider.rating).toFixed(1)}
                      </span>
                      <span className="text-white/80">
                        ({provider.review_count})
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/25 text-xs">
                      <span className="font-bold text-white/90">Baru</span>
                      <span className="text-white/70">(0 ulasan)</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                      {provider.name}
                    </h1>
                    {provider.verified && (
                      <VerifiedBadge
                        size="md"
                        trainerName={provider.name}
                        showTooltip={true}
                      />
                    )}
                  </div>
                  <p className="text-xs text-white/80 mt-0.5">
                    {provider.address || provider.city}
                  </p>
                </div>

                {/* Floating Specs Row (Visible on sm+ screens so mobile image remains clean and unobstructed) */}
                <div className="hidden sm:flex items-center gap-2 pt-1 overflow-x-auto no-scrollbar scrollbar-none">
                  <div className="bg-white/25 backdrop-blur-md border border-white/30 rounded-full px-3 py-1 text-center shrink-0">
                    <span className="text-[9px] uppercase tracking-wider text-white/70 block">Spot</span>
                    <span className="text-xs font-extrabold">{provider.city}</span>
                  </div>
                  <div className="bg-white/25 backdrop-blur-md border border-white/30 rounded-full px-3 py-1 text-center shrink-0">
                    <span className="text-[9px] uppercase tracking-wider text-white/70 block">Jadwal</span>
                    <span className="text-xs font-extrabold">{provider.schedule || "Fleksibel"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Quick Info Specs Bar (Shown under the photo on mobile so photo remains spacious and visible) */}
            <div className="sm:hidden px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-around gap-2 text-center">
              <div className="flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Spot / Lokasi</span>
                <span className="text-xs font-bold text-slate-800 line-clamp-1">{provider.city || "Seluruh Area"}</span>
              </div>
              <div className="w-px h-7 bg-slate-200" />
              <div className="flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Jadwal Latihan</span>
                <span className="text-xs font-bold text-slate-800 line-clamp-1">{provider.schedule || "Fleksibel"}</span>
              </div>
            </div>

            {/* Description & Details */}
            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-base text-[#121826] mb-1.5">
                  About This Instructor & Lesson
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed whitespace-pre-line">
                  {provider.description}
                </p>
              </div>

              {/* Specialties */}
              {provider.specialties && provider.specialties.length > 0 && (
                <div>
                  <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider text-[#6B7280] mb-2">
                    Spesialisasi & Fokus Latihan
                  </h4>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {provider.specialties.map((spec, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-full bg-white border border-[#E5E7EB] font-semibold text-[#121826] text-xs shadow-2xs"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Schedule Info */}
              <div className="pt-3 border-t border-black/5 flex items-start gap-3 text-xs text-[#6B7280]">
                <Clock className="w-4 h-4 text-[#0B2A6F] mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold text-[#121826]">Jadwal Operasional: </span>
                  <span>{provider.schedule || "Fleksibel sesuai kesepakatan"}</span>
                </div>
              </div>

              {/* Directions / Petunjuk Arah */}
              <div className="pt-3 border-t border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-3 text-[#6B7280] min-w-0">
                  <MapPin className="w-4 h-4 text-[#0B2A6F] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-bold text-[#121826] block">Lokasi & Area Latihan:</span>
                    <span className="line-clamp-2">{provider.address || `${provider.city}, Indonesia`}</span>
                  </div>
                </div>
                <a
                  href={directionsUrl({
                    lat: provider.lat,
                    lng: provider.lng,
                    address: provider.address,
                    name: provider.name,
                    maps_url: provider.maps_url || provider.google_maps_url,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full border-slate-200 hover:border-[#0B2A6F] hover:bg-slate-50 text-[#0B2A6F] font-bold gap-2 text-xs h-9 px-4 shadow-2xs cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#0B2A6F]" />
                    <span>Petunjuk Arah Google Maps</span>
                  </Button>
                </a>
              </div>

              {/* Social Media & Web Links */}
              {(provider.instagram || provider.threads || provider.website) && (
                <div className="pt-3 border-t border-black/5">
                  <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider text-[#6B7280] mb-2.5">
                    Sosial Media & Website
                  </h4>
                  <div className="flex items-center flex-wrap gap-2.5 text-xs text-[#6B7280]">
                    {provider.instagram && (
                      <a
                        href={`https://instagram.com/${provider.instagram.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-pink-50 border border-slate-200 hover:border-pink-200 text-slate-700 hover:text-pink-700 font-semibold transition-all shadow-2xs"
                        title="Kunjungi Instagram"
                      >
                        <Instagram className="w-3.5 h-3.5 text-pink-600" />
                        <span>@{provider.instagram.replace(/^@/, "")}</span>
                      </a>
                    )}
                    {provider.threads && (
                      <a
                        href={`https://threads.net/@${provider.threads.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-black font-semibold transition-all shadow-2xs"
                        title="Kunjungi Threads"
                      >
                        <span className="font-mono text-xs font-black px-1 rounded bg-black text-white leading-none py-0.5">@</span>
                        <span>@{provider.threads.replace(/^@/, "")}</span>
                      </a>
                    )}
                    {provider.website && (
                      <a
                        href={provider.website.startsWith("http") ? provider.website : `https://${provider.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-200 text-slate-700 hover:text-sky-700 font-semibold transition-all shadow-2xs"
                      >
                        <Globe className="w-3.5 h-3.5 text-sky-600" />
                        <span>Website</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Report Data Error / Update Info Button */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                <span className="text-[11px] text-slate-400">
                  Data profil pelatih/sekolah renang SwimHub
                </span>
                <button
                  type="button"
                  onClick={() => setShowReportModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-600 hover:text-rose-600 text-[11px] font-semibold transition-all shadow-2xs cursor-pointer active:scale-95"
                  data-testid="report-provider-btn-main"
                  title="Laporkan jika menemukan tarif atau informasi yang tidak sesuai"
                >
                  <Flag className="w-3.5 h-3.5 text-rose-500" />
                  <span>Laporkan Kesalahan Data</span>
                </button>
              </div>
            </div>
          </div>

          {/* Reviews Component */}
          <div className="bg-white rounded-[28px] p-6 border border-black/[0.06] shadow-[0_20px_40px_rgba(11,42,111,0.06)]">
            <Reviews
              targetType="provider"
              targetId={provider.id}
              onReviewAdded={fetchProvider}
            />
          </div>
        </div>

        {/* Contact Card Column */}
        <div id="contact-section" ref={cardSectionRef} className="lg:col-span-5 lg:sticky lg:top-24 w-full space-y-4">
          <div className="bg-white rounded-[28px] p-5 sm:p-6 border border-[#E5E7EB] shadow-[0_12px_32px_rgba(11,42,111,0.08)] space-y-4">
            <div>
              <span className="text-[10px] uppercase font-extrabold text-[#6B7280] tracking-wider">
                Tarif Sesi / Program
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-['Plus_Jakarta_Sans'] font-extrabold text-2xl text-[#0B2A6F] tabular-nums">
                  {formatRupiah(provider.price_from)}
                </span>
                <span className="text-xs text-[#6B7280] font-medium">
                  /{provider.price_unit || "sesi"}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-black/5">
              {(provider.whatsapp || provider.phone) && (
                <a
                  href={waLink(
                    provider.whatsapp || provider.phone,
                    `Halo ${provider.name}, saya melihat profil Anda di SwimHub dan berminat konsultasi untuk kelas/pelatihan renang.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                  data-testid="provider-detail-wa-btn"
                >
                  <Button className="w-full h-12 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] text-white font-bold gap-2 text-xs sm:text-sm shadow-[0_12px_24px_rgba(11,42,111,0.22)]">
                    <MessageCircle className="w-4 h-4 text-[#D6FF57]" />
                    Hubungi via WhatsApp
                  </Button>
                </a>
              )}
            </div>

            {/* Report Data Error Button in Sidebar */}
            <div className="pt-2 text-center border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer py-1 px-3 rounded-full hover:bg-rose-50/70"
                data-testid="report-provider-btn-sidebar"
              >
                <Flag className="w-3 h-3 text-slate-400" />
                <span>Ada informasi yang keliru? Laporkan di sini</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Tariff & Action Bar (Auto-hide ketika scroll melewati card section tarif) */}
      <div
        className={`lg:hidden fixed bottom-[84px] md:bottom-5 left-4 right-4 max-w-md md:max-w-lg mx-auto z-40 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl px-4 py-2.5 shadow-[0_16px_36px_rgba(11,42,111,0.18)] flex items-center justify-between transition-all duration-300 ease-in-out ${
          showFloatingTariff
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <div>
          <span className="text-[10px] text-slate-500 font-semibold block uppercase tracking-wider">Tarif Sesi</span>
          <div className="flex items-baseline gap-1">
            <span className="font-['Sora'] font-extrabold text-sm sm:text-base text-[#0B2A6F] tabular-nums">
              {formatRupiah(provider.price_from)}
            </span>
            <span className="text-[10px] text-slate-500 font-medium">/{provider.price_unit || "sesi"}</span>
          </div>
        </div>
        {provider.whatsapp ? (
          <a
            href={waLink(
              provider.whatsapp,
              `Halo ${provider.name}, saya melihat profil Anda di SwimHub dan ingin bertanya tentang jadwal & biaya les renang.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="mobile-sticky-wa-btn"
          >
            <Button className="h-10 px-5 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] text-white font-bold gap-1.5 text-xs sm:text-sm shadow-md active:scale-95 transition-all">
              <MessageCircle className="w-3.5 h-3.5 text-[#D4FF00]" />
              <span>WhatsApp</span>
            </Button>
          </a>
        ) : (
          <Button
            onClick={() => {
              if (cardSectionRef.current) {
                cardSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }}
            className="h-10 px-5 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] text-white font-bold text-xs sm:text-sm shadow-md active:scale-95 transition-all"
          >
            Hubungi
          </Button>
        )}
      </div>

      {/* Report Data Error Modal */}
      <ReportErrorModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        targetType="provider"
        target={provider}
      />
    </motion.div>
  );
}
