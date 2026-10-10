import React, { useState } from "react";
import { ShieldCheck, Check, Sparkles, X, Award, FileCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

/**
 * GoldCheckmarkIcon - A gleaming, high-fidelity gold checkmark emblem.
 */
export function GoldCheckmarkIcon({ className = "w-4 h-4", ...props }) {
  const gradientId = React.useId();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("inline-block shrink-0 drop-shadow-xs", className)}
      aria-hidden="true"
      {...props}
    >
      <defs>
        {/* Metallic Gold Gradient for Outer Seal */}
        <linearGradient id={`${gradientId}-gold`} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" /> {/* Bright gold */}
          <stop offset="35%" stopColor="#F59E0B" /> {/* Warm amber gold */}
          <stop offset="70%" stopColor="#D97706" /> {/* Deep gold */}
          <stop offset="100%" stopColor="#B45309" /> {/* Rich bronze gold */}
        </linearGradient>

        {/* Inner Highlight Gradient */}
        <linearGradient id={`${gradientId}-inner`} x1="12" y1="3" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#B45309" stopOpacity="0.3" />
        </linearGradient>

        {/* Crisp Checkmark Gradient */}
        <linearGradient id={`${gradientId}-check`} x1="7" y1="7" x2="17" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FEF08A" />
        </linearGradient>
      </defs>

      {/* Outer Medallion Seal (8-point or smooth circle with gold sheen) */}
      <circle cx="12" cy="12" r="10" fill={`url(#${gradientId}-gold)`} />
      <circle cx="12" cy="12" r="8.75" stroke={`url(#${gradientId}-inner)`} strokeWidth="1" fill="none" />

      {/* Gold Medallion Checkmark */}
      <path
        d="M7.5 12.2L10.5 15.2L16.5 9.2"
        stroke={`url(#${gradientId}-check)`}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * VerifiedBadge
 * 
 * Component for trainer profiles to indicate they have successfully completed
 * the background check process, featuring a gold checkmark icon next to their names.
 *
 * Props:
 * - size: "xs" | "sm" | "md" | "lg" | "pill"
 * - showText: boolean (shows "Terverifikasi" / "Verified")
 * - text: custom label string
 * - showTooltip: boolean (shows modal info on click / hover)
 * - trainerName: optional trainer name for customized explanation dialog
 * - className: custom class string
 */
export function VerifiedBadge({
  size = "sm",
  showText = false,
  text = "Terverifikasi",
  showTooltip = true,
  trainerName = "Pelatih",
  variant = "default", // "default" | "pill" | "subtle"
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showHoverTip, setShowHoverTip] = useState(false);

  // Size mappings
  const iconSizes = {
    xs: "w-3.5 h-3.5",
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
    pill: "w-3.5 h-3.5",
  };

  const textSizes = {
    xs: "text-[10px]",
    sm: "text-[11px]",
    md: "text-xs",
    lg: "text-sm",
    pill: "text-[11px]",
  };

  const handleClick = (e) => {
    if (showTooltip) {
      e.stopPropagation();
      e.preventDefault();
      setIsOpen(true);
    }
  };

  const badgeContent = (
    <>
      <GoldCheckmarkIcon className={iconSizes[size] || iconSizes.sm} />
      {showText && (
        <span className={cn("font-bold tracking-tight text-[#0B2A6F] flex items-center gap-1", textSizes[size])}>
          <span>{text}</span>
          <span className="text-[10px] text-amber-700 bg-amber-100/90 font-extrabold px-1.5 py-0.2 rounded-full hidden sm:inline-block">
            Background Check
          </span>
        </span>
      )}
    </>
  );

  return (
    <>
      <span
        role="button"
        tabIndex={showTooltip ? 0 : -1}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (showTooltip && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        onMouseEnter={() => setShowHoverTip(true)}
        onMouseLeave={() => setShowHoverTip(false)}
        className={cn(
          "inline-flex items-center gap-1.5 align-middle select-none transition-all duration-200",
          showTooltip && "cursor-pointer hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-400/50 rounded-full",
          size === "pill" && "px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100/80 border border-amber-200/90 text-amber-900 shadow-2xs",
          variant === "subtle" && "px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white shadow-2xs",
          className
        )}
        title="Terverifikasi: Telah lolos pemeriksaan latar belakang (Background Check)"
        aria-label={`${trainerName} terverifikasi - telah lolos pemeriksaan latar belakang`}
        data-testid="verified-trainer-badge"
      >
        {badgeContent}

        {/* Small floating hover indicator for desktop */}
        {showHoverTip && !isOpen && (
          <span className="hidden md:block absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap z-50 px-2 py-0.5 bg-[#0A192F] text-amber-300 text-[10px] font-semibold rounded shadow-md pointer-events-none border border-amber-400/30">
            ✓ Background Check Lolos
          </span>
        )}
      </span>

      {/* Background Check Verification Modal Dialog */}
      {showTooltip && (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent
            className="max-w-md bg-white p-6 rounded-3xl border border-amber-200/80 shadow-2xl z-[9999]"
            onClick={(e) => e.stopPropagation()}
          >
            <DialogHeader className="text-left space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 flex items-center justify-center shadow-md shadow-amber-500/20 shrink-0">
                  <GoldCheckmarkIcon className="w-7 h-7" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wider mb-1">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    Lolos Uji Latar Belakang
                  </div>
                  <DialogTitle className="font-['Sora'] text-lg font-bold text-[#0B2A6F] leading-tight">
                    Profil Pelatih Terverifikasi
                  </DialogTitle>
                </div>
              </div>

              <DialogDescription className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                Badge centang emas ini menandakan bahwa <strong className="text-slate-900 font-bold">{trainerName}</strong> telah menyelesaikan dan lolos seluruh tahapan <span className="font-semibold text-amber-900 underline decoration-amber-400 decoration-2">Background Check (Pemeriksaan Latar Belakang)</span> resmi SwimHub.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                Tahapan Verifikasi yang Telah Dilalui:
              </h4>

              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    ✓
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">1. Verifikasi Identitas Resmi (KTP / Paspor)</span>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Pengecekan keaslian data kependudukan dan pencocokan biometrik instruktur.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    ✓
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">2. Uji Bebas Catatan Kriminal (Criminal Background Check)</span>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Pemeriksaan catatan kepolisian untuk memastikan keamanan murid renang dan anak-anak.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    ✓
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">3. Validasi Lisensi & Sertifikasi Kepelatihan</span>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Sertifikat kepelatihan resmi, lisensi PRSI / FINA / ASCA, dan pelatihan PPGD/CPR air.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                Standar Keamanan SwimHub 2026
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 rounded-full bg-[#0B2A6F] text-white text-xs font-bold hover:bg-[#123DA0] transition-colors"
              >
                Mengerti
              </button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

export default VerifiedBadge;
