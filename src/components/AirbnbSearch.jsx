import React, { useState, useRef, useEffect, useCallback } from "react";
import { Search, MapPin, Layers, X, Check, ArrowRight } from "lucide-react";

/**
 * Service options - static definition outside component to prevent re-allocations
 */
const SERVICES = [
  { id: "all", label: "Semua Layanan", desc: "Pelatih privat, sekolah renang & tiket kolam", icon: "🌊" },
  { id: "coach", label: "Pelatih Privat", desc: "Instruktur 1-on-1 bersertifikasi", icon: "🏊‍♂️" },
  { id: "sekolah", label: "Sekolah Renang", desc: "Akademi & kelas berjenjang anak/dewasa", icon: "🏫" },
  { id: "pools", label: "Tiket Kolam", desc: "Kolam renang umum & reservasi instan", icon: "🎟️" },
  { id: "club", label: "Klub Prestasi", desc: "Latihan intensif & persiapan atlet", icon: "🏆" },
  { id: "terapi", label: "Terapi Air", desc: "Hydrotherapy pemulihan cedera & lansia", icon: "🩺" },
];

const POPULAR_SEARCHES = [
  "Pelatih Privat Dewasa",
  "Les Balita & Anak",
  "Olimpiade 50m",
  "Aquarobics & Terapi",
  "Kolam Indoor Hangat",
  "Senayan Aquatic",
];

/**
 * High-performance, lightweight Airbnb Search Bar:
 * - GPU-optimized transitions (150ms snappy duration)
 * - Zero layout thrashing (stable button width, stable padding, no flex reflow)
 * - Zero React state overhead on hover (pure CSS hover handling)
 * - Lightweight backdrop (no heavy GPU full-viewport backdrop-blur)
 * - Hardware-accelerated popover transitions
 */
export function AirbnbSearchBar({
  searchQuery,
  setSearchQuery,
  selectedCity,
  setSelectedCity,
  serviceType,
  setServiceType,
  cities = [],
  onSearch,
  getServiceLabel,
}) {
  const [activeTab, setActiveTab] = useState(null); // 'city' | 'service' | 'keyword' | null
  const containerRef = useRef(null);
  const keywordInputRef = useRef(null);

  // Close popover when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setActiveTab(null);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setActiveTab(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Snappy focus without artificial delay
  useEffect(() => {
    if (activeTab === "keyword" && keywordInputRef.current) {
      keywordInputRef.current.focus();
    }
  }, [activeTab]);

  const handleSelectCity = useCallback(
    (city, nextTab = "service") => {
      setSelectedCity(city);
      if (nextTab) {
        setActiveTab(nextTab);
      }
    },
    [setSelectedCity]
  );

  const handleSelectService = useCallback(
    (type, nextTab = "keyword") => {
      setServiceType(type);
      if (nextTab) {
        setActiveTab(nextTab);
      }
    },
    [setServiceType]
  );

  const handleSearchClick = useCallback(
    (e) => {
      e?.stopPropagation();
      setActiveTab(null);
      if (onSearch) {
        onSearch();
      }
    },
    [onSearch]
  );

  return (
    <div
      ref={containerRef}
      className={`relative w-full max-w-4xl mx-auto ${
        activeTab ? "z-50" : "z-30"
      }`}
    >
      {/* Lightweight, high-performance Backdrop (no GPU-heavy backdrop-blur) */}
      {activeTab && (
        <div
          className="fixed inset-0 bg-black/20 transition-opacity duration-150 z-30 pointer-events-auto"
          onClick={() => setActiveTab(null)}
          aria-hidden="true"
        />
      )}

      {/* Main Airbnb Segmented Pill Bar - Stable geometry, zero layout shift */}
      <div
        className={`relative z-40 w-full rounded-full transition-[background-color,box-shadow] duration-150 ease-out p-1 sm:p-1.5 ${
          activeTab
            ? "bg-[#EAEAEA] shadow-lg ring-1 ring-black/5"
            : "bg-white hover:shadow-md shadow-xs border border-slate-200/90"
        }`}
      >
        <div className="flex items-center w-full">
          {/* SEGMENT 1: LOKASI / KOTA */}
          <div
            onClick={() => setActiveTab(activeTab === "city" ? null : "city")}
            className={`relative flex-1 px-3 sm:px-6 py-2 sm:py-2.5 rounded-full cursor-pointer transition-[background-color,box-shadow] duration-150 select-none ${
              activeTab === "city"
                ? "bg-white shadow-md"
                : "hover:bg-black/5"
            }`}
          >
            <div className="flex flex-col text-left min-w-0">
              <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-slate-800 flex items-center gap-1 sm:gap-1.5 truncate">
                <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#0284C7] shrink-0" />
                <span>Kota</span>
                <span className="hidden sm:inline"> / Area</span>
              </span>
              <span className="text-[12px] sm:text-[14px] font-bold text-slate-900 truncate mt-0.5">
                {selectedCity === "all" ? (
                  <>
                    <span className="sm:hidden text-slate-400 font-normal">Pilih...</span>
                    <span className="hidden sm:inline text-slate-400 font-normal">Pilih kota...</span>
                  </>
                ) : (
                  <span className="text-[#0B2A6F] font-bold">{selectedCity}</span>
                )}
              </span>
            </div>
          </div>

          {/* Divider 1 */}
          <div
            className={`w-[1px] h-6 sm:h-7 bg-slate-200 shrink-0 transition-opacity duration-150 ${
              activeTab === "city" || activeTab === "service" ? "opacity-0" : "opacity-100"
            }`}
          />

          {/* SEGMENT 2: LAYANAN / PROGRAM */}
          <div
            onClick={() => setActiveTab(activeTab === "service" ? null : "service")}
            className={`relative flex-1 px-3 sm:px-6 py-2 sm:py-2.5 rounded-full cursor-pointer transition-[background-color,box-shadow] duration-150 select-none ${
              activeTab === "service"
                ? "bg-white shadow-md"
                : "hover:bg-black/5"
            }`}
          >
            <div className="flex flex-col text-left min-w-0">
              <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-slate-800 flex items-center gap-1 sm:gap-1.5 truncate">
                <Layers className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#0B2A6F] shrink-0" />
                <span>Layanan</span>
              </span>
              <span className="text-[12px] sm:text-[14px] font-bold text-slate-900 truncate mt-0.5">
                {serviceType === "all" ? (
                  <>
                    <span className="sm:hidden text-slate-400 font-normal">Semua</span>
                    <span className="hidden sm:inline text-slate-400 font-normal">Semua les/tiket</span>
                  </>
                ) : (
                  <span className="text-[#0B2A6F] font-bold truncate">
                    {getServiceLabel ? getServiceLabel(serviceType) : serviceType}
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Divider 2 */}
          <div
            className={`w-[1px] h-6 sm:h-7 bg-slate-200 shrink-0 transition-opacity duration-150 ${
              activeTab === "service" || activeTab === "keyword" ? "opacity-0" : "opacity-100"
            }`}
          />

          {/* SEGMENT 3: KATA KUNCI / SEARCH */}
          <div
            onClick={() => setActiveTab("keyword")}
            className={`relative flex-[1.1] sm:flex-[1.2] pl-3 sm:pl-6 pr-1.5 sm:pr-2 py-1.5 sm:py-2 rounded-full cursor-pointer transition-[background-color,box-shadow] duration-150 flex items-center justify-between gap-1.5 sm:gap-2 select-none ${
              activeTab === "keyword"
                ? "bg-white shadow-md"
                : "hover:bg-black/5"
            }`}
          >
            <div className="flex flex-col text-left min-w-0 flex-1">
              <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-slate-800">
                <span className="sm:hidden">Cari</span>
                <span className="hidden sm:inline">Pencarian</span>
              </span>
              {activeTab === "keyword" ? (
                <input
                  ref={keywordInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSearchClick(e);
                    }
                  }}
                  placeholder="Ketik nama / pelatih..."
                  className="w-full text-[12px] sm:text-[14px] font-bold text-slate-900 bg-transparent outline-none placeholder:text-slate-400 p-0 mt-0.5"
                />
              ) : (
                <span className="text-[12px] sm:text-[14px] font-bold text-slate-900 truncate mt-0.5">
                  {searchQuery ? (
                    <span className="text-[#0B2A6F]">"{searchQuery}"</span>
                  ) : (
                    <>
                      <span className="sm:hidden text-slate-400 font-normal">Kata kunci...</span>
                      <span className="hidden sm:inline text-slate-400 font-normal">Nama / spesialisasi...</span>
                    </>
                  )}
                </span>
              )}
            </div>

            {/* Quick Clear if Query exists */}
            {searchQuery && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchQuery("");
                }}
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors shrink-0 mr-0.5"
                title="Hapus kata kunci"
              >
                <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            )}

            {/* STABLE, COMPACT CIRCULAR SEARCH BUTTON (ZERO LAYOUT SQUASH) */}
            <button
              type="button"
              onClick={handleSearchClick}
              className="relative shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] active:scale-95 text-white flex items-center justify-center transition-transform duration-150 shadow-md cursor-pointer group"
              aria-label="Cari sekarang"
            >
              <Search className="w-4 h-4 text-[#D4FF00] group-hover:rotate-12 transition-transform duration-150 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* SNAPPY, HARDWARE-ACCELERATED POPOVER PANELS */}

      {/* 1. CITY POPOVER */}
      {activeTab === "city" && (
        <div className="absolute left-0 top-[calc(100%+8px)] w-full sm:w-[400px] max-w-[calc(100vw-32px)] bg-white rounded-3xl p-4 sm:p-5 shadow-2xl ring-1 ring-black/5 z-50 animate-in fade-in duration-150">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 font-['Sora']">Pilih Kota Tujuan</h4>
              <p className="text-[11px] text-slate-500">Cari pelatih dan kolam di kotamu</p>
            </div>
            {selectedCity !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedCity("all")}
                className="text-[11px] font-bold text-[#0284C7] hover:underline cursor-pointer"
              >
                Reset (Semua)
              </button>
            )}
          </div>

          {/* City selection options */}
          <div className="mt-2.5 space-y-1 max-h-56 sm:max-h-60 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => handleSelectCity("all")}
              className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-left transition-colors cursor-pointer ${
                selectedCity === "all"
                  ? "bg-blue-50/80 text-[#0B2A6F] font-bold ring-1 ring-blue-200"
                  : "hover:bg-slate-50 text-slate-700 font-medium"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs shrink-0">
                  ID
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Semua Kota (Seluruh Indonesia)</div>
                  <div className="text-[10px] text-slate-400">Jangkauan nasional</div>
                </div>
              </div>
              {selectedCity === "all" && <Check className="w-4 h-4 text-[#0B2A6F] shrink-0" />}
            </button>

            {cities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => handleSelectCity(city)}
                className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-left transition-colors cursor-pointer ${
                  selectedCity === city
                    ? "bg-blue-50/80 text-[#0B2A6F] font-bold ring-1 ring-blue-200"
                    : "hover:bg-slate-50 text-slate-700 font-medium"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-sky-50 text-[#0284C7] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{city}</div>
                    <div className="text-[10px] text-slate-400">Tersedia pelatih privat & tiket kolam</div>
                  </div>
                </div>
                {selectedCity === city && <Check className="w-4 h-4 text-[#0B2A6F] shrink-0" />}
              </button>
            ))}
          </div>

          {/* Quick Action Footer */}
          <div className="pt-2.5 mt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-500 truncate">
              {selectedCity === "all" ? "Seluruh Indonesia" : `Kota: ${selectedCity}`}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("service")}
                className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Layanan</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleSearchClick}
                className="px-3.5 py-1.5 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Cari Langsung
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. SERVICE POPOVER */}
      {activeTab === "service" && (
        <div className="absolute left-0 sm:left-[26%] md:left-[28%] top-[calc(100%+8px)] w-full sm:w-[420px] max-w-[calc(100vw-32px)] bg-white rounded-3xl p-4 sm:p-5 shadow-2xl ring-1 ring-black/5 z-50 animate-in fade-in duration-150">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 font-['Sora']">Kategori Layanan</h4>
              <p className="text-[11px] text-slate-500">Pilih jenis program atau fasilitas</p>
            </div>
            {serviceType !== "all" && (
              <button
                type="button"
                onClick={() => setServiceType("all")}
                className="text-[11px] font-bold text-[#0284C7] hover:underline cursor-pointer"
              >
                Reset (Semua)
              </button>
            )}
          </div>

          <div className="mt-2.5 space-y-1 max-h-56 sm:max-h-64 overflow-y-auto pr-1">
            {SERVICES.map((svc) => (
              <button
                key={svc.id}
                type="button"
                onClick={() => handleSelectService(svc.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-left transition-colors cursor-pointer ${
                  serviceType === svc.id
                    ? "bg-blue-50/80 text-[#0B2A6F] font-bold ring-1 ring-blue-200"
                    : "hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl shrink-0 p-1 bg-slate-100 rounded-xl">{svc.icon}</span>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{svc.label}</div>
                    <div className="text-[10px] text-slate-400">{svc.desc}</div>
                  </div>
                </div>
                {serviceType === svc.id && <Check className="w-4 h-4 text-[#0B2A6F] shrink-0" />}
              </button>
            ))}
          </div>

          {/* Quick Action Footer */}
          <div className="pt-2.5 mt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-500 truncate">
              {serviceType === "all" ? "Semua Layanan" : getServiceLabel ? getServiceLabel(serviceType) : serviceType}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("keyword")}
                className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Kata Kunci</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleSearchClick}
                className="px-3.5 py-1.5 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Cari Langsung
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. KEYWORD / SEARCH POPOVER */}
      {activeTab === "keyword" && (
        <div className="absolute left-0 right-0 sm:left-auto sm:right-0 top-[calc(100%+8px)] w-full sm:w-[400px] max-w-[calc(100vw-32px)] bg-white rounded-3xl p-4 sm:p-5 shadow-2xl ring-1 ring-black/5 z-50 animate-in fade-in duration-150">
          <div className="pb-3 border-b border-slate-100">
            <h4 className="text-sm font-extrabold text-slate-900 font-['Sora']">Pencarian Populer & Cepat</h4>
            <p className="text-[11px] text-slate-500">Ketik di bar atas atau pilih tag populer</p>
          </div>

          <div className="mt-2.5 space-y-2.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
              Sering Dicari Pengguna:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_SEARCHES.map((rec) => (
                <button
                  key={rec}
                  type="button"
                  onClick={() => {
                    setSearchQuery(rec);
                    setTimeout(() => {
                      handleSearchClick();
                    }, 50);
                  }}
                  className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-[#0B2A6F] hover:text-white text-slate-700 text-xs font-semibold transition-colors cursor-pointer active:scale-95"
                >
                  {rec}
                </button>
              ))}
            </div>

            <div className="pt-2.5 mt-2.5 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Tekan Enter untuk mencari</span>
              <button
                type="button"
                onClick={handleSearchClick}
                className="px-4 py-1.5 rounded-full bg-[#0B2A6F] text-white text-xs font-bold hover:bg-[#123DA0] transition-colors cursor-pointer shadow-xs"
              >
                Cari Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
