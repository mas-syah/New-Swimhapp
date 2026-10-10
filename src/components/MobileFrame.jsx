import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export function MobileFrame({ children }) {
  const location = useLocation();
  const scrollContainerRef = useRef(null);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  return (
    <div
      ref={scrollContainerRef}
      className="min-h-screen w-full bg-[#F8FAFC] text-[#0F172A] selection:bg-[#D4FF00] selection:text-[#0B2A6F] flex flex-col overflow-x-hidden"
    >
      {children}
    </div>
  );
}

export default MobileFrame;

