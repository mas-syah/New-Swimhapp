import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  MapPin, 
  Star, 
  ArrowRight, 
  Search, 
  X, 
  Layers, 
  Navigation, 
  Plus, 
  Minus, 
  SlidersHorizontal,
  LocateFixed,
  RotateCcw,
  Loader2
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { api, typeLabel, formatRupiah } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { VerifiedBadge } from "@/components/VerifiedBadge";

// Fix Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Helpers for Price on Map Pins
function getPoolPrice(pool) {
  if (pool.ticket_types && pool.ticket_types.length > 0) {
    const valid = pool.ticket_types
      .map((t) => Number(t.price))
      .filter((p) => !isNaN(p) && p > 0);
    if (valid.length > 0) return Math.min(...valid);
  }
  return Number(pool.price_from || pool.price || 0);
}

function getProviderPrice(provider) {
  return Number(provider.price_from || provider.price || 0);
}

function formatPinPrice(price) {
  if (!price || price <= 0) return "Gratis";
  return formatRupiah(price);
}

function createPricePinIcon(priceText, isSelected = false, type = "pool") {
  return L.divIcon({
    className: "swimhub-price-marker-div",
    html: `
      <div class="swimhub-price-pin ${isSelected ? "is-selected" : ""} is-${type}">
        <div class="swimhub-price-pill">
          ${priceText}
        </div>
        <div class="swimhub-price-arrow"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -32],
  });
}

function createUserLocationIcon() {
  return L.divIcon({
    className: "swimhub-user-pin-container",
    html: `
      <div class="swimhub-user-pin">
        <div class="swimhub-user-pulse"></div>
        <div class="swimhub-user-dot"></div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14],
  });
}

const DEFAULT_IMG = "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80";

// Helper component to smoothly pan/zoom map programmatically
function MapController({ flyTarget }) {
  const map = useMap();
  useEffect(() => {
    if (flyTarget && flyTarget.center) {
      map.flyTo(flyTarget.center, flyTarget.zoom || 14, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  }, [flyTarget, map]);
  return null;
}

// Helper to pass map instance out of MapContainer
function MapInstanceBridge({ onMapReady }) {
  const map = useMap();
  useEffect(() => {
    if (map && onMapReady) onMapReady(map);
  }, [map, onMapReady]);
  return null;
}

// Custom map controls helper
function MapZoomButtons({ map }) {
  return (
    <div className="w-10 flex flex-col bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 shadow-md overflow-hidden shrink-0">
      <button
        onClick={() => map?.zoomIn()}
        className="w-10 h-10 flex items-center justify-center text-[#0B2A6F] hover:bg-slate-100 transition-colors border-b border-slate-200 active:bg-slate-200"
        title="Perbesar Peta (+)"
        aria-label="Perbesar Peta"
      >
        <Plus className="w-4 h-4" />
      </button>
      <button
        onClick={() => map?.zoomOut()}
        className="w-10 h-10 flex items-center justify-center text-[#0B2A6F] hover:bg-slate-100 transition-colors active:bg-slate-200"
        title="Perkecil Peta (-)"
        aria-label="Perkecil Peta"
      >
        <Minus className="w-4 h-4" />
      </button>
    </div>
  );
}

export function MapPage() {
  const [providers, setProviders] = useState([]);
  const [pools, setPools] = useState([]);
  const [cities, setCities] = useState([]);
  const [filterType, setFilterType] = useState("all"); // 'all' | 'pools' | 'providers'
  const [selectedCity, setSelectedCity] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth >= 768;
    }
    return false;
  });

  // Realtime Geolocation state
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationToast, setLocationToast] = useState(null);

  const defaultCenter = [-6.25, 106.85]; // Jabodetabek center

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
        console.error("Gagal memuat peta fasilitas", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (selectedItem) setSelectedItem(null);
        else if (drawerOpen) setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItem, drawerOpen]);

  // Filter pools
  const filteredPools = pools.filter((p) => {
    if (filterType === "providers") return false;
    if (selectedCity !== "all" && p.city.toLowerCase() !== selectedCity.toLowerCase()) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (p.name || "").toLowerCase().includes(q);
      const matchAddr = (p.address || "").toLowerCase().includes(q);
      if (!matchName && !matchAddr) return false;
    }
    return true;
  });

  // Filter providers
  const filteredProviders = providers.filter((p) => {
    if (filterType === "pools") return false;
    if (selectedCity !== "all" && p.city.toLowerCase() !== selectedCity.toLowerCase()) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (p.name || "").toLowerCase().includes(q);
      const matchAddr = (p.address || "").toLowerCase().includes(q);
      if (!matchName && !matchAddr) return false;
    }
    return true;
  });

  const totalPoints = filteredPools.length + filteredProviders.length;

  // Handle selecting an item
  const handleSelectItem = (type, data) => {
    setSelectedItem({ type, data });
    if (data.lat && data.lng) {
      setFlyTarget({ center: [data.lat, data.lng], zoom: 15 });
    }
    // On mobile, automatically close drawer so user can see map and card
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setDrawerOpen(false);
    }
  };

  const handleLocateUser = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setLocationToast({
        type: "error",
        message: "Browser Anda tidak mendukung deteksi lokasi (Geolocation).",
      });
      setTimeout(() => setLocationToast(null), 3500);
      return;
    }

    setIsLocating(true);
    setLocationToast({
      type: "loading",
      message: "Sedang mendeteksi posisi GPS realtime Anda...",
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const coords = { lat: latitude, lng: longitude, accuracy };
        setUserLocation(coords);
        setIsLocating(false);
        setLocationToast({
          type: "success",
          message: "Lokasi Anda berhasil ditemukan!",
        });
        setTimeout(() => setLocationToast(null), 3000);

        if (mapInstance) {
          mapInstance.flyTo([latitude, longitude], 15, { duration: 1.2 });
        } else {
          setFlyTarget({ center: [latitude, longitude], zoom: 15 });
        }
      },
      (err) => {
        setIsLocating(false);
        let msg = "Tidak dapat mengakses lokasi. Periksa izin GPS di browser.";
        if (err.code === 1) {
          msg = "Akses lokasi ditolak. Silakan izinkan lokasi di pengaturan browser Anda.";
        } else if (err.code === 2) {
          msg = "Lokasi tidak dapat ditentukan. Pastikan GPS perangkat Anda aktif.";
        } else if (err.code === 3) {
          msg = "Waktu pencarian GPS habis.";
        }
        setLocationToast({
          type: "error",
          message: msg,
        });
        setTimeout(() => setLocationToast(null), 4000);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  };

  const resetMapCenter = () => {
    setSelectedItem(null);
    if (mapInstance) {
      mapInstance.flyTo(defaultCenter, 10, { duration: 1 });
    } else {
      setFlyTarget({ center: defaultCenter, zoom: 10 });
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-64px)] min-h-[calc(100vh-64px)] flex flex-col bg-slate-50 overflow-hidden">
      {/* THE FLOATING INTERACTIVE MAP */}
      <div className="absolute inset-0 z-0">
            <MapContainer
              center={defaultCenter}
              zoom={10}
              scrollWheelZoom={true}
              zoomControl={false}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapInstanceBridge onMapReady={setMapInstance} />
              <MapController flyTarget={flyTarget} />

              {/* Pools Markers */}
              {filteredPools.map((pool) => {
                const price = getPoolPrice(pool);
                const priceText = formatPinPrice(price);
                const isSelected = selectedItem?.type === "pool" && selectedItem?.data?.id === pool.id;
                const icon = createPricePinIcon(priceText, isSelected, "pool");

                return (
                  <Marker
                    key={`pool-${pool.id}-${isSelected ? "sel" : "def"}`}
                    position={[pool.lat || -6.2, pool.lng || 106.8]}
                    icon={icon}
                    eventHandlers={{
                      click: () => handleSelectItem("pool", pool),
                    }}
                  >
                    <Popup>
                      <div className="p-1 space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-semibold text-rose-600 uppercase tracking-wider text-[10px]">
                            Kolam Renang
                          </span>
                          <span className="font-bold text-[#0B2A6F] text-[11px] tabular-nums">
                            {priceText}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-[#0B1320]">{pool.name}</h4>
                        <p className="text-slate-500 line-clamp-1">{pool.address}</p>
                        <Link
                          to={`/pools/${pool.id}`}
                          state={{ pool }}
                          className="inline-block mt-2 font-medium text-sky-700 hover:underline"
                        >
                          Buka Tiket & Fasilitas →
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* Providers Markers */}
              {filteredProviders.map((prov) => {
                const price = getProviderPrice(prov);
                const priceText = formatPinPrice(price);
                const isSelected = selectedItem?.type === "provider" && selectedItem?.data?.id === prov.id;
                const icon = createPricePinIcon(priceText, isSelected, "provider");

                return (
                  <Marker
                    key={`prov-${prov.id}-${isSelected ? "sel" : "def"}`}
                    position={[prov.lat || -6.25, prov.lng || 106.85]}
                    icon={icon}
                    eventHandlers={{
                      click: () => handleSelectItem("provider", prov),
                    }}
                  >
                    <Popup>
                      <div className="p-1 space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-semibold text-sky-700 uppercase tracking-wider text-[10px]">
                            {typeLabel(prov.type)}
                          </span>
                          <span className="font-bold text-[#0B2A6F] text-[11px] tabular-nums">
                            {priceText}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-[#0B1320] flex items-center gap-1.5">
                          <span>{prov.name}</span>
                          {prov.verified && <VerifiedBadge size="xs" trainerName={prov.name} />}
                        </h4>
                        <p className="text-slate-500 line-clamp-1">{prov.address}</p>
                        <Link
                          to={`/providers/${prov.id}`}
                          state={{ provider: prov }}
                          className="inline-block mt-2 font-medium text-sky-700 hover:underline"
                        >
                          Buka Profil & Kontak →
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* Realtime User Location GPS Marker */}
              {userLocation && (
                <Marker
                  position={[userLocation.lat, userLocation.lng]}
                  icon={createUserLocationIcon()}
                  zIndexOffset={1000}
                >
                  <Popup className="swimhub-custom-popup">
                    <div className="p-2.5 text-center min-w-[160px]">
                      <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#0B2A6F]">
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
                        Lokasi Anda Saat Ini
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Akurasi: ±{Math.round(userLocation.accuracy || 15)} meter
                      </p>
                      <button
                        onClick={() => {
                          if (mapInstance) {
                            mapInstance.flyTo([userLocation.lat, userLocation.lng], 16, { duration: 1 });
                          }
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-800 font-bold underline"
                      >
                        Perbesar ke Posisi Saya
                      </button>
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>

          {/* FLOATING TOP HEADER & FILTER BAR */}
          <div className="absolute top-3 sm:top-4 left-3 right-3 sm:left-4 sm:right-4 z-[500] pointer-events-none">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3 bg-white/95 backdrop-blur-md p-3 sm:p-3.5 rounded-[26px] border border-slate-200 shadow-[0_12px_36px_rgb(0,0,0,0.08)] pointer-events-auto transition-all">
              {/* Row 1: Title, Count, Mobile controls */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#0B2A6F] flex items-center justify-center text-[#D4FF00] shrink-0 shadow-xs">
                    <Navigation className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <h1 className="font-['Sora'] font-extrabold text-sm sm:text-base text-[#0B2A6F] leading-tight">
                      Peta Fasilitas
                    </h1>
                    <span className="text-[11px] sm:text-xs text-slate-500 font-medium">
                      {totalPoints} lokasi ditemukan
                    </span>
                  </div>
                </div>

                {/* Mobile Drawer Trigger */}
                <div className="flex items-center gap-2 md:hidden">
                  <button
                    onClick={() => setDrawerOpen(!drawerOpen)}
                    className="h-10 px-3.5 rounded-full bg-[#0B2A6F] text-xs font-bold text-white flex items-center gap-1.5 shadow-xs hover:bg-[#123DA0] active:scale-95 transition-all"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4FF00]" />
                    <span>{drawerOpen ? "Tutup" : `Daftar (${totalPoints})`}</span>
                    {filterType !== "all" && (
                      <span className="w-2 h-2 rounded-full bg-[#D4FF00]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Search Bar & City Selector (Side-by-side on mobile & desktop) */}
              <div className="flex items-center gap-2 flex-1 w-full md:w-auto md:max-w-md">
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Cari kolam, pelatih..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-11 pl-10 pr-8 rounded-full border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0B2A6F] transition-all shadow-xs"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* City select */}
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="h-11 px-3 sm:px-4 rounded-full border border-slate-200 bg-white text-xs sm:text-sm font-bold text-[#0B2A6F] focus:outline-none focus:ring-2 focus:ring-[#0B2A6F] shrink-0 shadow-xs cursor-pointer hover:bg-slate-50 transition-colors max-w-[130px] sm:max-w-[160px] truncate"
                >
                  <option value="all">Semua Kota</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Desktop Drawer Toggle (Clean & Space-Saving) */}
              <div className="hidden md:flex items-center shrink-0">
                <button
                  onClick={() => setDrawerOpen(!drawerOpen)}
                  className={`flex items-center gap-2 h-11 px-4 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 shadow-xs ${
                    drawerOpen
                      ? "bg-[#0B2A6F] text-white"
                      : "bg-white text-[#0B2A6F] border border-slate-200 hover:bg-slate-100"
                  }`}
                  title="Tampilkan / Sembunyikan Panel Lokasi"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#D4FF00]" />
                  <span>{drawerOpen ? "Tutup Daftar" : `Daftar Lokasi (${totalPoints})`}</span>
                  {filterType !== "all" && (
                    <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#D4FF00] text-[#0B2A6F]">
                      {filterType === "pools" ? "Kolam" : "Pelatih"}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Backdrop for Drawer */}
          {drawerOpen && (
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-[550] md:hidden"
              onClick={() => setDrawerOpen(false)}
            />
          )}

          {/* FLOATING LEFT DRAWER / LOCATIONS LIST */}
          {drawerOpen && (
            <div className="fixed inset-x-3 bottom-16 top-24 z-[600] md:absolute md:top-24 md:left-4 md:inset-x-auto md:bottom-auto md:w-[410px] md:max-h-[calc(100vh-120px)] bg-white/95 backdrop-blur-md rounded-[24px] border border-black/[0.08] shadow-[0_20px_50px_rgba(11,42,111,0.18)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-4 transition-all">
              {/* Drawer Header */}
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-white/80">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-['Sora'] font-extrabold text-sm text-[#0B2A6F]">
                      Daftar Lokasi Terdekat
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#0B2A6F] text-[11px] font-bold">
                      {totalPoints}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                    Pilih lokasi untuk memfokuskan peta
                  </p>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-[#0B2A6F] text-xs font-bold transition-all active:scale-95"
                  aria-label="Tutup Panel Lokasi"
                  title="Tutup Panel Lokasi (Esc)"
                >
                  <span>Tutup</span>
                  <X className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>

              {/* Segmented Filter Control Moved Inside Locations Panel to Save Space */}
              <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70 shrink-0">
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/80 rounded-full text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setFilterType("all")}
                    className={`py-1.5 px-2 rounded-full text-center transition-all truncate text-[11px] sm:text-xs ${
                      filterType === "all"
                        ? "bg-[#0B2A6F] text-white shadow-xs"
                        : "text-slate-600 hover:text-[#0B2A6F]"
                    }`}
                  >
                    Semua ({pools.length + providers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterType("pools")}
                    className={`py-1.5 px-2 rounded-full text-center transition-all truncate text-[11px] sm:text-xs ${
                      filterType === "pools"
                        ? "bg-[#0B2A6F] text-white shadow-xs"
                        : "text-slate-600 hover:text-[#0B2A6F]"
                    }`}
                  >
                    Kolam ({pools.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterType("providers")}
                    className={`py-1.5 px-2 rounded-full text-center transition-all truncate text-[11px] sm:text-xs ${
                      filterType === "providers"
                        ? "bg-[#0B2A6F] text-white shadow-xs"
                        : "text-slate-600 hover:text-[#0B2A6F]"
                    }`}
                  >
                    Pelatih ({providers.length})
                  </button>
                </div>
              </div>

              {/* Scrollable Items List */}
              <div className="overflow-y-auto p-3 space-y-2.5 max-h-full">
                {totalPoints === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 font-medium">
                    Tidak ada lokasi yang cocok dengan filter.
                  </div>
                ) : (
                  [
                    ...filteredPools.map((p) => ({ ...p, _itemType: "pool" })),
                    ...filteredProviders.map((pr) => ({ ...pr, _itemType: "provider" })),
                  ].map((item) => {
                    const isPool = item._itemType === "pool";
                    const isSelected = selectedItem?.type === item._itemType && selectedItem?.data?.id === item.id;
                    const priceValue = isPool ? getPoolPrice(item) : getProviderPrice(item);
                    const formattedPrice = formatPinPrice(priceValue);

                    return (
                      <div
                        key={`${item._itemType}-${item.id}`}
                        onClick={() => handleSelectItem(item._itemType, item)}
                        className={`rounded-[18px] p-3 transition-all cursor-pointer border ${
                          isSelected
                            ? "bg-[#0B2A6F] text-white border-[#0B2A6F] shadow-lg ring-2 ring-[#0B2A6F]/20"
                            : "bg-white hover:bg-slate-50/90 text-slate-800 border-slate-200/80 shadow-xs hover:shadow-md"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-14 h-14 rounded-[14px] overflow-hidden shrink-0 bg-slate-100 relative border border-black/5">
                            <img
                              src={item.image || DEFAULT_IMG}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = DEFAULT_IMG;
                              }}
                              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[10px] mb-1">
                              <span
                                className={`font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                  isSelected
                                    ? "bg-white/20 text-white"
                                    : isPool
                                    ? "bg-rose-50 text-rose-600"
                                    : "bg-sky-50 text-sky-700"
                                }`}
                              >
                                {isPool ? "Kolam Renang" : typeLabel(item.type)}
                              </span>
                              <span className={isSelected ? "text-white/40" : "text-slate-300"}>·</span>
                              <span className={`font-semibold ${isSelected ? "text-white/80" : "text-slate-500"}`}>
                                {item.city}
                              </span>
                            </div>

                            <h4
                              className={`font-['Sora'] font-bold text-xs truncate leading-snug ${
                                isSelected ? "text-white" : "text-[#0B2A6F]"
                              }`}
                            >
                              {item.name}
                            </h4>

                            <p
                              className={`text-[11px] truncate mt-0.5 ${
                                isSelected ? "text-white/70" : "text-slate-500"
                              }`}
                            >
                              {item.address}
                            </p>

                            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-black/5">
                              <div className="flex items-center gap-1 text-[11px]">
                                <Star className={`w-3.5 h-3.5 ${isSelected ? "fill-amber-300 text-amber-300" : "fill-[#FF5722] text-[#FF5722]"}`} />
                                <span className={`font-bold ${isSelected ? "text-white" : "text-[#0B2A6F]"}`}>
                                  {item.rating || 5.0}
                                </span>
                              </div>

                              <span className={`text-[11px] font-bold tabular-nums ${isSelected ? "text-[#D4FF00]" : "text-[#0B2A6F]"}`}>
                                {formattedPrice}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* FLOATING SELECTED FACILITY DETAIL CARD */}
          {selectedItem && (
            <div className="fixed bottom-16 left-3 right-3 sm:bottom-6 sm:right-6 sm:left-auto sm:w-96 z-[500] bg-white rounded-[24px] border border-slate-200 shadow-[0_12px_40px_rgba(11,42,111,0.12)] p-4 animate-in fade-in slide-in-from-bottom-4 transition-all">
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full text-slate-500 hover:text-[#0B2A6F] hover:bg-slate-100 z-10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-3">
                <div className="aspect-[16/9] rounded-[16px] overflow-hidden bg-slate-100 relative">
                  <img
                    src={selectedItem.data.image || DEFAULT_IMG}
                    alt={selectedItem.data.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_IMG;
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 px-3 py-1 rounded-full bg-[#0B2A6F] text-[10px] font-bold text-white uppercase tracking-wider shadow-sm">
                    {selectedItem.type === "pool" ? "Kolam Renang" : typeLabel(selectedItem.data.type)}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold mb-1">
                    <span className="text-[#0B2A6F] font-bold">{selectedItem.data.city}</span>
                    <span aria-hidden="true">·</span>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200">
                      <Star className="w-3.5 h-3.5 fill-[#FF5722] text-[#FF5722]" />
                      <span className="font-bold text-[#0B2A6F]">{selectedItem.data.rating || 5.0}</span>
                    </div>
                  </div>

                  <h3 className="font-['Sora'] font-bold text-base text-[#0B2A6F] leading-snug flex items-center gap-1.5">
                    <span>{selectedItem.data.name}</span>
                    {selectedItem.type !== "pool" && selectedItem.data.verified && (
                      <VerifiedBadge size="sm" trainerName={selectedItem.data.name} />
                    )}
                  </h3>

                  <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {selectedItem.data.address || selectedItem.data.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    {selectedItem.type === "pool" ? (
                      <div className="text-[11px] text-slate-500">
                        Mulai dari{" "}
                        <span className="font-bold text-sm text-[#0B2A6F] tabular-nums">
                          {formatPinPrice(getPoolPrice(selectedItem.data))}
                        </span>
                        <span className="text-[10px] text-slate-400">/orang</span>
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500">
                        Mulai dari{" "}
                        <span className="font-bold text-sm text-[#0B2A6F] tabular-nums">
                          {formatPinPrice(getProviderPrice(selectedItem.data))}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          /{selectedItem.data.price_unit || "sesi"}
                        </span>
                      </div>
                    )}
                  </div>

                  <Link
                    to={
                      selectedItem.type === "pool"
                        ? `/pools/${selectedItem.data.id}`
                        : `/providers/${selectedItem.data.id}`
                    }
                    state={
                      selectedItem.type === "pool"
                        ? { pool: selectedItem.data }
                        : { provider: selectedItem.data }
                    }
                  >
                    <Button variant="navy" className="rounded-full text-xs sm:text-sm font-bold gap-2 h-10 px-5 shadow-sm">
                      <span>Buka Halaman</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}

      {/* Geolocation Feedback Toast */}
      {locationToast && (
        <div className="absolute top-24 sm:top-20 left-1/2 -translate-x-1/2 z-[650] pointer-events-none animate-in fade-in slide-in-from-top-2 duration-200 max-w-[92vw]">
          <div
            className={`px-4 py-2 rounded-full text-xs font-bold shadow-xl border flex items-center gap-2 backdrop-blur-md ${
              locationToast.type === "error"
                ? "bg-rose-50/95 border-rose-200 text-rose-700"
                : locationToast.type === "success"
                ? "bg-emerald-50/95 border-emerald-200 text-emerald-800"
                : "bg-white/95 border-blue-200 text-blue-700"
            }`}
          >
            {locationToast.type === "loading" && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-blue-600" />}
            {locationToast.type === "success" && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>}
            {locationToast.type === "error" && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>}
            <span className="truncate">{locationToast.message}</span>
          </div>
        </div>
      )}

      {/* FLOATING MAP CONTROLS & LEGEND */}
      <div
        className={`absolute z-[450] flex flex-col items-end gap-2.5 transition-all duration-300 ${
          selectedItem
            ? "hidden md:flex md:bottom-6 md:right-[26rem]"
            : "flex bottom-20 right-3 sm:right-4 md:bottom-6 md:right-6"
        }`}
      >
        {/* Zoom Controls */}
        <MapZoomButtons map={mapInstance} />

        {/* Realtime User Location Button */}
        <button
          onClick={handleLocateUser}
          disabled={isLocating}
          className={`h-10 px-3.5 rounded-2xl bg-white/95 backdrop-blur-md border shadow-lg text-xs sm:text-sm font-bold flex items-center gap-2 transition-all active:scale-95 ${
            userLocation
              ? "text-blue-600 border-blue-300 ring-2 ring-blue-500/20"
              : "text-[#0B2A6F] border-slate-200/90 hover:bg-slate-100"
          }`}
          title="Arahkan Peta ke Lokasi Realtime Saya (GPS)"
          aria-label="Lokasi Realtime Saya"
        >
          {isLocating ? (
            <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
          ) : (
            <LocateFixed className={`w-4 h-4 ${userLocation ? "text-blue-600 animate-pulse" : "text-sky-600"}`} />
          )}
          <span className="hidden sm:inline">
            {isLocating ? "Mencari GPS..." : userLocation ? "Lokasi Saya" : "Cari Posisi Saya"}
          </span>
        </button>

        {/* Recenter Button (Reset ke Tampilan Default Peta) */}
        <button
          onClick={resetMapCenter}
          className="h-10 px-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg text-[#0B2A6F] hover:bg-slate-100 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all active:scale-95"
          title="Kembalikan Tampilan Peta Awal (Default Jabodetabek)"
          aria-label="Kembalikan Tampilan Peta Awal"
        >
          <RotateCcw className="w-4 h-4 text-slate-500" />
          <span className="hidden sm:inline">Pusatkan Peta</span>
        </button>
      </div>
    </div>
  );
}

export default MapPage;
