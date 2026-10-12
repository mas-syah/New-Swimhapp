import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Star,
  MapPin,
  Clock,
  Ruler,
  Waves,
  Navigation,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Maximize2,
  X,
  Plus,
  Minus,
  Check,
  Copy,
  Instagram,
  Globe,
  Info,
  Building2,
  Phone,
  MessageSquare,
  Flag,
} from "lucide-react";
import { api, formatRupiah, directionsUrl } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Reviews } from "@/components/Reviews";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { SEO } from "@/components/SEO";
import { getPoolSlug } from "@/lib/utils";
import { ReportErrorModal } from "@/components/ReportErrorModal";

export function PoolDetail() {
  const { pid } = useParams();
  const location = useLocation();
  const initialPool = location.state?.pool || null;

  const [pool, setPool] = useState(initialPool);
  const [loading, setLoading] = useState(!initialPool);
  const [imageError, setImageError] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loadedThumbnails, setLoadedThumbnails] = useState({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Booking Widget State: multi-ticket quantities support
  const [ticketQuantities, setTicketQuantities] = useState(() => {
    const first = initialPool?.ticket_types?.[0]?.name;
    return first ? { [first]: 1 } : {};
  });
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(() => {
    return initialPool?.time_slots?.[0] || "";
  });
  const [visitDate, setVisitDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Toggle state for disabled pool access guides
  const [hotelGuideOpen, setHotelGuideOpen] = useState(false);
  const [publicGuideOpen, setPublicGuideOpen] = useState(false);

  // Authentication Context
  const { user, openAuthModal, signOutUser } = useAuth();

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
  }, [user]);

  // Success Modal
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Floating tariff & action bar: auto-hide when scrolled to or past the tariff/booking card section
  const [showFloatingTariff, setShowFloatingTariff] = useState(true);
  const [isInfoMinimized, setIsInfoMinimized] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const cardSectionRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!cardSectionRef.current) return;
      const rect = cardSectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // When the card section top enters viewport (within 80px from bottom), hide floating bar
      if (rect.top <= windowHeight - 80) {
        setShowFloatingTariff(false);
      } else {
        setShowFloatingTariff(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pool]);

  const scrollToBooking = () => {
    if (cardSectionRef.current) {
      cardSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      const el = document.getElementById("booking-section");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const fetchPool = async () => {
    try {
      if (!pool) {
        setLoading(true);
      }
      const res = await api.get(`/pools/${pid}`);
      setPool(res.data);
      if (res.data.ticket_types && res.data.ticket_types.length > 0) {
        setTicketQuantities((prev) => {
          const hasAny = Object.values(prev).some((q) => q > 0);
          if (!hasAny) {
            return { [res.data.ticket_types[0].name]: 1 };
          }
          return prev;
        });
      }
      if (res.data.time_slots && res.data.time_slots.length > 0 && !selectedTimeSlot) {
        setSelectedTimeSlot(res.data.time_slots[0]);
      }
    } catch (err) {
      console.error("Gagal memuat detail kolam", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPool();
  }, [pid]);

  useEffect(() => {
    if (pool) {
      const canonicalSlug = getPoolSlug(pool);
      if (canonicalSlug && pid !== canonicalSlug && typeof window !== "undefined") {
        window.history.replaceState(null, "", `/pools/${canonicalSlug}`);
      }
    }
  }, [pool, pid]);

  const isWeekend = useMemo(() => {
    if (!visitDate) return false;
    const d = new Date(visitDate + "T00:00:00");
    const day = isNaN(d.getTime()) ? 0 : d.getDay();
    return day === 0 || day === 6; // 0 = Minggu, 6 = Sabtu
  }, [visitDate]);

  const getTicketPrice = (ticket, weekendFlag = isWeekend) => {
    if (!ticket) return 0;
    if (weekendFlag) {
      return ticket.price_weekend ?? ticket.price_weekday ?? ticket.price ?? 0;
    }
    return ticket.price_weekday ?? ticket.price ?? 0;
  };

  const updateTicketQty = (name, delta) => {
    setTicketQuantities((prev) => {
      const current = prev[name] || 0;
      const next = Math.max(0, Math.min(20, current + delta));
      return { ...prev, [name]: next };
    });
  };

  const selectedItems = useMemo(() => {
    if (!pool?.ticket_types) return [];
    return pool.ticket_types
      .map((tt) => {
        const qty = ticketQuantities[tt.name] || 0;
        const unitPrice = getTicketPrice(tt, isWeekend);
        return {
          ticket_type: tt.name,
          name: tt.name,
          quantity: qty,
          unit_price: unitPrice,
          total_price: unitPrice * qty,
        };
      })
      .filter((item) => item.quantity > 0);
  }, [pool, ticketQuantities, isWeekend]);

  const totalQuantity = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [selectedItems]);

  const totalPrice = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.total_price, 0);
  }, [selectedItems]);

  const allImages = Array.from(
    new Set([pool?.image, ...(pool?.gallery || [])].filter(Boolean))
  );
  const currentImage = selectedImage || pool?.image;

  const handleBooking = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!user) {
      toast.info("Silakan login dengan akun Google Anda untuk memesan tiket.");
      openAuthModal((signedInUser) => {
        if (signedInUser?.displayName && !customerName) {
          setCustomerName(signedInUser.displayName);
        }
      });
      return;
    }

    if (totalQuantity < 1) {
      toast.error("Pilih minimal 1 tiket pengunjung");
      return;
    }
    if (!customerName.trim()) {
      toast.error("Nama pemesan wajib diisi");
      return;
    }
    if (!customerPhone.trim()) {
      toast.error("Nomor WhatsApp/telepon wajib diisi");
      return;
    }
    if (!visitDate) {
      toast.error("Pilih tanggal kedatangan");
      return;
    }

    try {
      setBookingLoading(true);
      const ticketTypeSummary = selectedItems
        .map((item) => `${item.quantity}x ${item.name}`)
        .join(", ");

      const payload = {
        pool_id: pool.id,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        user_id: user.uid,
        user_email: user.email || "",
        date: visitDate,
        time_slot: selectedTimeSlot || "Bebas Jam Buka",
        ticket_type: ticketTypeSummary || "Tiket Masuk",
        quantity: totalQuantity,
        unit_price: selectedItems[0]?.unit_price || 0,
        total_price: totalPrice,
        items: selectedItems,
      };

      const res = await api.post("/bookings", payload);
      setConfirmedBooking(res.data);
      // Bersihkan sisa cache lokal agar tiket hanya tersimpan di database Firebase
      try {
        localStorage.removeItem("swimhub_local_bookings");
      } catch (_) {}
      setShowSuccessModal(true);
      toast.success("Tiket berhasil dipesan!");
    } catch (err) {
      console.error("Gagal memesan tiket", err);
      toast.error(err.response?.data?.detail || "Gagal membuat pesanan tiket");
    } finally {
      setBookingLoading(false);
    }
  };

  const handleBookButtonClick = (e) => {
    if (!user) {
      e.preventDefault();
      toast.info("Silakan login dengan akun Google Anda untuk memesan tiket.");
      openAuthModal((signedInUser) => {
        if (signedInUser?.displayName && !customerName) {
          setCustomerName(signedInUser.displayName);
        }
      });
    }
  };

  const handleMobileBookClick = () => {
    if (!user) {
      toast.info("Silakan login dengan akun Google Anda untuk memesan tiket.");
      openAuthModal(() => {
        scrollToBooking();
      });
      return;
    }
    scrollToBooking();
  };

  const copyCode = () => {
    const code = confirmedBooking?.code || confirmedBooking?.ticket_code;
    if (code) {
      navigator.clipboard.writeText(code);
      setCopiedCode(true);
      toast.success("Kode tiket disalin!");
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  if (loading && !pool) {
    return (
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-6 md:px-10 py-8 space-y-8">
        <div className="h-6 w-36 bg-slate-200/80 rounded-full animate-shimmer" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-[28px] overflow-hidden bg-white border border-slate-200/80 shadow-xs">
              {/* Hero Image Skeleton */}
              <div className="aspect-[16/10] bg-slate-200 animate-shimmer" />

              {/* Thumbnails Row Skeleton matching dimensions (w-20 h-14 / 80x56px) */}
              <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2.5 overflow-x-hidden">
                <div className="w-20 h-14 rounded-[14px] bg-slate-200 shrink-0 animate-shimmer" />
                <div className="w-20 h-14 rounded-[14px] bg-slate-200 shrink-0 animate-shimmer" />
                <div className="w-20 h-14 rounded-[14px] bg-slate-200 shrink-0 animate-shimmer" />
                <div className="w-20 h-14 rounded-[14px] bg-slate-200 shrink-0 animate-shimmer" />
              </div>

              <div className="p-5 sm:p-6 space-y-3">
                <div className="h-7 w-3/4 bg-slate-200/80 rounded-lg animate-shimmer" />
                <div className="h-4 w-1/2 bg-slate-200/70 rounded-lg animate-shimmer" />
                <div className="flex gap-2 pt-2">
                  <div className="h-7 w-20 bg-slate-200/80 rounded-full animate-shimmer" />
                  <div className="h-7 w-24 bg-slate-200/80 rounded-full animate-shimmer" />
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-[28px] p-6 bg-white border border-slate-200 space-y-4">
              <div className="h-6 w-32 bg-slate-200/80 rounded animate-shimmer" />
              <div className="h-10 bg-slate-200/80 rounded-xl animate-shimmer" />
              <div className="h-12 bg-slate-200/80 rounded-xl animate-shimmer" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!pool) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">
          Kolam renang tidak ditemukan
        </h2>
        <Link to="/pools">
          <Button variant="outline" size="sm">Kembali ke Direktori Kolam</Button>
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
        title={`${pool.name} - Tiket & Fasilitas Kolam Renang ${pool.city} | SwimHub`}
        description={`${pool.name} di ${pool.city}: ${pool.description ? pool.description.slice(0, 140) : "Fasilitas kolam renang lengkap"}... Pesan tiket online sekarang di SwimHub.`}
        image={pool.image}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "SportsActivityLocation",
          "name": pool.name,
          "description": pool.description,
          "image": pool.image,
          "address": {
            "@type": "PostalAddress",
            "streetAddress": pool.address,
            "addressLocality": pool.city,
            "addressCountry": "ID"
          },
          ...(pool.lat && pool.lng ? {
            "geo": {
              "@type": "GeoCoordinates",
              "latitude": pool.lat,
              "longitude": pool.lng
            }
          } : {}),
          ...(pool.review_count > 0 ? {
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": pool.rating,
              "reviewCount": pool.review_count
            }
          } : {})
        }}
      />

      {/* Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/pools"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B7280] hover:text-[#0B2A6F] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Kolam</span>
        </Link>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Info & Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-[28px] overflow-hidden bg-white border border-black/[0.06] shadow-[0_20px_40px_rgba(11,42,111,0.08)]">
            {/* Lesson Hero Card with Gradient Scrim and Floating Info Pills */}
            <div
              className="relative aspect-[16/10] bg-[#0B2A6F] overflow-hidden group cursor-pointer"
              onClick={() => {
                const idx = allImages.indexOf(currentImage);
                setLightboxIndex(idx >= 0 ? idx : 0);
                setLightboxOpen(true);
              }}
              title="Klik untuk melihat foto resolusi penuh"
            >
              {!imageError && currentImage ? (
                <img
                  key={currentImage}
                  src={currentImage}
                  alt={pool.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-500 ease-out"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#0B2A6F] text-white">
                  <Waves className="w-12 h-12 stroke-1 text-[#D6FF57] mb-2" />
                  <span className="text-xs font-bold">{pool.name}</span>
                </div>
              )}
              {/* Linear gradient overlay 0deg rgba(0,0,0,0.65) to transparent */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

              {/* Expand Hint Pill */}
              <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md text-[11px] font-bold border border-white/20 transition-all shadow-sm">
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Perbesar Foto</span>
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex flex-col justify-end gap-2.5 text-white">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 bg-[#D6FF57] text-[#121826] text-[10px] font-extrabold uppercase px-3 py-1 rounded-full shadow-sm">
                    Fasilitas Kolam
                  </span>
                  {pool.review_count > 0 && pool.rating > 0 ? (
                    <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/25 text-xs">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-extrabold text-white tabular-nums">
                        {Number(pool.rating).toFixed(1)}
                      </span>
                      <span className="text-white/80">
                        ({pool.review_count})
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
                  <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                    {pool.name}
                  </h1>
                  <p className="text-xs text-white/80 mt-0.5">
                    {pool.address || pool.city}
                  </p>
                </div>

                {/* Floating Specs Row (Visible on sm+ screens so mobile image remains clean and clear) */}
                <div className="hidden sm:flex items-center gap-2 pt-1 overflow-x-auto no-scrollbar scrollbar-none">
                  <div className="bg-white/25 backdrop-blur-md border border-white/30 rounded-full px-3 py-1 text-center shrink-0">
                    <span className="text-[9px] uppercase tracking-wider text-white/70 block">Panjang</span>
                    <span className="text-xs font-extrabold">{pool.length || "50m Olympic"}</span>
                  </div>
                  <div className="bg-white/25 backdrop-blur-md border border-white/30 rounded-full px-3 py-1 text-center shrink-0">
                    <span className="text-[9px] uppercase tracking-wider text-white/70 block">Kedalaman</span>
                    <span className="text-xs font-extrabold">{pool.depth || "1.4m - 2.5m"}</span>
                  </div>
                  <div className="bg-white/25 backdrop-blur-md border border-white/30 rounded-full px-3 py-1 text-center shrink-0">
                    <span className="text-[9px] uppercase tracking-wider text-white/70 block">Jam Buka</span>
                    <span className="text-xs font-extrabold">{pool.open_hours || "06:00 - 21:00"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Quick Info Specs Bar (Shown under photo on mobile to keep photo visible and clean) */}
            <div className="sm:hidden px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-around gap-2 text-center">
              <div className="flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Panjang</span>
                <span className="text-xs font-bold text-slate-800 line-clamp-1">{pool.length || "50m"}</span>
              </div>
              <div className="w-px h-7 bg-slate-200" />
              <div className="flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Kedalaman</span>
                <span className="text-xs font-bold text-slate-800 line-clamp-1">{pool.depth || "1.4m-2.5m"}</span>
              </div>
              <div className="w-px h-7 bg-slate-200" />
              <div className="flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Jam Buka</span>
                <span className="text-xs font-bold text-slate-800 line-clamp-1">{pool.open_hours || "06:00-21:00"}</span>
              </div>
            </div>

            {/* Gallery Thumbnails */}
            {allImages.length > 1 && (
              <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2.5 overflow-x-auto no-scrollbar scrollbar-none">
                {allImages.map((imgUrl, idx) => {
                  const isSelected = currentImage === imgUrl;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImage(imgUrl);
                        setImageError(false);
                      }}
                      className={`group/thumb relative w-20 h-14 rounded-[14px] overflow-hidden shrink-0 transition-all duration-200 cursor-pointer focus:outline-none bg-slate-200 ${
                        isSelected
                          ? "border-2 border-[#0B2A6F] ring-2 ring-[#0B2A6F]/25 shadow-md scale-105 opacity-100"
                          : "border border-black/10 opacity-70 hover:opacity-100 hover:scale-[1.03] active:scale-95"
                      }`}
                      aria-label={`Pilih foto ${idx + 1}`}
                    >
                      {/* Shimmer skeleton while thumbnail image is loading */}
                      {!loadedThumbnails[imgUrl] && (
                        <div className="absolute inset-0 bg-slate-200 animate-shimmer z-0" />
                      )}

                      <img
                        src={imgUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${
                          loadedThumbnails[imgUrl] ? "opacity-100" : "opacity-0"
                        }`}
                        referrerPolicy="no-referrer"
                        onLoad={() =>
                          setLoadedThumbnails((prev) => ({ ...prev, [imgUrl]: true }))
                        }
                      />
                      {isSelected && (
                        <span className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-[#D6FF57] ring-1 ring-black/20" />
                      )}
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 bg-black/60 backdrop-blur-xs text-[9px] text-white font-extrabold px-1.5 py-0.2 rounded-full">
                          Utama
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Content Details */}
            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-base text-[#121826] mb-1.5">
                  About The Facility
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed whitespace-pre-line">
                  {pool.description}
                </p>
              </div>

              {/* Facilities */}
              {pool.facilities && pool.facilities.length > 0 && (
                <div>
                  <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider text-[#6B7280] mb-2">
                    Fasilitas Pendukung
                  </h4>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {pool.facilities.map((fac, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-full bg-white border border-[#E5E7EB] font-semibold text-[#121826] text-xs shadow-2xs"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Schedule Info / Jam Operasional (Menyamakan design pattern dengan detail les) */}
              <div className="pt-3 border-t border-black/5 flex items-start gap-3 text-xs text-[#6B7280]">
                <Clock className="w-4 h-4 text-[#0B2A6F] mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold text-[#121826]">Jam Buka / Operasional: </span>
                  <span>{pool.open_hours || "06:00 - 21:00"}</span>
                </div>
              </div>

              {/* Address and Map link */}
              <div className="pt-3 border-t border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-3 text-[#6B7280] min-w-0">
                  <MapPin className="w-4 h-4 text-[#0B2A6F] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-bold text-[#121826] block">Lokasi & Alamat Fasilitas:</span>
                    <span className="line-clamp-2">{pool.address || `${pool.city}, Indonesia`}</span>
                  </div>
                </div>
                <a
                  href={directionsUrl({
                    lat: pool.lat,
                    lng: pool.lng,
                    address: pool.address,
                    name: pool.name,
                    maps_url: pool.maps_url || pool.google_maps_url,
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

              {/* Social Media Links for Pool */}
              {(pool.instagram || pool.threads || pool.website) && (
                <div className="pt-3 border-t border-black/5">
                  <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-xs uppercase tracking-wider text-[#6B7280] mb-2.5">
                    Sosial Media & Website
                  </h4>
                  <div className="flex items-center flex-wrap gap-2.5 text-xs text-[#6B7280]">
                    {pool.instagram && (
                      <a
                        href={`https://instagram.com/${pool.instagram.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-pink-50 border border-slate-200 hover:border-pink-200 text-slate-700 hover:text-pink-700 font-semibold transition-all shadow-2xs"
                        title="Kunjungi Instagram Resmi Kolam"
                      >
                        <Instagram className="w-3.5 h-3.5 text-pink-600" />
                        <span>@{pool.instagram.replace(/^@/, "")}</span>
                      </a>
                    )}
                    {pool.threads && (
                      <a
                        href={`https://threads.net/@${pool.threads.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-black font-semibold transition-all shadow-2xs"
                        title="Kunjungi Threads Resmi Kolam"
                      >
                        <span className="font-mono text-xs font-black px-1 rounded bg-black text-white leading-none py-0.5">@</span>
                        <span>@{pool.threads.replace(/^@/, "")}</span>
                      </a>
                    )}
                    {pool.website && (
                      <a
                        href={pool.website.startsWith("http") ? pool.website : `https://${pool.website}`}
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
                  Data fasilitas kolam renang SwimHub
                </span>
                <button
                  type="button"
                  onClick={() => setShowReportModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-600 hover:text-rose-600 text-[11px] font-semibold transition-all shadow-2xs cursor-pointer active:scale-95"
                  data-testid="report-pool-btn-main"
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
            <Reviews targetType="pool" targetId={pool.id} onReviewAdded={fetchPool} />
          </div>
        </div>

        {/* Booking Widget Column */}
        <div id="booking-section" ref={cardSectionRef} className="lg:col-span-5 lg:sticky lg:top-24 w-full">
          {pool.booking_disabled ? (
            <div
              className="bg-white rounded-[28px] p-6 border border-amber-200/90 shadow-[0_16px_36px_rgba(245,158,11,0.08)] space-y-5"
              data-testid="pool-booking-disabled-widget"
            >
              {/* Header Badge & Title */}
              <div className="pb-4 border-b border-slate-100 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span>Pemesanan Tiket Online Nonaktif</span>
                </div>
                <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-xl text-[#0B2A6F]">
                  Akses & Tiket Kunjungan
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Pemesanan tiket online untuk kolam ini dinonaktifkan oleh pihak pengelola.
                </p>
              </div>

              {/* Explanatory Cards with Toggle Accordion */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 px-1">
                  <span>Petunjuk Akses Kunjungan</span>
                  <button
                    type="button"
                    onClick={() => {
                      const shouldOpenAll = !hotelGuideOpen || !publicGuideOpen;
                      setHotelGuideOpen(shouldOpenAll);
                      setPublicGuideOpen(shouldOpenAll);
                    }}
                    className="text-[#0B2A6F] hover:text-[#0284C7] font-bold transition-colors cursor-pointer"
                    data-testid="toggle-all-guides-btn"
                  >
                    {hotelGuideOpen && publicGuideOpen ? "Tutup Semua" : "Buka Semua"}
                  </button>
                </div>

                {/* Card 1: Tamu Hotel */}
                <div
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    hotelGuideOpen
                      ? "border-[#0B2A6F]/30 bg-white shadow-xs"
                      : "border-slate-200/80 bg-slate-50 hover:bg-slate-100/70"
                  }`}
                  data-testid="guide-card-hotel"
                >
                  <button
                    type="button"
                    onClick={() => setHotelGuideOpen((prev) => !prev)}
                    className="w-full p-3.5 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer select-none"
                    data-testid="toggle-hotel-guide-btn"
                    aria-expanded={hotelGuideOpen}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-blue-100/80 text-[#0B2A6F] flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-800 block leading-tight truncate">
                          Untuk Tamu Hotel / Menginap
                        </span>
                        <span className="text-[10px] text-emerald-600 font-semibold block leading-tight mt-0.5">
                          Umumnya Free / Sudah Termasuk Kamar
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 text-slate-400">
                      <span className="text-[11px] font-bold text-[#0B2A6F]">
                        {hotelGuideOpen ? "Tutup" : "Lihat"}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#0B2A6F] transition-transform duration-200 ${
                          hotelGuideOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </button>

                  {hotelGuideOpen && (
                    <div
                      className="px-3.5 pb-3.5 pt-1.5 border-t border-slate-100 text-[12px] text-slate-600 leading-relaxed bg-slate-50/50 animate-in fade-in slide-in-from-top-1 duration-200"
                      data-testid="guide-content-hotel"
                    >
                      Akses fasilitas kolam renang umumnya sudah termasuk (free) dalam reservasi kamar hotel. Anda dapat langsung menggunakan kolam renang dengan menunjukkan kartu kunci kamar (room keycard) ke petugas pool attendant di lokasi.
                    </div>
                  )}
                </div>

                {/* Card 2: Pengunjung Luar */}
                <div
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    publicGuideOpen
                      ? "border-[#0284C7]/40 bg-white shadow-xs"
                      : "border-blue-100 bg-blue-50/40 hover:bg-blue-50/70"
                  }`}
                  data-testid="guide-card-public"
                >
                  <button
                    type="button"
                    onClick={() => setPublicGuideOpen((prev) => !prev)}
                    className="w-full p-3.5 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer select-none"
                    data-testid="toggle-public-guide-btn"
                    aria-expanded={publicGuideOpen}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-sky-100 text-[#0284C7] flex items-center justify-center shrink-0">
                        <Waves className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#0B2A6F] block leading-tight truncate">
                          Pengunjung Luar / Tiket di Tempat
                        </span>
                        <span className="text-[10px] text-blue-600 font-semibold block leading-tight mt-0.5">
                          Day Pass / Pembelian di Meja Resepsionis
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 text-slate-400">
                      <span className="text-[11px] font-bold text-[#0B2A6F]">
                        {publicGuideOpen ? "Tutup" : "Lihat"}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#0B2A6F] transition-transform duration-200 ${
                          publicGuideOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </button>

                  {publicGuideOpen && (
                    <div
                      className="px-3.5 pb-3.5 pt-1.5 border-t border-blue-50 text-[12px] text-slate-600 leading-relaxed bg-blue-50/30 animate-in fade-in slide-in-from-top-1 duration-200"
                      data-testid="guide-content-public"
                    >
                      Ketersediaan tiket Day Pass, tarif masuk di tempat, maupun reservasi khusus dapat dikonfirmasi langsung ke meja resepsionis atau melalui kontak pengelola berikut.
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons: WhatsApp, Telepon, Petunjuk Arah */}
              <div className="space-y-2 pt-1">
                {pool.phone && (
                  <>
                    <a
                      href={`https://wa.me/${(pool.phone || "").replace(/\D/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(`Halo, saya ingin menanyakan informasi akses tiket dan kunjungan ke ${pool.name} via SwimHub.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-11 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer"
                      data-testid="pool-disabled-wa-btn"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Tanya via WhatsApp Pengelola</span>
                    </a>

                    <a
                      href={`tel:${pool.phone}`}
                      className="w-full h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer border border-slate-200"
                      data-testid="pool-disabled-call-btn"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#0B2A6F]" />
                      <span>Telepon Pengelola ({pool.phone})</span>
                    </a>
                  </>
                )}

                <a
                  href={directionsUrl(pool)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-10 rounded-full bg-white hover:bg-slate-50 text-[#0B2A6F] text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer border border-blue-200"
                  data-testid="pool-disabled-maps-btn"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Petunjuk Arah Google Maps</span>
                </a>
              </div>

              {/* Ringkasan Jam Operasional & Alamat */}
              <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[10px]">Jam Buka</span>
                  <span className="font-bold text-slate-700">{pool.open_hours || "Setiap Hari"}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 font-medium block text-[10px]">Kota</span>
                  <span className="font-bold text-slate-700 truncate block">{pool.city}</span>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="bg-white rounded-[28px] p-5 border border-[#E5E7EB] shadow-[0_12px_32px_rgba(11,42,111,0.08)] space-y-4"
              data-testid="pool-booking-widget"
            >
            <div className="pb-3 border-b border-black/5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF7A3D]">Instant Confirmation</span>
              <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-lg text-[#121826]">
                Pesan Tiket Masuk
              </h3>
              <p className="text-xs text-[#6B7280] mt-0.5">Konfirmasi digital otomatis instan tanpa antre</p>
            </div>

            <form onSubmit={handleBooking} className="space-y-4">
              {/* Multi-Ticket Categories Selector with dedicated counters */}
              <div>
                <div className="space-y-2">
                  {(pool.ticket_types || []).map((tt, index) => {
                    const priceToday = getTicketPrice(tt, isWeekend);
                    const currentQty = ticketQuantities[tt.name] || 0;

                    return (
                      <div
                        key={tt.name}
                        className={`p-3.5 rounded-[20px] border transition-all ${
                          currentQty > 0
                            ? "border-[#0B2A6F] bg-blue-50/60 shadow-xs ring-1 ring-[#0B2A6F]/20"
                            : "border-slate-200 bg-slate-50/70 hover:bg-slate-50"
                        }`}
                        data-testid={`ticket-type-${tt.name.toLowerCase()}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                              Tiket {tt.name}
                            </span>
                            <div className="mt-0.5 flex items-baseline gap-1.5 flex-wrap">
                              <span className="font-extrabold text-xs sm:text-sm text-[#0B2A6F] tabular-nums">
                                {formatRupiah(priceToday)}
                              </span>
                              <span className="text-[10px] text-slate-500 font-medium">/orang</span>
                            </div>
                          </div>

                          {/* Stepper buttons per ticket category */}
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateTicketQty(tt.name, -1)}
                              disabled={currentQty <= 0}
                              className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-800 hover:bg-slate-100 disabled:opacity-30 shadow-2xs cursor-pointer active:scale-95 transition-transform"
                              data-testid={index === 0 ? "decrease-qty-btn" : `decrease-qty-btn-${tt.name.toLowerCase()}`}
                              aria-label={`Kurangi tiket ${tt.name}`}
                            >
                              <Minus className="w-4 h-4 text-slate-700" />
                            </button>
                            <span
                              className="font-['Sora'] font-extrabold text-sm sm:text-base text-[#0B2A6F] w-7 text-center tabular-nums"
                              data-testid={index === 0 ? "qty-counter" : `qty-counter-${tt.name.toLowerCase()}`}
                            >
                              {currentQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateTicketQty(tt.name, 1)}
                              disabled={totalQuantity >= 20}
                              className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-800 hover:bg-slate-100 disabled:opacity-30 shadow-2xs cursor-pointer active:scale-95 transition-transform"
                              data-testid={index === 0 ? "increase-qty-btn" : `increase-qty-btn-${tt.name.toLowerCase()}`}
                              aria-label={`Tambah tiket ${tt.name}`}
                            >
                              <Plus className="w-4 h-4 text-slate-700" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Date Input & Time Slot in 2-col compact row */}
              <div className={`grid gap-2.5 ${pool.time_slots && pool.time_slots.length > 0 ? "grid-cols-2" : "grid-cols-1"} items-start`}>
                <div>
                  <label className="text-xs font-bold text-[#0B2A6F] block mb-1.5">
                    Tanggal Kunjungan
                  </label>
                  <div className="relative">
                    <Input
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      onClick={(e) => {
                        if (typeof e.currentTarget.showPicker === "function") {
                          try {
                            e.currentTarget.showPicker();
                          } catch (_) {}
                        }
                      }}
                      required
                      className="block w-full h-11 text-sm rounded-full border-slate-200 bg-slate-50 px-4 font-semibold text-slate-800 focus:bg-white box-border m-0 shadow-xs cursor-pointer"
                      data-testid="booking-date-input"
                    />
                  </div>
                </div>

                {/* Time Slot Selector */}
                {pool.time_slots && pool.time_slots.length > 0 && (
                  <div>
                    <label className="text-xs font-bold text-[#0B2A6F] block mb-1.5">
                      Sesi Waktu
                    </label>
                    <div className="relative">
                      <select
                        value={selectedTimeSlot}
                        onChange={(e) => setSelectedTimeSlot(e.target.value)}
                        className="w-full h-11 px-3.5 pr-8 rounded-full border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#0B2A6F] shadow-xs box-border m-0 appearance-none cursor-pointer"
                        data-testid="booking-timeslot-select"
                      >
                        {pool.time_slots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                      <ChevronRight className="w-4 h-4 text-slate-400 rotate-90 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                )}
              </div>

              {/* Informative banner for pools without time slots (All Day / Bebas Jam Buka) */}
              {(!pool.time_slots || pool.time_slots.length === 0) && (
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs text-[#0B2A6F]">
                  <Clock className="w-4 h-4 text-[#0B2A6F] shrink-0" />
                  <span className="leading-tight">
                    <strong>Tiket Bebas Sesi:</strong> Berlaku fleksibel sepanjang jam buka operasional ({pool.open_hours || "jam operasional"}) pada tanggal kedatangan Anda.
                  </span>
                </div>
              )}

              {/* Customer Info & Google Account Status */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                {user && (
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-blue-50/70 border border-blue-200/60">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || "Google User"}
                          className="w-8 h-8 rounded-full border border-blue-300 object-cover shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#0B2A6F] text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {(user.displayName || user.email || "U")[0].toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0B2A6F] truncate">
                          {user.displayName || "Pengguna Terverifikasi"}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={signOutUser}
                      className="text-[11px] font-semibold text-slate-500 hover:text-red-600 underline cursor-pointer shrink-0 ml-2"
                    >
                      Ganti Akun
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-bold text-[#0B2A6F] block mb-1">
                      Nama Lengkap
                    </label>
                    <Input
                      placeholder="Nama Anda..."
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      className="h-11 text-sm rounded-full border-slate-200 bg-slate-50 px-4 font-medium text-slate-800 focus:bg-white"
                      data-testid="booking-name-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#0B2A6F] block mb-1">
                      Nomor WhatsApp
                    </label>
                    <Input
                      placeholder="0812xxxxxxx"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                      className="h-11 text-sm rounded-full border-slate-200 bg-slate-50 px-4 font-medium text-slate-800 focus:bg-white"
                      data-testid="booking-phone-input"
                    />
                  </div>
                </div>
              </div>

              {/* Summary and Submit */}
              <div className="pt-3 border-t border-black/5 space-y-3">
                <div className="space-y-1 text-xs">
                  {/* Itemized summary breakdown */}
                  {selectedItems.length > 0 && (
                    <div className="py-1.5 border-t border-b border-dashed border-slate-200 space-y-1">
                      {selectedItems.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-slate-600">
                          <span>
                            {item.quantity}× {item.name} (@ {formatRupiah(item.unit_price)})
                          </span>
                          <span className="font-semibold text-slate-800 tabular-nums">
                            {formatRupiah(item.total_price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-xs font-semibold text-[#6B7280]">
                    Total Pembayaran ({totalQuantity} Tiket):
                  </span>
                  <span className="font-['Plus_Jakarta_Sans'] font-extrabold text-xl text-[#0B2A6F] tabular-nums" data-testid="total-price">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>

                <Button
                  type="submit"
                  variant="navy"
                  onClick={handleBookButtonClick}
                  disabled={bookingLoading || totalQuantity < 1}
                  className="w-full h-12 rounded-full text-xs sm:text-sm font-bold shadow-[0_12px_24px_rgba(11,42,111,0.22)] cursor-pointer disabled:opacity-50"
                  data-testid="submit-booking-btn"
                >
                  {bookingLoading
                    ? "Memproses..."
                    : !user
                    ? "Login Google untuk Pesan"
                    : totalQuantity < 1
                    ? "Pilih Tiket Terlebih Dahulu"
                    : `Pesan ${totalQuantity} Tiket Sekarang`}
                </Button>

                <p className="text-[11px] text-slate-400 text-center leading-relaxed mt-2">
                  Dengan memesan, Anda menyetujui{" "}
                  <Link to="/terms" target="_blank" className="text-[#0B2A6F] underline font-medium hover:text-blue-700">
                    Syarat & Ketentuan
                  </Link>{" "}
                  serta{" "}
                  <Link to="/privacy" target="_blank" className="text-[#0B2A6F] underline font-medium hover:text-blue-700">
                    Kebijakan Privasi
                  </Link>{" "}
                  SwimHub.
                </p>
              </div>
            </form>
          </div>
          )}

          {/* Report Data Error Button in Sidebar */}
          <div className="pt-2.5 text-center">
            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer py-1 px-3 rounded-full hover:bg-rose-50/70"
              data-testid="report-pool-btn-sidebar"
            >
              <Flag className="w-3 h-3 text-slate-400" />
              <span>Ada informasi yang keliru? Laporkan di sini</span>
            </button>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="sm:max-w-md rounded-[28px] p-6 border border-slate-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-center text-[#0B2A6F]">
              Pemesanan Tiket Berhasil!
            </DialogTitle>
            <DialogDescription className="text-center text-xs text-slate-500">
              Simpan kode tiket berikut atau tunjukkan saat tiba di lokasi.
            </DialogDescription>
          </DialogHeader>

          {confirmedBooking && (
            <div className="space-y-4 py-2">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Kode E-Tiket Anda
                </span>
                <div
                  className="font-mono text-2xl font-bold tracking-widest text-[#0B2A6F]"
                  data-testid="ticket-code-value"
                >
                  {confirmedBooking.code || confirmedBooking.ticket_code}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyCode}
                  className="h-8 rounded-full text-xs font-bold gap-1 mx-auto mt-1 border-slate-300 hover:bg-slate-100 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-600" />}
                  <span>{copiedCode ? "Tersalin!" : "Salin Kode"}</span>
                </Button>
              </div>

              <div className="text-xs space-y-2 border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tempat:</span>
                  <span className="font-semibold text-slate-800">{pool.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pemesan:</span>
                  <span className="font-semibold text-slate-800">{confirmedBooking.customer_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tanggal:</span>
                  <span className="font-semibold text-slate-800">{confirmedBooking.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sesi:</span>
                  <span className="font-semibold text-slate-800">{confirmedBooking.time_slot || "Bebas Jam Buka"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kategori Tarif:</span>
                  <span className="font-semibold text-slate-800">
                    {confirmedBooking.day_type === "weekend" || isWeekend ? "Akhir Pekan (Weekend)" : "Hari Kerja (Weekday)"}
                  </span>
                </div>
                {confirmedBooking.items && confirmedBooking.items.length > 0 ? (
                  <div className="py-2 border-t border-b border-dashed border-slate-200 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      Rincian Tiket Dipilih:
                    </span>
                    {confirmedBooking.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-slate-800">
                        <span>{item.quantity}× Tiket {item.ticket_type || item.name}</span>
                        <span className="font-semibold tabular-nums">{formatRupiah(item.total_price)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Jumlah:</span>
                    <span className="font-semibold text-slate-800">{confirmedBooking.quantity} orang ({confirmedBooking.ticket_type})</span>
                  </div>
                )}
                <div className="flex justify-between pt-1">
                  <span className="text-slate-600 font-bold">Total Pembayaran ({confirmedBooking.quantity} Tiket):</span>
                  <span className="font-extrabold text-sm text-[#0B2A6F] tabular-nums">{formatRupiah(confirmedBooking.total_price)}</span>
                </div>
              </div>

              <div className="pt-2">
                <Link to={`/check-ticket?code=${confirmedBooking.code || confirmedBooking.ticket_code}`}>
                  <Button variant="navy" className="w-full h-11 rounded-full text-xs sm:text-sm font-bold shadow-md cursor-pointer">
                    Cek Status Tiket Saya
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Photo Gallery Lightbox Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent
          hideCloseButton
          className="max-w-4xl p-0 overflow-hidden bg-slate-950/95 border-white/10 text-white rounded-[24px]"
        >
          <div className="relative flex flex-col items-center justify-between min-h-[60vh] max-h-[85vh] p-4 sm:p-6">
            <div className="w-full flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-['Plus_Jakarta_Sans'] font-bold text-sm sm:text-base text-white truncate">
                  {pool?.name}
                </span>
                <span className="text-xs text-white/60 shrink-0">
                  • Foto {lightboxIndex + 1} dari {allImages.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0 ml-2"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Main Stage */}
            <div className="relative w-full h-[50vh] sm:h-[58vh] flex items-center justify-center my-3">
              {allImages[lightboxIndex] && (
                <img
                  key={allImages[lightboxIndex]}
                  src={allImages[lightboxIndex]}
                  alt={`${pool?.name} Foto ${lightboxIndex + 1}`}
                  className="max-w-full max-h-full object-contain rounded-xl shadow-2xl transition-all duration-300"
                  referrerPolicy="no-referrer"
                />
              )}

              {allImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1));
                    }}
                    className="absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer backdrop-blur-md shadow-lg"
                    aria-label="Foto sebelumnya"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0));
                    }}
                    className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer backdrop-blur-md shadow-lg"
                    aria-label="Foto berikutnya"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Bottom thumbnail strip in lightbox */}
            <div className="w-full pt-3 border-t border-white/10 flex items-center justify-center gap-2 overflow-x-auto no-scrollbar scrollbar-none">
              {allImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setLightboxIndex(idx);
                    setSelectedImage(imgUrl);
                  }}
                  className={`relative w-14 h-10 rounded-lg overflow-hidden shrink-0 border transition-all cursor-pointer ${
                    lightboxIndex === idx
                      ? "border-[#D6FF57] ring-2 ring-[#D6FF57]/40 scale-105 opacity-100"
                      : "border-white/20 opacity-50 hover:opacity-100"
                  }`}
                  aria-label={`Pilih foto ${idx + 1}`}
                >
                  <img src={imgUrl} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Static Floating Bar: Informasi Ticketing Kolam Dalam Pengembangan */}
      <div
        className={`fixed bottom-[84px] md:bottom-5 z-40 transition-all duration-300 pointer-events-auto ${
          isInfoMinimized
            ? "right-4 left-auto"
            : "left-4 right-4 max-w-2xl mx-auto bg-[#0E131F] rounded-[28px] px-5 py-4 shadow-[0_20px_48px_rgba(14,19,31,0.35)] flex items-start justify-between gap-3 text-white"
        }`}
        data-testid="pool-ticketing-dev-floating-bar"
      >
        {isInfoMinimized ? (
          <button
            type="button"
            onClick={() => setIsInfoMinimized(false)}
            className="w-12 h-12 rounded-full bg-[#0E131F] text-white border border-white/15 shadow-[0_12px_28px_rgba(14,19,31,0.45)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer relative"
            aria-label="Tampilkan info ticketing kolam"
            title="Info Ticketing Kolam"
          >
            <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center">
              <Info className="w-4 h-4 text-[#0E131F]" />
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#D4FF00] border-2 border-[#0E131F]" />
          </button>
        ) : (
          <>
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0">
                  <Waves className="w-4 h-4 text-[#0E131F]" />
                </div>
                <span className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                  {pool.booking_disabled ? "Pemesanan Tiket Online Nonaktif" : "Fitur Ticketing Kolam"}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium bg-white/10 text-white/90">
                  {pool.booking_disabled ? "Mode Offline / Tamu Hotel" : "Dalam Pengembangan"}
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-[#94A3B8] leading-relaxed">
                {pool.booking_disabled
                  ? "Kolam renang ini tidak melayani pemesanan e-tiket online. Silakan hubungi pengelola atau langsung datang ke lokasi untuk akses."
                  : "Pemesanan e-tiket kolam renang saat ini masih dalam tahap pengembangan. Silakan kunjungi atau hubungi pengelola kolam secara langsung."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsInfoMinimized(true)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors shrink-0 cursor-pointer"
              aria-label="Perkecil informasi menjadi ikon"
              title="Minimize info"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Report Data Error Modal */}
      <ReportErrorModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        targetType="pool"
        target={pool}
      />
    </motion.div>
  );
}
