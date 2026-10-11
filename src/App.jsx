import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { MobileFrame } from "@/components/MobileFrame";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import { AuthModal } from "@/components/AuthModal";
import { Home } from "@/pages/Home";
import { Providers } from "@/pages/Providers";
import { ProviderDetail } from "@/pages/ProviderDetail";
import { Pools } from "@/pages/Pools";
import { PoolDetail } from "@/pages/PoolDetail";
import { MapPage } from "@/pages/MapPage";
import { CheckTicket } from "@/pages/CheckTicket";
import { Admin } from "@/pages/Admin";
import { Legal } from "@/pages/Legal";
import { About } from "@/pages/About";

function AppLayout() {
  const location = useLocation();
  const isMapPage = location.pathname === "/map";
  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <MobileFrame>
      {!isAdminPage && <Navbar />}
      <main className={`flex-1 flex flex-col ${isMapPage ? "h-full overflow-hidden" : ""}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/providers" element={<Providers />} />
          <Route path="/providers/:pid" element={<ProviderDetail />} />
          <Route path="/pools" element={<Pools />} />
          <Route path="/pools/:pid" element={<PoolDetail />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/check-ticket" element={<CheckTicket />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/about" element={<About />} />
          <Route path="/tentang-kami" element={<About />} />
          <Route path="/contact" element={<About />} />
          <Route path="/kontak" element={<About />} />
          <Route path="/privacy" element={<Legal initialTab="privacy" />} />
          <Route path="/terms" element={<Legal initialTab="terms" />} />
          <Route path="/kebijakan-privasi" element={<Legal initialTab="privacy" />} />
          <Route path="/syarat-ketentuan" element={<Legal initialTab="terms" />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!isMapPage && !isAdminPage && <Footer />}
      {!isAdminPage && <BottomNav />}
      <AuthModal />
      <Toaster position="top-center" richColors closeButton />
    </MobileFrame>
  );
}

export function App() {
  return (
    <Router>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </Router>
  );
}

export default App;
