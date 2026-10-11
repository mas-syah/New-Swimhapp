import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, MapPin, ChevronDown } from "lucide-react";
import { api } from "@/lib/apiClient";
import { PoolCard } from "@/components/PoolCard";
import { Button } from "@/components/ui/button";
import { CardSkeleton } from "@/components/CardSkeleton";
import { Pagination } from "@/components/Pagination";
import { SEO } from "@/components/SEO";
import { getPoolSlug } from "@/lib/utils";

export function Pools() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCity = searchParams.get("city") || "all";

  const [city, setCity] = useState(initialCity);
  const [query, setQuery] = useState(initialQuery);
  const [cities, setCities] = useState([]);
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    if (searchParams.get("q") !== null) setQuery(searchParams.get("q") || "");
    if (searchParams.get("city")) setCity(searchParams.get("city"));
  }, [searchParams]);

  useEffect(() => {
    api.get("/meta").then((res) => {
      setCities(res.data?.cities || []);
    }).catch(console.error);
  }, []);

  // Reset to page 1 on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [city, query]);

  useEffect(() => {
    async function fetchPools() {
      try {
        setLoading(true);
        const params = {
          page: currentPage,
          limit: pageSize,
        };
        if (city && city !== "all") params.city = city;
        if (query.trim()) params.q = query.trim();

        const res = await api.get("/pools", { params });
        setPools(res.data || []);
        setTotalItems(res.total ?? (res.data ? res.data.length : 0));
        setTotalPages(res.totalPages ?? 1);
      } catch (err) {
        console.error("Gagal mengambil data kolam", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPools();
  }, [city, query, currentPage]);

  const resetFilters = () => {
    setCity("all");
    setQuery("");
    setCurrentPage(1);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-6 md:px-10 py-8 space-y-8 pb-28">
      <SEO
        title={city && city !== "all" ? `Kolam Renang di ${city} - Pesan Tiket Masuk Online | SwimHub` : "Direktori Kolam Renang & Tiket Masuk Indonesia | SwimHub"}
        description="Temukan kolam renang olimpiade, indoor berair hangat, waterpark, dan arena rekreasi di kotamu. Pesan tiket masuk online resmi tanpa antre."
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          "name": "Direktori Kolam Renang Indonesia",
          "itemListElement": pools.map((p, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "name": p.name,
            "url": `https://swimhub.id/pools/${getPoolSlug(p)}`
          }))
        }}
      />
      {/* Header */}
      <div className="space-y-4 border-b border-slate-200/80 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="hidden sm:inline-block text-[11px] font-extrabold uppercase tracking-wider text-[#0B2A6F] bg-sky-100 px-3 py-1 rounded-full mb-1 shadow-2xs">
              Tiket & Fasilitas Kolam
            </span>
            <h1 className="font-['Sora'] text-2xl md:text-3xl font-extrabold text-[#0B2A6F] tracking-tight mt-0 sm:mt-1">
              Kolam Renang & Tiket Masuk
            </h1>
            <p className="hidden sm:block text-xs sm:text-sm text-slate-500 mt-1">
              Menampilkan {pools.length} fasilitas kolam olimpiade, waterpark, dan arena rekreasi
            </p>
          </div>

          {(city !== "all" || query.trim() !== "") && (
            <button
              onClick={resetFilters}
              className="text-sm font-bold text-[#0B2A6F] underline shrink-0 hover:text-[#123DA0] transition-colors"
              data-testid="pools-reset-filter-mobile"
            >
              Reset Filter
            </button>
          )}
        </div>

        {/* Filter Controls with pill inputs */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* City selector */}
          <div className="relative w-full sm:w-64">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-12 pl-11 pr-10 rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#0B2A6F] focus:ring-4 focus:ring-[#0B2A6F]/10 w-full transition-all shadow-xs cursor-pointer appearance-none"
              data-testid="pools-city-select"
            >
              <option value="all">Semua Kota</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Search Input Pill */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari kolam renang, panjang lintasan, atau fasilitas..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-12 pl-11 pr-5 rounded-full border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0B2A6F] focus:ring-4 focus:ring-[#0B2A6F]/10 w-full font-medium transition-all shadow-xs"
              data-testid="pools-search-input"
            />
          </div>
        </div>
      </div>

      {/* Grid Listings */}
      {loading ? (
        <div
          className="cards-container grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6"
          style={{ padding: "1rem", overflow: "visible" }}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <CardSkeleton key={n} />
          ))}
        </div>
      ) : pools.length === 0 ? (
        <div className="py-20 text-center space-y-3 bg-white rounded-[28px] p-8 border border-slate-200 shadow-sm max-w-md mx-auto">
          <h3 className="font-['Sora'] font-bold text-base text-[#0B2A6F]">
            Tidak ada kolam yang cocok
          </h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Coba ubah kata kunci pencarian atau pilih kota lainnya.
          </p>
          <Button
            variant="navy"
            size="sm"
            onClick={resetFilters}
            className="rounded-full text-xs font-bold px-5"
          >
            Reset Filter
          </Button>
        </div>
      ) : (
        <div
          className="cards-container grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6"
          style={{ padding: "1rem", overflow: "visible" }}
        >
          {pools.map((pool, index) => (
            <motion.div
              key={pool.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.2) }}
            >
              <PoolCard pool={pool} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {!loading && pools.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={(p) => {
            setCurrentPage(p);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="mt-6 border-t border-slate-200/80 pt-4"
        />
      )}
    </div>
  );
}
