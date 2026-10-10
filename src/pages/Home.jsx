import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Search, MapPin, Sparkles, Waves, ArrowRight, Award, Wind, Compass, ChevronLeft, ChevronRight, ChevronDown, Layers, X, SlidersHorizontal, RotateCcw } from "lucide-react";
import { api } from "@/lib/apiClient";
import { ProviderCard } from "@/components/ProviderCard";
import { PoolCard } from "@/components/PoolCard";
import { Button } from "@/components/ui/button";
import { AirbnbSearchBar } from "@/components/AirbnbSearch";

export function Home() {
  const navigate = useNavigate();

  // Search & Filter State
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [serviceType, setServiceType] = useState("all");
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // Slider Refs
  const providersSliderRef = useRef(null);
  const poolsSliderRef = useRef(null);

  // Prevent background scrolling and handle ESC key when search modal is open
  useEffect(() => {
    if (isSearchModalOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e) => {
        if (e.key === "Escape") {
          setIsSearchModalOpen(false);
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isSearchModalOpen]);

  const scrollSlider = (ref, direction) => {
    if (ref.current) {
      const scrollAmount = ref.current.clientWidth * 0.75;
      ref.current.scrollBy({
        left: direction * scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Data State
  const [providers, setProviders] = useState([]);
  const [pools, setPools] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [provRes, poolRes, metaRes] = await Promise.all([
          api.get("/providers"),
          api.get("/pools"),
          api.get("/meta"),
        ]);
        setProviders(provRes.data || []);
        setPools(poolRes.data || []);
        setCities(metaRes.data?.cities || []);
      } catch (err) {
        console.error("Gagal memuat data beranda", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (serviceType === "pools") {
      navigate(`/pools?q=${encodeURIComponent(searchQuery)}&city=${selectedCity}`);
    } else {
      navigate(`/providers?q=${encodeURIComponent(searchQuery)}&type=${serviceType}&city=${selectedCity}`);
    }
  };

  // Filter items based on activeCategory, searchQuery, selectedCity, and serviceType
  const filteredProviders = providers.filter((p) => {
    if (activeCategory === "all") {
      // pass
    } else if (activeCategory === "pools") {
      return false;
    } else if (activeCategory === "sekolah" && p.type !== "sekolah") {
      return false;
    } else if (activeCategory === "coach" && p.type !== "coach") {
      return false;
    } else if (activeCategory === "club" && p.type !== "club") {
      return false;
    } else if (activeCategory === "terapi" && p.type !== "terapi") {
      return false;
    } else if (activeCategory === "anak") {
      const matchAnak =
        p.specialties?.some((s) => s.toLowerCase().includes("anak")) ||
        p.description?.toLowerCase().includes("anak");
      if (!matchAnak) return false;
    }

    if (serviceType !== "all" && serviceType !== "pools" && p.type !== serviceType) {
      return false;
    }

    if (selectedCity !== "all" && p.city?.toLowerCase() !== selectedCity.toLowerCase()) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const match =
        p.name?.toLowerCase().includes(q) ||
        p.city?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.specialties?.some((s) => s.toLowerCase().includes(q));
      if (!match) return false;
    }

    return true;
  });

  const filteredPools = pools.filter((p) => {
    if (
      activeCategory === "sekolah" ||
      activeCategory === "coach" ||
      activeCategory === "club" ||
      activeCategory === "terapi"
    ) {
      return false;
    }
    if (activeCategory === "anak") {
      const hasAnak = p.facilities?.some((f) => f.toLowerCase().includes("anak"));
      if (!hasAnak) return false;
    }

    if (serviceType !== "all" && serviceType !== "pools") {
      return false;
    }

    if (selectedCity !== "all" && p.city?.toLowerCase() !== selectedCity.toLowerCase()) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const match =
        p.name?.toLowerCase().includes(q) ||
        p.city?.toLowerCase().includes(q) ||
        p.address?.toLowerCase().includes(q) ||
        p.facilities?.some((f) => f.toLowerCase().includes(q));
      if (!match) return false;
    }

    return true;
  });

  const hasActiveFilters = searchQuery.trim() !== "" || selectedCity !== "all" || serviceType !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCity("all");
    setServiceType("all");
    setActiveCategory("all");
  };

  const getServiceLabel = (type) => {
    switch (type) {
      case "coach":
        return "Pelatih Privat";
      case "sekolah":
        return "Sekolah Renang";
      case "pools":
        return "Tiket Kolam Renang";
      case "club":
        return "Klub Renang";
      case "terapi":
        return "Terapi Air (Hydro)";
      default:
        return "Semua Layanan";
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28 text-[#0F172A]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10 pt-3 sm:pt-6 md:py-10 pb-6 space-y-5 sm:space-y-8 md:space-y-10">
        {/* 1. SIGNATURE HERO BANNER */}
        <section className="relative z-40">
          <div className="relative rounded-[24px] sm:rounded-[32px] bg-white border border-slate-200/80 p-5 sm:p-8 md:p-12 shadow-[0_20px_50px_rgba(11,42,111,0.06)]">
            {/* Ambient Ocean Gradient Orbs (clipped safely inside inner container) */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px] sm:rounded-[32px]">
              <div className="absolute -right-24 -top-24 w-[450px] h-[450px] rounded-full bg-gradient-to-br from-sky-200/40 to-blue-300/30 blur-2xl" />
              <div className="absolute -right-10 top-10 w-[220px] h-[220px] rounded-full bg-[#D4FF00]/30 blur-[50px]" />
            </div>

            <div className="relative z-10 max-w-3xl">
              <div className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-full bg-blue-50/80 border border-blue-100 text-[11px] font-bold uppercase tracking-wider text-[#0B2A6F]">
                <span>Direktori Renang No. 1 Indonesia</span>
              </div>

              <h1 className="text-[26px] sm:text-[52px] md:text-[64px] leading-[1.15] sm:leading-[1.02] tracking-[-0.035em] font-extrabold font-['Plus_Jakarta_Sans'] text-[#0B2A6F]">
                Temukan <span className="instrument font-normal text-[#0284C7] italic">les renang</span> & tiket kolam terbaik
              </h1>

              <p className="hidden sm:block mt-5 max-w-[600px] text-[15px] sm:text-[16px] leading-[1.65] text-slate-600 font-normal">
                Platform lengkap untuk mencari pelatih renang privat bersertifikat, sekolah & akademi renang, terapi air (hydrotherapy), dan reservasi tiket masuk kolam renang instan di kotamu.
              </p>

              {/* Desktop Airbnb Search Bar embedded in Hero */}
              <div className="hidden md:block mt-8 max-w-3xl">
                <AirbnbSearchBar
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  selectedCity={selectedCity}
                  setSelectedCity={setSelectedCity}
                  serviceType={serviceType}
                  setServiceType={setServiceType}
                  cities={cities}
                  onSearch={() => {
                    if (serviceType === "pools") {
                      navigate(`/pools?q=${encodeURIComponent(searchQuery)}&city=${selectedCity}`);
                    } else {
                      navigate(`/providers?q=${encodeURIComponent(searchQuery)}&type=${serviceType}&city=${selectedCity}`);
                    }
                  }}
                  getServiceLabel={getServiceLabel}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. AIRBNB-INSPIRED SEARCH CONSOLE - MOBILE INTERACTIVE BAR */}
        <section id="search-console-section" className="md:hidden space-y-3 relative z-30">
          <AirbnbSearchBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCity={selectedCity}
            setSelectedCity={setSelectedCity}
            serviceType={serviceType}
            setServiceType={setServiceType}
            cities={cities}
            onSearch={() => {
              if (serviceType === "pools") {
                navigate(`/pools?q=${encodeURIComponent(searchQuery)}&city=${selectedCity}`);
              } else {
                navigate(`/providers?q=${encodeURIComponent(searchQuery)}&type=${serviceType}&city=${selectedCity}`);
              }
            }}
            getServiceLabel={getServiceLabel}
          />

          {/* Active Filter Chips (if any filter is applied) */}
          {hasActiveFilters && (
            <div className="flex items-center flex-wrap gap-2 px-2 text-xs">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Filter Aktif:
              </span>
              {searchQuery.trim() && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0B2A6F] border border-blue-200/80 font-semibold">
                  <span>Kata Kunci: "{searchQuery}"</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSearchQuery("");
                    }}
                    className="hover:text-red-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedCity !== "all" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-900 border border-sky-200 font-semibold">
                  <MapPin className="w-3 h-3 text-[#0284C7]" />
                  <span>{selectedCity}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCity("all");
                    }}
                    className="hover:text-red-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {serviceType !== "all" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 font-semibold">
                  <Waves className="w-3 h-3 text-indigo-600" />
                  <span>{getServiceLabel(serviceType)}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setServiceType("all");
                    }}
                    className="hover:text-red-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-red-600 transition-colors cursor-pointer ml-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Semua</span>
              </button>
            </div>
          )}
        </section>

        {/* SEARCH & FILTER POPUP MODAL (OPSI A - FULL SCREEN) */}
        {isSearchModalOpen && (
          <div
            className="fixed inset-0 z-[100] bg-white overflow-y-auto flex flex-col animate-in fade-in duration-200"
            onClick={() => setIsSearchModalOpen(false)}
          >
            <div
              className="relative w-full max-w-2xl mx-auto min-h-screen flex flex-col bg-white"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header: Menempel pas di atas tanpa sisa ruang kosong */}
              <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 flex items-center justify-between shrink-0 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-[#0B2A6F] flex items-center justify-center shrink-0">
                    <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#0284C7]" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold font-['Sora'] text-[#0B2A6F] leading-tight">
                      Cari Kolam & Les Renang
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500">
                      Filter berdasarkan kata kunci, area kota, dan jenis program
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSearchModalOpen(false)}
                  className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                  aria-label="Tutup pop-up pencarian"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form Content */}
              <form
                onSubmit={(e) => {
                  handleSearchSubmit(e);
                  setIsSearchModalOpen(false);
                }}
                className="p-4 sm:p-6 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* 1. Keyword Input */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      aria-label="Kata kunci pencarian"
                      placeholder="Cari nama pelatih, akademi renang, atau kolam..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-12 pl-11 pr-10 rounded-2xl border border-slate-200 bg-slate-50 text-[13px] text-slate-900 placeholder:text-slate-400 font-medium focus:outline-none focus:bg-white focus:border-[#0B2A6F] focus:shadow-[0_0_0_4px_rgba(11,42,111,0.08)] transition-all"
                      autoFocus
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        aria-label="Hapus kata kunci"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* 2. City Selector */}
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={selectedCity}
                      aria-label="Pilih kota atau lokasi"
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full h-12 pl-11 pr-10 rounded-2xl border border-slate-200 bg-slate-50 text-[13px] text-slate-900 font-semibold focus:outline-none focus:bg-white focus:border-[#0B2A6F] appearance-none cursor-pointer transition-all"
                    >
                      <option value="all">Semua Kota (Seluruh Indonesia)</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* 3. Service Type Selector */}
                  <div className="relative">
                    <Layers className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={serviceType}
                      aria-label="Pilih jenis layanan"
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full h-12 pl-11 pr-10 rounded-2xl border border-slate-200 bg-slate-50 text-[13px] text-slate-900 font-semibold focus:outline-none focus:bg-white focus:border-[#0B2A6F] appearance-none cursor-pointer transition-all"
                    >
                      <option value="all">Semua Layanan (Pelatih, Kolam, Klub, Terapi)</option>
                      <option value="coach">Pelatih Privat</option>
                      <option value="sekolah">Sekolah Renang</option>
                      <option value="pools">Tiket Kolam</option>
                      <option value="club">Klub Renang</option>
                      <option value="terapi">Terapi Air</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* 4. Quick Suggestions */}
                  <div className="pt-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
                      Pencarian Cepat / Rekomendasi:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {["Jakarta", "Bandung", "Surabaya", "Pelatih Privat", "Olimpiade 50m", "Anak & Balita"].map(
                        (tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              if (tag === "Jakarta" || tag === "Bandung" || tag === "Surabaya") {
                                setSelectedCity(tag);
                              } else if (tag === "Pelatih Privat") {
                                setServiceType("coach");
                              } else if (tag === "Anak & Balita") {
                                setActiveCategory("anak");
                              } else if (tag === "Olimpiade 50m") {
                                setServiceType("pools");
                              }
                            }}
                            className="h-8 px-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200/60 transition-all cursor-pointer"
                          >
                            {tag}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="pt-6 mt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-bold text-slate-500 hover:text-red-600 flex items-center gap-1.5 cursor-pointer order-2 sm:order-1 py-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Filter</span>
                  </button>

                  <div className="flex items-center gap-2 w-full sm:w-auto order-1 sm:order-2">
                    <button
                      type="button"
                      onClick={() => setIsSearchModalOpen(false)}
                      className="flex-1 sm:flex-none h-12 px-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                    >
                      Terapkan di Beranda
                    </button>
                    <Button
                      type="submit"
                      variant="navy"
                      className="flex-1 sm:flex-none h-12 px-6 rounded-full font-bold text-xs gap-2 shadow-[0_8px_20px_rgba(11,42,111,0.22)] cursor-pointer"
                    >
                      <Search className="w-4 h-4 text-[#D4FF00]" />
                      <span>Buka Halaman Hasil</span>
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Desktop Active Filter Chips */}
        {hasActiveFilters && (
          <div className="hidden md:flex items-center flex-wrap gap-2 px-1 text-xs">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Filter Aktif:
            </span>
            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0B2A6F] border border-blue-200/80 font-semibold">
                <span>Kata Kunci: "{searchQuery}"</span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedCity !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-900 border border-sky-200 font-semibold">
                <MapPin className="w-3 h-3 text-[#0284C7]" />
                <span>{selectedCity}</span>
                <button
                  type="button"
                  onClick={() => setSelectedCity("all")}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {serviceType !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 font-semibold">
                <Waves className="w-3 h-3 text-indigo-600" />
                <span>{getServiceLabel(serviceType)}</span>
                <button
                  type="button"
                  onClick={() => setServiceType("all")}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-red-600 transition-colors cursor-pointer ml-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Semua</span>
            </button>
          </div>
        )}

        {/* 3. MAIN CONTENT (LESSONS & POOLS WITH RESPONSIVE GRID) */}
        <main className="space-y-8">
          {activeCategory !== "all" && (
            <div className="flex items-center justify-between bg-blue-50/80 border border-blue-200/60 px-4 py-2.5 rounded-full text-xs text-[#0B2A6F]">
              <span className="font-medium">
                Menampilkan kategori khusus: <strong className="font-bold">Anak & Balita</strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className="font-bold hover:underline text-[#0B2A6F] cursor-pointer"
              >
                Reset Filter ×
              </button>
            </div>
          )}

          {/* Loading state */}
          {loading ? (
            <div className="py-24 text-center text-sm font-semibold text-slate-500">
              Memuat data kolam renang & pelatih...
            </div>
          ) : (
            <div className="space-y-12">
              {/* Lessons & Coaches Section */}
              {filteredProviders.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-['Plus_Jakarta_Sans'] text-xl md:text-2xl font-extrabold text-[#0B2A6F] tracking-tight">
                        Pelatih Renang & Akademi Pilihan
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Instruktur berlisensi dengan kurikulum privat terarah untuk anak & dewasa.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to="/providers"
                        className="hidden sm:inline-flex text-xs font-bold text-[#0B2A6F] hover:underline mr-2"
                      >
                        Lihat Semua ({filteredProviders.length}) →
                      </Link>
                      <button
                        type="button"
                        onClick={() => scrollSlider(providersSliderRef, -1)}
                        aria-label="Geser ke kiri"
                        className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 flex items-center justify-center text-slate-700 shadow-xs hover:border-slate-300 transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollSlider(providersSliderRef, 1)}
                        aria-label="Geser ke kanan"
                        className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 flex items-center justify-center text-slate-700 shadow-xs hover:border-slate-300 transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Horizontal Slider: Minimal 4 items visible on desktop + Action Card at end */}
                  <div
                    ref={providersSliderRef}
                    className="flex items-stretch gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory py-3 px-1 -mx-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {filteredProviders.map((prov) => (
                      <div
                        key={prov.id}
                        className="w-[280px] sm:w-[300px] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 snap-start flex flex-col"
                      >
                        <ProviderCard provider={prov} />
                      </div>
                    ))}

                    {/* Action Card: Lihat Semua di akhir slider */}
                    <div className="w-[280px] sm:w-[300px] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 snap-start flex flex-col">
                      <Link
                        to="/providers"
                        className="group bg-gradient-to-br from-blue-50/90 via-sky-50/50 to-white rounded-[24px] border-2 border-dashed border-blue-200 hover:border-blue-500 shadow-[0_20px_40px_rgba(11,42,111,0.06)] hover:shadow-[0_24px_48px_rgba(11,42,111,0.12)] hover:-translate-y-1 active:scale-[0.985] transition-all duration-300 p-5 flex flex-col justify-between items-center text-center cursor-pointer flex-1 h-full"
                      >
                        <div className="my-auto flex flex-col items-center">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0B2A6F] to-[#2EC4B6] text-white flex items-center justify-center shadow-md shadow-blue-900/15 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                            <Compass className="w-6 h-6" />
                          </div>
                          <h3 className="mt-3.5 font-['Plus_Jakarta_Sans'] text-base font-extrabold text-[#0B2A6F] group-hover:text-blue-600 transition-colors">
                            Lihat Semua Pelatih
                          </h3>
                          <span className="inline-block mt-1.5 px-2.5 py-0.5 bg-blue-100/80 text-[#0B2A6F] rounded-full text-[11px] font-semibold">
                            Total {filteredProviders.length} Pelatih & Akademi
                          </span>
                          <p className="text-[11px] text-slate-500 mt-2 leading-relaxed max-w-[200px]">
                            Jelajahi seluruh daftar lengkap dengan filter kota dan tarif sesi.
                          </p>
                        </div>

                        <div className="w-full pt-3 border-t border-blue-100/80">
                          <span className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0B2A6F] group-hover:bg-[#2EC4B6] text-white font-bold text-xs shadow-sm transition-colors duration-200">
                            <span>Buka Katalog Pelatih</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                          </span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* Waves & Pools Section */}
              {filteredPools.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-['Plus_Jakarta_Sans'] text-xl md:text-2xl font-extrabold text-[#0B2A6F] tracking-tight">
                        Kolam Renang & Tiket Masuk
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Standar olimpiade, kolam air hangat, dan wahana rekreasi keluarga.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to="/pools"
                        className="hidden sm:inline-flex text-xs font-bold text-[#0B2A6F] hover:underline mr-2"
                      >
                        Lihat Semua ({filteredPools.length}) →
                      </Link>
                      <button
                        type="button"
                        onClick={() => scrollSlider(poolsSliderRef, -1)}
                        aria-label="Geser ke kiri"
                        className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 flex items-center justify-center text-slate-700 shadow-xs hover:border-slate-300 transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollSlider(poolsSliderRef, 1)}
                        aria-label="Geser ke kanan"
                        className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 flex items-center justify-center text-slate-700 shadow-xs hover:border-slate-300 transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Horizontal Slider: Minimal 4 items visible on desktop + Action Card at end */}
                  <div
                    ref={poolsSliderRef}
                    className="flex items-stretch gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory py-3 px-1 -mx-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {filteredPools.map((pool) => (
                      <div
                        key={pool.id}
                        className="w-[280px] sm:w-[300px] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 snap-start flex flex-col"
                      >
                        <PoolCard pool={pool} />
                      </div>
                    ))}

                    {/* Action Card: Lihat Semua di akhir slider */}
                    <div className="w-[280px] sm:w-[300px] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 snap-start flex flex-col">
                      <Link
                        to="/pools"
                        className="group bg-gradient-to-br from-blue-50/90 via-sky-50/50 to-white rounded-[24px] border-2 border-dashed border-blue-200 hover:border-blue-500 shadow-[0_20px_40px_rgba(11,42,111,0.06)] hover:shadow-[0_24px_48px_rgba(11,42,111,0.12)] hover:-translate-y-1 active:scale-[0.985] transition-all duration-300 p-5 flex flex-col justify-between items-center text-center cursor-pointer flex-1 h-full"
                      >
                        <div className="my-auto flex flex-col items-center">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0B2A6F] to-[#2EC4B6] text-white flex items-center justify-center shadow-md shadow-blue-900/15 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                            <Waves className="w-6 h-6" />
                          </div>
                          <h3 className="mt-3.5 font-['Plus_Jakarta_Sans'] text-base font-extrabold text-[#0B2A6F] group-hover:text-blue-600 transition-colors">
                            Lihat Semua Kolam
                          </h3>
                          <span className="inline-block mt-1.5 px-2.5 py-0.5 bg-blue-100/80 text-[#0B2A6F] rounded-full text-[11px] font-semibold">
                            Total {filteredPools.length} Kolam Renang
                          </span>
                          <p className="text-[11px] text-slate-500 mt-2 leading-relaxed max-w-[200px]">
                            Jelajahi seluruh fasilitas kolam renang lengkap dengan tiket masuk.
                          </p>
                        </div>

                        <div className="w-full pt-3 border-t border-blue-100/80">
                          <span className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0B2A6F] group-hover:bg-[#2EC4B6] text-white font-bold text-xs shadow-sm transition-colors duration-200">
                            <span>Buka Katalog Kolam</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                          </span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* Empty state */}
              {filteredProviders.length === 0 && filteredPools.length === 0 && (
                <div className="py-20 text-center space-y-3 bg-white rounded-[28px] border border-slate-200 p-8 shadow-sm max-w-lg mx-auto">
                  <Sparkles className="w-8 h-8 text-amber-500 mx-auto" />
                  <h3 className="font-['Plus_Jakarta_Sans'] font-extrabold text-base text-[#0B2A6F]">
                    Tidak ditemukan data untuk kategori ini
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Coba ganti pilihan kategori atau atur ulang filter pencarian untuk melihat seluruh direktori.
                  </p>
                  <Button
                    variant="navy"
                    size="sm"
                    onClick={() => {
                      setActiveCategory("all");
                      setSelectedCity("all");
                      setSearchQuery("");
                      setServiceType("all");
                    }}
                    className="rounded-full text-xs font-bold px-5"
                  >
                    Tampilkan Semua
                  </Button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Home;
