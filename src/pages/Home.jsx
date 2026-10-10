import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Search, MapPin, Sparkles, Waves, ShieldCheck, ArrowRight, Sun, Award, Wind, Compass } from "lucide-react";
import { api } from "@/lib/apiClient";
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
    if (activeCategory === "anak") {
      return p.facilities?.some((f) => f.toLowerCase().includes("anak"));
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28 text-[#0F172A]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 md:px-10 py-6 md:py-10 space-y-8 md:space-y-10">
        {/* 1. SIGNATURE HERO BANNER */}
        <section>
          <div className="relative overflow-hidden rounded-[32px] bg-white border border-slate-200/80 p-8 md:p-12 shadow-[0_20px_50px_rgba(11,42,111,0.06)]">
            {/* Ambient Ocean Gradient Orbs */}
            <div className="pointer-events-none absolute -right-24 -top-24 w-[450px] h-[450px] rounded-full bg-gradient-to-br from-sky-200/40 to-blue-300/30 blur-2xl" />
            <div className="pointer-events-none absolute -right-10 top-10 w-[220px] h-[220px] rounded-full bg-[#D4FF00]/30 blur-[50px]" />

            <div className="relative z-10 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/80 border border-blue-100 text-[11px] font-bold uppercase tracking-wider text-[#0B2A6F]">
                <Waves size={13} className="text-[#0284C7]" />
                <span>Direktori Renang No. 1 Indonesia</span>
              </div>

              <h1 className="mt-5 text-[36px] sm:text-[52px] md:text-[64px] leading-[1.02] tracking-[-0.035em] font-extrabold font-['Sora'] text-[#0B2A6F]">
                Temukan <span className="instrument font-normal text-[#0284C7] italic">les renang</span> & tiket kolam terbaik
              </h1>

              <p className="mt-5 max-w-[600px] text-[15px] sm:text-[16px] leading-[1.65] text-slate-600 font-normal">
                Platform lengkap untuk mencari pelatih renang privat bersertifikat, sekolah & akademi renang, terapi air (hydrotherapy), dan reservasi tiket masuk kolam renang instan di kotamu.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("search-console-section");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="px-6 h-12 rounded-full bg-[#0B2A6F] text-white hover:bg-[#123DA0] text-[13px] font-bold flex items-center gap-2.5 shadow-[0_10px_24px_rgba(11,42,111,0.22)] transition-all active:scale-[0.98]"
                >
                  <span>Mulai Cari Sekarang</span>
                  <div className="w-2 h-2 rounded-full bg-[#D4FF00]" />
                </button>

                <div className="px-4 h-12 rounded-full bg-slate-50 border border-slate-200 text-[13px] font-bold flex items-center gap-2 text-slate-800">
                  <ShieldCheck className="w-4 h-4 text-[#0284C7]" />
                  <span>Pelatih & Kolam Terverifikasi</span>
                </div>

                <div className="px-4 h-12 rounded-full bg-amber-50 border border-amber-200/60 text-[12px] font-semibold flex items-center gap-2 text-amber-900">
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Tiket Digital Instan</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. SEARCH CONSOLE (CLEAN FLOATING PILL SEARCH CARD) */}
        <section id="search-console-section">
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white rounded-[28px] p-6 shadow-[0_16px_36px_rgba(11,42,111,0.05)] border border-slate-200/80 flex flex-col gap-4"
            data-testid="swimhub-search-console"
          >
            <div className="flex flex-col md:flex-row gap-3">
              {/* Query input */}
              <div className="relative flex-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block mb-1">
                  Kata Kunci
                </span>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Nama pelatih, akademi renang, atau kolam..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-12 pl-11 pr-4 rounded-full border border-slate-200 bg-slate-50 text-[13px] text-slate-900 placeholder:text-slate-400 font-medium focus:outline-none focus:bg-white focus:border-[#0B2A6F] focus:shadow-[0_0_0_4px_rgba(11,42,111,0.08)] transition-all"
                    data-testid="search-query-input"
                  />
                </div>
              </div>

              {/* City selector */}
              <div className="w-full md:w-56">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block mb-1">
                  Pilih Kota / Area
                </span>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full h-12 pl-9 pr-6 rounded-full border border-slate-200 bg-slate-50 text-[13px] text-slate-900 font-semibold focus:outline-none focus:bg-white focus:border-[#0B2A6F] appearance-none cursor-pointer truncate transition-all"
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

              {/* Program selector */}
              <div className="w-full md:w-56">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block mb-1">
                  Jenis Layanan
                </span>
                <div className="relative">
                  <Waves className="w-3.5 h-3.5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full h-12 pl-9 pr-6 rounded-full border border-slate-200 bg-slate-50 text-[13px] text-slate-900 font-semibold focus:outline-none focus:bg-white focus:border-[#0B2A6F] appearance-none cursor-pointer truncate transition-all"
                    data-testid="search-type-select"
                  >
                    <option value="all">Semua Layanan</option>
                    <option value="coach">Pelatih Privat</option>
                    <option value="sekolah">Sekolah Renang</option>
                    <option value="pools">Kolam Renang & Tiket</option>
                    <option value="club">Klub Renang</option>
                    <option value="terapi">Terapi Air (Hydro)</option>
                  </select>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="flex items-end">
                <Button
                  type="submit"
                  variant="navy"
                  className="w-full md:w-auto h-12 px-7 rounded-full font-bold text-xs gap-2 shadow-[0_10px_24px_rgba(11,42,111,0.22)]"
                  data-testid="search-submit-btn"
                >
                  <Search className="w-4 h-4 text-[#D4FF00]" />
                  <span>Cari</span>
                </Button>
              </div>
            </div>

            {/* Quick tags */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scrollbar-none pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
                Pencarian Populer:
              </span>
              {["Jakarta", "Bandung", "Surabaya", "Pelatih Privat", "Olimpiade 50m", "Anak & Balita"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    if (tag === "Jakarta" || tag === "Bandung" || tag === "Surabaya") setSelectedCity(tag);
                    else if (tag === "Pelatih Privat") setServiceType("coach");
                    else if (tag === "Anak & Balita") setActiveCategory("anak");
                    else if (tag === "Olimpiade 50m") setServiceType("pools");
                  }}
                  className="shrink-0 h-8 px-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12px] font-semibold transition-all border border-slate-200/60"
                >
                  {tag}
                </button>
              ))}
            </div>
          </form>
        </section>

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
                  <div className="flex items-end justify-between">
                    <div>
                      <h2 className="font-['Sora'] text-xl md:text-2xl font-bold text-[#0B2A6F]">
                        Pelatih Renang & Akademi Pilihan
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Instruktur berlisensi dengan kurikulum privat terarah untuk anak & dewasa.
                      </p>
                    </div>
                    <Link to="/providers" className="text-xs font-bold text-[#0B2A6F] hover:underline">
                      Lihat Semua ({filteredProviders.length}) →
                    </Link>
                  </div>

                  {/* 3-Column Responsive Grid matching artifact */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProviders.map((prov) => (
                      <ProviderCard key={prov.id} provider={prov} />
                    ))}
                  </div>
                </div>
              )}

              {/* Waves & Pools Section */}
              {filteredPools.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <h2 className="font-['Sora'] text-xl md:text-2xl font-bold text-[#0B2A6F]">
                        Kolam Renang & Tiket Masuk
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Standar olimpiade, kolam air hangat, dan wahana rekreasi keluarga.
                      </p>
                    </div>
                    <Link to="/pools" className="text-xs font-bold text-[#0B2A6F] hover:underline">
                      Lihat Semua ({filteredPools.length}) →
                    </Link>
                  </div>

                  {/* 3-Column Responsive Grid matching artifact */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPools.map((pool) => (
                      <PoolCard key={pool.id} pool={pool} />
                    ))}
                  </div>
                </div>
              )}

              {/* Empty state */}
              {filteredProviders.length === 0 && filteredPools.length === 0 && (
                <div className="py-20 text-center space-y-3 bg-white rounded-[28px] border border-slate-200 p-8 shadow-sm max-w-lg mx-auto">
                  <Sparkles className="w-8 h-8 text-amber-500 mx-auto" />
                  <h3 className="font-['Sora'] font-bold text-base text-[#0B2A6F]">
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
