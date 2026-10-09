import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/ui/sonner";
import { Home } from "@/pages/Home";
import { Providers } from "@/pages/Providers";
import { ProviderDetail } from "@/pages/ProviderDetail";
import { Pools } from "@/pages/Pools";
import { PoolDetail } from "@/pages/PoolDetail";
import { MapPage } from "@/pages/MapPage";
import { CheckTicket } from "@/pages/CheckTicket";
import { Admin } from "@/pages/Admin";

function AppLayout() {
  const location = useLocation();
  const isMapPage = location.pathname === "/map";

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0A192F] font-['Plus_Jakarta_Sans']">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/providers" element={<Providers />} />
          <Route path="/providers/:pid" element={<ProviderDetail />} />
          <Route path="/pools" element={<Pools />} />
          <Route path="/pools/:pid" element={<PoolDetail />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/check-ticket" element={<CheckTicket />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!isMapPage && <Footer />}
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}

export function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
