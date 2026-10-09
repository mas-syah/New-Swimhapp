import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { api } from "@/lib/apiClient";
import { PoolCard } from "@/components/PoolCard";
import { Button } from "@/components/ui/button";

export function Pools() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCity = searchParams.get("city") || "all";

  const [city, setCity] = useState(initialCity);
  const [query, setQuery] = useState(initialQuery);
  const [cities, setCities] = useState([]);
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (searchParams.get("q") !== null) setQuery(searchParams.get("q") || "");
    if (searchParams.get("city")) setCity(searchParams.get("city"));
  }, [searchParams]);

  useEffect(() => {
    api.get("/meta").then((res) => {
      setCities(res.data?.cities || []);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    async function fetchPools() {
      try {
        setLoading(true);
        const params = {};
        if (city && city !== "all") params.city = city;
        if (query.trim()) params.q = query.trim();

        const res = await api.get("/pools", { params });
        setPools(res.data || []);
      } catch (err) {
        console.error("Gagal mengambil data kolam", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPools();
  }, [city, query]);

  const resetFilters = () => {
    setCity("all");
    setQuery("");
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-slate-100 pb-4 sm:pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Fasilitas Kolam Renang & Tiket Online
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Menampilkan {pools.length} kolam renang olimpiade, indoor, dan rekreasi
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            {/* City selector */}
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-10 sm:h-9 px-3 rounded-xl sm:rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none hover:border-slate-400 transition-colors flex-1 sm:flex-initial"
              data-testid="pools-city-select"
            >
              <option value="all">Semua Kota</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {(city !== "all" || query.trim() !== "") && (
              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline px-2 shrink-0 sm:hidden"
                data-testid="pools-reset-filter-mobile"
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
              placeholder="Cari kolam atau fasilitas..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 sm:h-9 pl-8.5 pr-3 rounded-xl sm:rounded-full border border-slate-200 text-xs text-slate-700 focus:outline-none hover:border-slate-400 focus:border-slate-800 transition-colors w-full sm:w-60"
              data-testid="pools-search-input"
            />
          </div>

          {(city !== "all" || query.trim() !== "") && (
            <button
              onClick={resetFilters}
              className="hidden sm:inline-block text-xs font-semibold text-slate-600 hover:text-slate-900 underline px-2"
              data-testid="pools-reset-filter"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Grid Listings */}
      {loading ? (
        <div className="py-24 text-center text-slate-400 text-xs">
          Memuat kolam renang...
        </div>
      ) : pools.length === 0 ? (
        <div className="py-20 text-center space-y-3">
          <h3 className="font-semibold text-sm text-slate-800">
            Tidak ada kolam renang yang cocok
          </h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Coba ubah kata kunci pencarian atau pilih kota lain.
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
          {pools.map((pool) => (
            <PoolCard key={pool.id} pool={pool} />
          ))}
        </div>
      )}
    </div>
  );
}
