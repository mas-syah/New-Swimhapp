import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export function MobileFrame({ children }) {
  const location = useLocation();
  const scrollContainerRef = useRef(null);

  // Scroll to top on route change
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "instant" });
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  return (
    <div className="min-h-screen w-full bg-slate-900/95 text-slate-900 flex justify-center font-['Plus_Jakarta_Sans'] selection:bg-sky-500 selection:text-white">
      {/* Centered Mobile-First Viewport Container */}
      <div
        ref={scrollContainerRef}
        className="w-full max-w-[430px] min-h-screen bg-[#F8FAFC] flex flex-col shadow-2xl border-x border-slate-200/60 relative"
      >
        {children}
      </div>
    </div>
  );
}

export default MobileFrame;

