import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { api, PROVIDER_TYPES } from "@/lib/apiClient";
import { ProviderCard } from "@/components/ProviderCard";
import { Button } from "@/components/ui/button";

export function Providers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get("type") || "all";
  const initialQuery = searchParams.get("q") || "";
  const initialCity = searchParams.get("city") || "all";

  const [type, setType] = useState(initialType);
  const [city, setCity] = useState(initialCity);
  const [query, setQuery] = useState(initialQuery);
  const [cities, setCities] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync with searchParams if changed from outside
  useEffect(() => {
    if (searchParams.get("type")) setType(searchParams.get("type"));
    if (searchParams.get("q") !== null) setQuery(searchParams.get("q") || "");
    if (searchParams.get("city")) setCity(searchParams.get("city"));
  }, [searchParams]);

  // Load cities
  useEffect(() => {
    api.get("/meta").then((res) => {
      setCities(res.data?.cities || []);
    }).catch(console.error);
  }, []);

  // Fetch providers
  useEffect(() => {
    async function fetchProviders() {
      try {
        setLoading(true);
        const params = {};
        if (type && type !== "all") params.type = type;
        if (city && city !== "all") params.city = city;
        if (query.trim()) params.q = query.trim();

        const res = await api.get("/providers", { params });
        setProviders(res.data || []);
      } catch (err) {
        console.error("Gagal mengambil data penyedia", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProviders();
  }, [type, city, query]);

  const resetFilters = () => {
    setType("all");
    setCity("all");
    setQuery("");
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
      {/* SwimHub Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-slate-100 pb-4 sm:pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Les Renang & Pelatih Privat
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Menampilkan {providers.length} instruktur dan akademi renang terverifikasi
          </p>
        </div>

        {/* Filter Bar Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            {/* City selector */}
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-10 sm:h-9 px-3 rounded-xl sm:rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none hover:border-slate-400 transition-colors flex-1 sm:flex-initial"
              data-testid="providers-city-select"
            >
              <option value="all">Semua Kota</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {(type !== "all" || city !== "all" || query.trim() !== "") && (
              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline px-2 shrink-0 sm:hidden"
                data-testid="providers-reset-filter-mobile"
              >
                Reset
              </button>
            )}
          </div>

          {/* Search Input Pill */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari instruktur atau sekolah..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 sm:h-9 pl-8.5 pr-3 rounded-xl sm:rounded-full border border-slate-200 text-xs text-slate-700 focus:outline-none hover:border-slate-400 focus:border-slate-800 transition-colors w-full sm:w-56"
              data-testid="providers-search-input"
            />
          </div>

          {(type !== "all" || city !== "all" || query.trim() !== "") && (
            <button
              onClick={resetFilters}
              className="hidden sm:inline-block text-xs font-semibold text-slate-600 hover:text-slate-900 underline px-2"
              data-testid="providers-reset-filter"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* SwimHub Type Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          onClick={() => setType("all")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border shrink-0 ${
            type === "all"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
          }`}
          data-testid="filter-type-all"
        >
          Semua Kategori
        </button>
        {PROVIDER_TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setType(t.value)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border whitespace-nowrap shrink-0 ${
              type === t.value
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
            }`}
            data-testid={`filter-type-${t.value}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 4-Column Grid Listings */}
      {loading ? (
        <div className="py-24 text-center text-slate-400 text-xs">
          Memuat data penyedia renang...
        </div>
      ) : providers.length === 0 ? (
        <div className="py-20 text-center space-y-3">
          <h3 className="font-semibold text-sm text-slate-800">
            Tidak ada penyedia yang cocok
          </h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
            className="rounded-full text-xs"
          >
            Reset Filter
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {providers.map((prov) => (
            <ProviderCard key={prov.id} provider={prov} />
          ))}
        </div>
      )}
    </div>
  );
}
