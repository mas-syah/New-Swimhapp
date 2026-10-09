import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Sparkles, Waves, ShieldCheck, Ticket, ArrowRight } from "lucide-react";
import { api } from "@/lib/apiClient";
import { CategoryBar } from "@/components/CategoryBar";
import { ProviderCard } from "@/components/ProviderCard";
import { PoolCard } from "@/components/PoolCard";
import { Button } from "@/components/ui/button";

export function Home() {
  const navigate = useNavigate();

  // Search & Filter State
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [serviceType, setServiceType] = useState("all");

  // Data State
  const [providers, setProviders] = useState([]);
  const [pools, setPools] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active view tab (Semua | Pelatih & Sekolah | Kolam Renang)
  const [viewTab, setViewTab] = useState("all");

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

  // Filter items based on activeCategory
  const filteredProviders = providers.filter((p) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "pools") return false;
    if (activeCategory === "sekolah") return p.type === "sekolah";
    if (activeCategory === "coach") return p.type === "coach";
    if (activeCategory === "club") return p.type === "club";
    if (activeCategory === "terapi") return p.type === "terapi";
    if (activeCategory === "anak") {
      return (
        p.specialties?.some((s) => s.toLowerCase().includes("anak")) ||
        p.description?.toLowerCase().includes("anak")
      );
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
    if (activeCategory === "olimpiade") {
      return p.length?.toLowerCase().includes("50m") || p.description?.toLowerCase().includes("olimpiade");
    }
    if (activeCategory === "anak") {
      return p.facilities?.some((f) => f.toLowerCase().includes("anak"));
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* SwimHub Hero Header Section */}
      <section className="bg-white border-b border-slate-200/80 pt-6 pb-6 sm:pt-12 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3 sm:space-y-4">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] sm:text-xs font-semibold uppercase tracking-wider">
              <Waves className="w-3.5 h-3.5 text-sky-500" />
              <span>Direktori Renang & Tiket Online Indonesia</span>
            </div>

            <h1 className="font-['Outfit'] text-2xl font-bold text-[#0B1320] tracking-tight leading-tight">
              Temukan Pelatih Renang Terbaik & Akses Kolam Terdekat.
            </h1>

            <p className="text-xs text-slate-600 leading-relaxed">
              Cari instruktur privat bersertifikat, sekolah renang anak, atau pesan tiket masuk kolam renang secara instan tanpa antre.
            </p>
          </div>

          {/* SwimHub Native Search Console */}
          <div className="mt-4">
            <form
              onSubmit={handleSearchSubmit}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-3.5 flex flex-col gap-3"
              data-testid="swimhub-search-console"
            >
              {/* Field 1: Kata Kunci */}
              <div className="relative">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Pencarian
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Nama pelatih, klub, atau kolam..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10.5 pl-9.5 pr-3 rounded-xl border border-slate-200 bg-slate-50/60 text-xs text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:bg-white focus:border-sky-500 transition-colors"
                    data-testid="search-query-input"
                  />
                </div>
              </div>

              {/* Field 2 & 3: Lokasi / Kota & Layanan (2-col on mobile) */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Wilayah / Kota
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full h-10.5 pl-8 pr-6 rounded-xl border border-slate-200 bg-slate-50/60 text-xs text-slate-800 font-medium focus:outline-none focus:bg-white focus:border-sky-500 transition-colors appearance-none cursor-pointer truncate"
                      data-testid="search-city-select"
                    >
                      <option value="all">Semua Kota</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Layanan
                  </label>
                  <div className="relative">
                    <Waves className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full h-10.5 pl-8 pr-6 rounded-xl border border-slate-200 bg-slate-50/60 text-xs text-slate-800 font-medium focus:outline-none focus:bg-white focus:border-sky-500 transition-colors appearance-none cursor-pointer truncate"
                      data-testid="search-type-select"
                    >
                      <option value="all">Semua Layanan</option>
                      <option value="sekolah">Sekolah Renang</option>
                      <option value="coach">Pelatih Privat</option>
                      <option value="club">Klub Atlet</option>
                      <option value="terapi">Hidroterapi</option>
                      <option value="pools">Tiket Kolam</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Field 4: Tombol Cari */}
              <div>
                <Button
                  type="submit"
                  variant="navy"
                  className="w-full h-10.5 rounded-xl text-xs font-semibold gap-2 shadow-xs"
                  data-testid="search-submit-btn"
                >
                  <Search className="w-3.5 h-3.5 text-sky-400" />
                  <span>Cari Fasilitas Renang</span>
                </Button>
              </div>
            </form>

            {/* Mobile Quick Tags */}
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] text-slate-500 scrollbar-none py-1">
              <span className="shrink-0 font-medium text-slate-400">Populer:</span>
              {["Jakarta", "Surabaya", "Bandung", "Anak", "Privat", "Olimpiade"].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    if (chip === "Jakarta" || chip === "Surabaya" || chip === "Bandung") {
                      setSelectedCity(chip);
                    } else if (chip === "Anak") {
                      setActiveCategory("anak");
                    } else if (chip === "Privat") {
                      setServiceType("coach");
                    } else if (chip === "Olimpiade") {
                      setActiveCategory("olimpiade");
                    }
                  }}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SwimHub Quick Category Chips */}
      <CategoryBar
        activeCategory={activeCategory}
        onSelectCategory={(catId) => setActiveCategory(catId)}
      />

      {/* Main Listings Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8 sm:space-y-10">
        {/* Navigation Tabs (Semua / Pelatih / Kolam) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-3 sm:pb-4">
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl sm:flex sm:bg-transparent sm:p-0 sm:gap-2">
            <button
              onClick={() => setViewTab("all")}
              className={`py-2 sm:py-1.5 px-2 sm:px-3.5 rounded-lg text-xs font-semibold transition-all text-center ${
                viewTab === "all"
                  ? "bg-[#0B1320] text-white shadow-xs"
                  : "bg-transparent sm:bg-white text-slate-600 sm:border sm:border-slate-200 hover:bg-slate-200 sm:hover:bg-slate-50"
              }`}
            >
              Semua ({filteredProviders.length + filteredPools.length})
            </button>
            <button
              onClick={() => setViewTab("providers")}
              className={`py-2 sm:py-1.5 px-2 sm:px-3.5 rounded-lg text-xs font-semibold transition-all text-center ${
                viewTab === "providers"
                  ? "bg-[#0B1320] text-white shadow-xs"
                  : "bg-transparent sm:bg-white text-slate-600 sm:border sm:border-slate-200 hover:bg-slate-200 sm:hover:bg-slate-50"
              }`}
            >
              Pelatih ({filteredProviders.length})
            </button>
            <button
              onClick={() => setViewTab("pools")}
              className={`py-2 sm:py-1.5 px-2 sm:px-3.5 rounded-lg text-xs font-semibold transition-all text-center ${
                viewTab === "pools"
                  ? "bg-[#0B1320] text-white shadow-xs"
                  : "bg-transparent sm:bg-white text-slate-600 sm:border sm:border-slate-200 hover:bg-slate-200 sm:hover:bg-slate-50"
              }`}
            >
              Kolam ({filteredPools.length})
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Semua profil & fasilitas terverifikasi resmi</span>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="py-24 text-center text-slate-400 text-xs">
            Memuat direktori renang...
          </div>
        ) : (
          <div className="space-y-12">
            {/* Providers Section */}
            {(viewTab === "all" || viewTab === "providers") && filteredProviders.length > 0 && (
              <div>
                <div className="mb-5 flex items-baseline justify-between">
                  <div>
                    <h2 className="font-['Outfit'] text-lg font-bold text-[#0B1320]">
                      Sekolah & Pelatih Renang Terverifikasi
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Instruktur profesional dengan sertifikasi lisensi dan kurikulum berjenjang.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {filteredProviders.map((prov) => (
                    <ProviderCard key={prov.id} provider={prov} />
                  ))}
                </div>
              </div>
            )}

            {/* Pools Section */}
            {(viewTab === "all" || viewTab === "pools") && filteredPools.length > 0 && (
              <div>
                <div className="mb-5 flex items-baseline justify-between">
                  <div>
                    <h2 className="font-['Outfit'] text-lg font-bold text-[#0B1320]">
                      Fasilitas Kolam Renang & Tiket Masuk
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pesan tiket masuk kolam olimpiade dan rekreasi online langsung tanpa antre.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {filteredPools.map((pool) => (
                    <PoolCard key={pool.id} pool={pool} />
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {filteredProviders.length === 0 && filteredPools.length === 0 && (
              <div className="py-20 text-center space-y-3 bg-white rounded-2xl border border-slate-200/80 p-8">
                <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
                <h3 className="font-['Outfit'] font-bold text-base text-[#0B1320]">
                  Tidak ada listing untuk kategori ini
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Coba pilih kategori lain atau reset filter untuk melihat semua fasilitas dan instruktur renang yang tersedia.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActiveCategory("all");
                    setSelectedCity("all");
                    setSearchQuery("");
                    setServiceType("all");
                    setViewTab("all");
                  }}
                  className="rounded-lg text-xs"
                >
                  Tampilkan Semua Fasilitas
                </Button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Home;
