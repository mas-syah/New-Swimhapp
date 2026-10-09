import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  MapPin, 
  Star, 
  ArrowRight, 
  Search, 
  X, 
  Layers, 
  Maximize2, 
  Columns, 
  Navigation, 
  Plus, 
  Minus, 
  SlidersHorizontal 
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { api, typeLabel, formatRupiah } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";

// Fix Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom icons
const poolIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const providerIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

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
    <div className="w-8 flex flex-col bg-white/95 backdrop-blur-md rounded-xl border border-slate-200/90 shadow-md overflow-hidden shrink-0">
      <button
        onClick={() => map?.zoomIn()}
        className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 hover:text-[#0B1320] transition-colors border-b border-slate-100"
        title="Perbesar Peta (+)"
        aria-label="Perbesar Peta"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={() => map?.zoomOut()}
        className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 hover:text-[#0B1320] transition-colors"
        title="Perkecil Peta (-)"
        aria-label="Perkecil Peta"
      >
        <Minus className="w-3.5 h-3.5" />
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
  const [viewMode, setViewMode] = useState("split"); // 'split' (default) | 'floating'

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

  const resetMapCenter = () => {
    setSelectedItem(null);
    if (mapInstance) {
      mapInstance.flyTo(defaultCenter, 10, { duration: 1 });
    } else {
      setFlyTarget({ center: defaultCenter, zoom: 10 });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[calc(100vh-64px)] flex flex-col bg-slate-50 overflow-hidden">
      {/* VIEW MODE 1: FULL FLOATING MAP (DEFAULT) */}
      {viewMode === "floating" ? (
        <div className="relative w-full h-[calc(100vh-64px)] overflow-hidden">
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
              {filteredPools.map((pool) => (
                <Marker
                  key={`pool-${pool.id}`}
                  position={[pool.lat || -6.2, pool.lng || 106.8]}
                  icon={poolIcon}
                  eventHandlers={{
                    click: () => handleSelectItem("pool", pool),
                  }}
                >
                  <Popup>
                    <div className="p-1 space-y-1 text-xs">
                      <span className="font-semibold text-rose-600 uppercase tracking-wider text-[10px]">
                        Kolam Renang
                      </span>
                      <h4 className="font-bold text-sm text-[#0B1320]">{pool.name}</h4>
                      <p className="text-slate-500 line-clamp-1">{pool.address}</p>
                      <Link
                        to={`/pools/${pool.id}`}
                        className="inline-block mt-2 font-medium text-sky-700 hover:underline"
                      >
                        Buka Tiket & Fasilitas →
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Providers Markers */}
              {filteredProviders.map((prov) => (
                <Marker
                  key={`prov-${prov.id}`}
                  position={[prov.lat || -6.25, prov.lng || 106.85]}
                  icon={providerIcon}
                  eventHandlers={{
                    click: () => handleSelectItem("provider", prov),
                  }}
                >
                  <Popup>
                    <div className="p-1 space-y-1 text-xs">
                      <span className="font-semibold text-sky-700 uppercase tracking-wider text-[10px]">
                        {typeLabel(prov.type)}
                      </span>
                      <h4 className="font-bold text-sm text-[#0B1320]">{prov.name}</h4>
                      <p className="text-slate-500 line-clamp-1">{prov.address}</p>
                      <Link
                        to={`/providers/${prov.id}`}
                        className="inline-block mt-2 font-medium text-sky-700 hover:underline"
                      >
                        Buka Profil & Kontak →
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {/* FLOATING TOP HEADER & FILTER BAR */}
          <div className="absolute top-3 sm:top-4 left-3 right-3 sm:left-4 sm:right-4 z-[500] pointer-events-none">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 sm:gap-2.5 bg-white/95 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-slate-200/90 shadow-lg pointer-events-auto transition-all">
              {/* Row 1: Title, Count, Mobile controls */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#0B1320] flex items-center justify-center text-white shrink-0">
                    <Navigation className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400" />
                  </div>
                  <div>
                    <h1 className="font-['Outfit'] font-bold text-xs sm:text-sm text-[#0B1320] leading-none">
                      Peta Fasilitas
                    </h1>
                    <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium">
                      {totalPoints} lokasi ditemukan
                    </span>
                  </div>
                </div>

                {/* Mobile Drawer Trigger & Split Toggle */}
                <div className="flex items-center gap-1.5 md:hidden">
                  <button
                    onClick={() => setViewMode("split")}
                    className="h-7.5 px-2.5 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-slate-600 flex items-center gap-1"
                  >
                    <Columns className="w-3 h-3" />
                    <span>Split</span>
                  </button>
                  <button
                    onClick={() => setDrawerOpen(!drawerOpen)}
                    className="h-7.5 px-2.5 rounded-lg bg-slate-100 text-[11px] font-medium text-slate-700 flex items-center gap-1 hover:bg-slate-200"
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>{drawerOpen ? "Tutup" : "Daftar"}</span>
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Cari kolam, pelatih, jalan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8 pl-9 pr-8 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Filters & View Switcher */}
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 md:pb-0 scrollbar-none">
                {/* City select */}
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none shrink-0"
                >
                  <option value="all">Semua Kota</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                {/* Type segmented control */}
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs shrink-0">
                  <button
                    onClick={() => setFilterType("all")}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                      filterType === "all" ? "bg-white text-[#0B1320] shadow-xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Semua
                  </button>
                  <button
                    onClick={() => setFilterType("pools")}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                      filterType === "pools" ? "bg-white text-[#0B1320] shadow-xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Kolam
                  </button>
                  <button
                    onClick={() => setFilterType("providers")}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                      filterType === "providers" ? "bg-white text-[#0B1320] shadow-xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Pelatih
                  </button>
                </div>

                {/* Desktop Toggle Drawer */}
                <button
                  onClick={() => setDrawerOpen(!drawerOpen)}
                  className={`hidden md:flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium transition-colors shrink-0 ${
                    drawerOpen
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                  title="Tampilkan / Sembunyikan Panel Lokasi"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{drawerOpen ? "Tutup Daftar" : `Buka Daftar (${totalPoints})`}</span>
                </button>

                {/* Desktop Switch to Split Mode */}
                <button
                  onClick={() => setViewMode("split")}
                  className="hidden md:flex h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors items-center gap-1 shrink-0"
                  title="Tampilan Terpisah (Split)"
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span>Split</span>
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
            <div className="fixed inset-x-3 bottom-4 top-24 z-[600] md:absolute md:top-20 md:left-4 md:inset-x-auto md:bottom-auto md:w-96 md:max-h-[calc(100vh-110px)] bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-4 transition-all">
              {/* Drawer Header */}
              <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-white/50">
                <div>
                  <h3 className="font-['Outfit'] font-bold text-xs text-[#0B1320]">
                    Daftar Lokasi Terdekat
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Klik lokasi untuk fokus peta
                  </p>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 text-xs font-medium transition-colors"
                  aria-label="Tutup Panel Lokasi"
                  title="Tutup Panel Lokasi (Esc)"
                >
                  <span className="text-[11px] font-semibold">Tutup</span>
                  <X className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>

              {/* Scrollable Items List */}
              <div className="overflow-y-auto p-2 space-y-1.5 divide-y divide-slate-100/60 max-h-full">
                {totalPoints === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    Tidak ada lokasi yang cocok dengan filter.
                  </div>
                ) : (
                  [...filteredPools, ...filteredProviders].map((item) => {
                    const isPool = Boolean(item.ticket_types);
                    const isSelected = selectedItem?.data?.id === item.id;

                    return (
                      <div
                        key={`${isPool ? "pool" : "prov"}-${item.id}`}
                        onClick={() => handleSelectItem(isPool ? "pool" : "provider", item)}
                        className={`pt-1.5 first:pt-0 cursor-pointer group`}
                      >
                        <div
                          className={`p-2.5 rounded-xl transition-all flex items-start gap-3 ${
                            isSelected
                              ? "bg-slate-900 text-white shadow-md ring-1 ring-slate-900"
                              : "hover:bg-slate-100/80 text-slate-800"
                          }`}
                        >
                          <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-200">
                            <img
                              src={item.image || DEFAULT_IMG}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = DEFAULT_IMG;
                              }}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[10px] mb-0.5">
                              <span
                                className={`font-semibold uppercase tracking-wider ${
                                  isSelected
                                    ? "text-sky-300"
                                    : isPool
                                    ? "text-rose-600"
                                    : "text-sky-700"
                                }`}
                              >
                                {isPool ? "Kolam Renang" : typeLabel(item.type)}
                              </span>
                              <span className={isSelected ? "text-slate-400" : "text-slate-300"}>·</span>
                              <span className={isSelected ? "text-slate-300" : "text-slate-500"}>
                                {item.city}
                              </span>
                            </div>

                            <h4
                              className={`font-semibold text-xs truncate leading-snug ${
                                isSelected ? "text-white" : "text-[#0B1320]"
                              }`}
                            >
                              {item.name}
                            </h4>

                            <p
                              className={`text-[11px] truncate mt-0.5 ${
                                isSelected ? "text-slate-300" : "text-slate-500"
                              }`}
                            >
                              {item.address}
                            </p>

                            <div className="flex items-center justify-between mt-1 pt-1">
                              <div className="flex items-center gap-1 text-[10px]">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                <span className={isSelected ? "text-slate-200 font-medium" : "text-slate-700 font-medium"}>
                                  {item.rating || 5.0}
                                </span>
                              </div>

                              {isPool && item.ticket_types?.[0] && (
                                <span className={`text-[10px] font-semibold tabular-nums ${isSelected ? "text-sky-300" : "text-slate-700"}`}>
                                  {formatRupiah(item.ticket_types[0].price)}
                                </span>
                              )}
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
            <div className="fixed bottom-3 left-3 right-3 sm:bottom-6 sm:right-6 sm:left-auto sm:w-96 z-[500] bg-white/98 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-2xl p-3.5 sm:p-4 animate-in fade-in slide-in-from-bottom-4 transition-all">
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-3 right-3 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 z-10"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-3">
                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 relative">
                  <img
                    src={selectedItem.data.image || DEFAULT_IMG}
                    alt={selectedItem.data.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_IMG;
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0B1320]/80 backdrop-blur-md text-[10px] font-medium text-white uppercase tracking-wider">
                    {selectedItem.type === "pool" ? "Kolam Renang" : typeLabel(selectedItem.data.type)}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1">
                    <span>{selectedItem.data.city}</span>
                    <span aria-hidden="true">·</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-slate-800">{selectedItem.data.rating || 5.0}</span>
                    </div>
                  </div>

                  <h3 className="font-['Outfit'] font-bold text-base text-[#0B1320] leading-snug">
                    {selectedItem.data.name}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {selectedItem.data.address || selectedItem.data.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    {selectedItem.type === "pool" && selectedItem.data.ticket_types?.[0] ? (
                      <div className="text-[11px] text-slate-500">
                        Mulai dari{" "}
                        <span className="font-bold text-xs text-[#0B1320] tabular-nums">
                          {formatRupiah(selectedItem.data.ticket_types[0].price)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-500 font-medium">
                        Lisensi Terverifikasi
                      </span>
                    )}
                  </div>

                  <Link
                    to={
                      selectedItem.type === "pool"
                        ? `/pools/${selectedItem.data.id}`
                        : `/providers/${selectedItem.data.id}`
                    }
                  >
                    <Button variant="navy" size="sm" className="rounded-lg text-xs font-medium gap-1.5 h-8.5 px-3.5 shadow-xs">
                      <span>Buka Halaman</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* FLOATING MAP CONTROLS & LEGEND */}
          <div
            className={`absolute z-[450] flex flex-col items-start gap-2.5 transition-all duration-300 ${
              selectedItem
                ? "hidden md:flex md:bottom-6 md:left-[26rem]"
                : drawerOpen
                ? "hidden md:flex md:bottom-6 md:left-[26rem]"
                : "flex bottom-20 left-3 sm:left-4 md:bottom-6 md:left-6"
            }`}
          >
            {/* Zoom Controls */}
            <MapZoomButtons map={mapInstance} />

            {/* Recenter Button */}
            <button
              onClick={resetMapCenter}
              className="h-8 px-3 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg text-slate-700 hover:bg-slate-100 text-xs font-medium flex items-center gap-1.5 transition-colors"
              title="Kembalikan Tampilan Peta Awal"
            >
              <Navigation className="w-3.5 h-3.5 text-sky-600" />
              <span className="hidden sm:inline">Pusatkan Peta</span>
            </button>

            {/* Floating Legend */}
            <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/90 shadow-lg flex items-center gap-3.5 text-xs font-medium text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-200" />
                <span className="text-[11px]">Kolam ({filteredPools.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-600 ring-2 ring-sky-200" />
                <span className="text-[11px]">Pelatih ({filteredProviders.length})</span>
              </div>
            </div>
          </div>
          {/* MOBILE QUICK FLOATING DRAWER TRIGGER PILL */}
          {!drawerOpen && !selectedItem && (
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[450] md:hidden pointer-events-auto">
              <button
                onClick={() => setDrawerOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0B1320] text-white text-xs font-semibold shadow-2xl border border-slate-700/60 active:scale-95 transition-transform"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
                <span>Lihat Daftar ({totalPoints} Lokasi)</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        /* VIEW MODE 2: SPLIT VIEW WITH STICKY FLOATING MAP */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1 w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                Peta Geografis
              </span>
              <h1 className="font-['Outfit'] text-2xl sm:text-3xl font-bold text-[#0B1320] mt-1">
                Peta Lokasi Kolam & Pelatih Renang
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Jelajahi sebaran titik fasilitas kolam renang dan tempat kursus renang di Indonesia.
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setViewMode("floating")}
                className="h-9 px-3 rounded-lg bg-[#0B1320] text-white text-xs font-medium flex items-center gap-1.5 hover:bg-slate-800 transition-colors shadow-xs"
              >
                <Maximize2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Mode Peta Floating</span>
              </button>

              {/* Search Bar */}
              <div className="relative w-full sm:w-60">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Cari kolam, pelatih, jalan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-9 pr-8 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none"
              >
                <option value="all">Semua Kota</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs">
                <button
                  onClick={() => setFilterType("all")}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    filterType === "all" ? "bg-white text-[#0B1320] shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Semua ({totalPoints})
                </button>
                <button
                  onClick={() => setFilterType("pools")}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    filterType === "pools" ? "bg-white text-[#0B1320] shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Kolam ({filteredPools.length})
                </button>
                <button
                  onClick={() => setFilterType("providers")}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    filterType === "providers" ? "bg-white text-[#0B1320] shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Pelatih ({filteredProviders.length})
                </button>
              </div>
            </div>
          </div>

          {/* Split Content: Left List + Right Sticky Floating Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Places Directory */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
                <span>Daftar Titik Lokasi ({totalPoints})</span>
                <span>Klik untuk fokus peta</span>
              </div>

              <div className="space-y-2.5 max-h-[calc(100vh-14rem)] overflow-y-auto pr-1">
                {[...filteredPools, ...filteredProviders].map((item) => {
                  const isPool = Boolean(item.ticket_types);
                  const isSelected = selectedItem?.data?.id === item.id;

                  return (
                    <div
                      key={`split-${isPool ? "pool" : "prov"}-${item.id}`}
                      onClick={() => handleSelectItem(isPool ? "pool" : "provider", item)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer bg-white ${
                        isSelected
                          ? "border-slate-900 ring-2 ring-slate-900/10 shadow-md"
                          : "border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                          <img
                            src={item.image || DEFAULT_IMG}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = DEFAULT_IMG;
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 text-[10px] mb-0.5">
                            <span
                              className={`font-semibold uppercase tracking-wider ${
                                isPool ? "text-rose-600" : "text-sky-700"
                              }`}
                            >
                              {isPool ? "Kolam Renang" : typeLabel(item.type)}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="text-slate-500">{item.city}</span>
                          </div>

                          <h3 className="font-['Outfit'] font-bold text-sm text-[#0B1320] truncate">
                            {item.name}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {item.address}
                          </p>

                          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100 text-xs">
                            <div className="flex items-center gap-1 text-slate-600">
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              <span className="font-semibold">{item.rating || 5.0}</span>
                            </div>

                            <Link
                              to={isPool ? `/pools/${item.id}` : `/providers/${item.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-xs font-semibold text-sky-700 hover:underline flex items-center gap-1"
                            >
                              <span>Detail</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Sticky Floating Map Card */}
            <div className="lg:col-span-7 lg:sticky lg:top-20">
              <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-xl h-[calc(100vh-12rem)] min-h-[500px] relative bg-slate-100">
                <MapContainer
                  center={defaultCenter}
                  zoom={10}
                  scrollWheelZoom={true}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <MapInstanceBridge onMapReady={setMapInstance} />
                  <MapController flyTarget={flyTarget} />

                  {filteredPools.map((pool) => (
                    <Marker
                      key={`split-map-pool-${pool.id}`}
                      position={[pool.lat || -6.2, pool.lng || 106.8]}
                      icon={poolIcon}
                      eventHandlers={{
                        click: () => handleSelectItem("pool", pool),
                      }}
                    >
                      <Popup>
                        <div className="p-1 space-y-1 text-xs">
                          <span className="font-semibold text-rose-600 uppercase tracking-wider text-[10px]">
                            Kolam Renang
                          </span>
                          <h4 className="font-bold text-sm text-[#0B1320]">{pool.name}</h4>
                          <p className="text-slate-500 line-clamp-1">{pool.address}</p>
                          <Link
                            to={`/pools/${pool.id}`}
                            className="inline-block mt-2 font-medium text-sky-700 hover:underline"
                          >
                            Buka Tiket & Fasilitas →
                          </Link>
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                  {filteredProviders.map((prov) => (
                    <Marker
                      key={`split-map-prov-${prov.id}`}
                      position={[prov.lat || -6.25, prov.lng || 106.85]}
                      icon={providerIcon}
                      eventHandlers={{
                        click: () => handleSelectItem("provider", prov),
                      }}
                    >
                      <Popup>
                        <div className="p-1 space-y-1 text-xs">
                          <span className="font-semibold text-sky-700 uppercase tracking-wider text-[10px]">
                            {typeLabel(prov.type)}
                          </span>
                          <h4 className="font-bold text-sm text-[#0B1320]">{prov.name}</h4>
                          <p className="text-slate-500 line-clamp-1">{prov.address}</p>
                          <Link
                            to={`/providers/${prov.id}`}
                            className="inline-block mt-2 font-medium text-sky-700 hover:underline"
                          >
                            Buka Profil & Kontak →
                          </Link>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>

                {/* Floating Map Legend in split view */}
                <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-md flex items-center gap-4 text-xs font-medium text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span>Kolam ({filteredPools.length})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                    <span>Pelatih ({filteredProviders.length})</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MapPage;
